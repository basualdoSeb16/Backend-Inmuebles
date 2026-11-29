
import { prisma } from "../db.js";
import { Prisma } from "@prisma/client";
import AppError from "../utils/AppError.js";

const pagoRelations = {
  alquiler: {
    include: {
      cliente: {
        include: {
          persona: true,
        },
      },
      inmueble: true,
    },
  },
  detalle_pago: {
    include: {
      metodo_pago: true,
    },
  },
};

// GET /api/pagos
export const getPagos = async (req, res, next) => {
  try {
    const pagos = await prisma.pago.findMany({
      include: pagoRelations,
      orderBy: { id_pago: "desc" },
    });

    res.json(pagos);
  } catch (error) {
    next(error);
  }
};

// GET /api/pagos/:id
export const getPagoById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const pago = await prisma.pago.findUnique({
      where: { id_pago: id },
      include: pagoRelations,
    });

    if (!pago) {
      throw new AppError("Pago no encontrado", 404);
    }

    res.json(pago);
  } catch (error) {
    next(error);
  }
};

// GET /api/alquileres/:id/pagos
export const getPagosByAlquiler = async (req, res, next) => {
  try {
    const id_alquiler = Number(req.params.id);

    const alquiler = await prisma.alquiler.findUnique({
      where: { id_alquiler },
    });

    if (!alquiler) {
      throw new AppError("Alquiler no encontrado", 404);
    }

    const pagos = await prisma.pago.findMany({
      where: { id_alquiler },
      include: pagoRelations,
      orderBy: { id_pago: "desc" },
    });

    res.json(pagos);
  } catch (error) {
    next(error);
  }
};

// POST /api/pagos
// Registra el importe que debe abonarse por un alquiler.
export const createPago = async (req, res, next) => {
  try {
    const {
      id_alquiler,
      monto_total,
      fecha_vencimiento,
      observaciones,
    } = req.body;

    const nuevoPago = await prisma.$transaction(async (tx) => {
      const alquiler = await tx.alquiler.findUnique({
        where: { id_alquiler: Number(id_alquiler) },
      });

      if (!alquiler) {
        throw new AppError("El alquiler indicado no existe", 404);
      }

      if (!["PENDIENTE", "VIGENTE"].includes(alquiler.estado_alquiler)) {
        throw new AppError(
          "No se pueden registrar pagos para un alquiler finalizado o cancelado",
          400
        );
      }

      return await tx.pago.create({
        data: {
          id_alquiler: Number(id_alquiler),
          monto_total,
          fecha_pago: null,
          fecha_vencimiento: fecha_vencimiento
            ? new Date(fecha_vencimiento)
            : null,
          estado_pago: "PENDIENTE",
          observaciones: observaciones || null,
        },
        include: pagoRelations,
      });
    });

    res.status(201).json(nuevoPago);
  } catch (error) {
    next(error);
  }
};

// POST /api/pagos/:id/detalles
// Registra un abono y actualiza automáticamente el estado del pago.
export const registrarDetallePago = async (req, res, next) => {
  try {
    const id_pago = Number(req.params.id);

    const {
      id_metodo_pago,
      monto,
      descripcion,
      referencia_operacion,
    } = req.body;

    const resultado = await prisma.$transaction(async (tx) => {
      const pago = await tx.pago.findUnique({
        where: { id_pago },
      });

      if (!pago) {
        throw new AppError("Pago no encontrado", 404);
      }

      if (pago.estado_pago === "ANULADO") {
        throw new AppError(
          "No se pueden agregar abonos a un pago anulado",
          400
        );
      }

      if (pago.estado_pago === "PAGADO") {
        throw new AppError(
          "El pago ya está cancelado en su totalidad",
          400
        );
      }

      // Comprobamos que el alquiler todavía permita recibir pagos.
      const alquiler = await tx.alquiler.findUnique({
        where: { id_alquiler: pago.id_alquiler },
        select: { estado_alquiler: true },
      });

      if (
        !alquiler ||
        !["PENDIENTE", "VIGENTE"].includes(alquiler.estado_alquiler)
      ) {
        throw new AppError(
          "No se pueden registrar abonos para un alquiler finalizado o cancelado",
          400
        );
      }

      const metodo = await tx.metodo_pago.findUnique({
        where: {
          id_metodo_pago: Number(id_metodo_pago),
        },
      });

      if (!metodo || metodo.estado_metodo !== "ACTIVO") {
        throw new AppError(
          "El método de pago no existe o está inactivo",
          400
        );
      }

      // Recuperamos el importe acumulado de los detalles anteriores.
      const acumulado = await tx.detalle_pago.aggregate({
        where: { id_pago },
        _sum: { monto: true },
      });

      // Utilizamos Decimal para evitar errores de precisión monetaria.
      const totalAbonado = new Prisma.Decimal(
        acumulado._sum.monto ?? 0
      );

      const nuevoAbono = new Prisma.Decimal(String(monto));
      const importeTotal = new Prisma.Decimal(
        String(pago.monto_total)
      );

      const nuevoTotal = totalAbonado.plus(nuevoAbono);

      // No permitimos superar el importe total del pago.
      if (nuevoTotal.greaterThan(importeTotal)) {
        throw new AppError(
          "El abono supera el importe que falta pagar",
          400
        );
      }

      await tx.detalle_pago.create({
        data: {
          id_pago,
          id_metodo_pago: Number(id_metodo_pago),
          monto: nuevoAbono,
          descripcion: descripcion || null,
          referencia_operacion: referencia_operacion || null,
        },
      });

      // Si el total abonado alcanza el importe total, el pago queda PAGADO.
      const estaPagado = nuevoTotal.greaterThanOrEqualTo(importeTotal);

      const pagoActualizado = await tx.pago.update({
        where: { id_pago },
        data: {
          estado_pago: estaPagado ? "PAGADO" : "PARCIAL",
          fecha_pago: estaPagado ? new Date() : null,
        },
        include: pagoRelations,
      });

      const saldoPendiente = importeTotal.minus(nuevoTotal);

      return {
        pago: pagoActualizado,
        total_abonado: nuevoTotal.toFixed(2),
        saldo_pendiente: saldoPendiente.toFixed(2),
      };
    });

    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/pagos/:id
// Modifica solamente los datos administrativos del pago.
export const updatePago = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const { fecha_vencimiento, observaciones } = req.body;

    const actual = await prisma.pago.findUnique({
      where: { id_pago: id },
    });

    if (!actual) {
      throw new AppError("Pago no encontrado", 404);
    }

    if (actual.estado_pago === "ANULADO") {
      throw new AppError(
        "No se puede modificar un pago anulado",
        400
      );
    }

    const datos = {};

    if (fecha_vencimiento !== undefined) {
      datos.fecha_vencimiento = fecha_vencimiento
        ? new Date(fecha_vencimiento)
        : null;
    }

    if (observaciones !== undefined) {
      datos.observaciones = observaciones;
    }

    if (Object.keys(datos).length === 0) {
      throw new AppError(
        "Debe enviar al menos un dato para modificar",
        400
      );
    }

    const actualizado = await prisma.pago.update({
      where: { id_pago: id },
      data: datos,
      include: pagoRelations,
    });

    res.json(actualizado);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/pagos/:id
// Anulación lógica: conserva el registro.
export const deletePago = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const pago = await prisma.pago.findUnique({
      where: { id_pago: id },
    });

    if (!pago) {
      throw new AppError("Pago no encontrado", 404);
    }

    if (pago.estado_pago === "ANULADO") {
      throw new AppError("El pago ya está anulado", 400);
    }

    const actualizado = await prisma.pago.update({
      where: { id_pago: id },
      data: {
        estado_pago: "ANULADO",
      },
    });

    res.json({
      mensaje: "Pago anulado correctamente",
      pago: actualizado,
    });
  } catch (error) {
    next(error);
  }
};
