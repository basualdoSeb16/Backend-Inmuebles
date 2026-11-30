
import { Prisma } from "@prisma/client";
import AppError from "../utils/AppError.js";

import {
  findAllPagos,
  findPagoById,
  findAlquilerById,
  findPagosByAlquiler,
  transaction,
  updatePago,
  anularPago,
} from "../repositories/pagos.repository.js";

// GET /api/pagos
export const getPagosService = async () => {
  return await findAllPagos();
};

// GET /api/pagos/:id
export const getPagoByIdService = async (id) => {
  const pago = await findPagoById(Number(id));

  if (!pago) {
    throw new AppError("Pago no encontrado", 404);
  }

  return pago;
};

// GET /api/alquileres/:id/pagos
export const getPagosByAlquilerService = async (id) => {
  const id_alquiler = Number(id);

  const alquiler = await findAlquilerById(id_alquiler);

  if (!alquiler) {
    throw new AppError("Alquiler no encontrado", 404);
  }

  return await findPagosByAlquiler(id_alquiler);
};

// POST /api/pagos
export const createPagoService = async (body) => {
  const {
    id_alquiler,
    monto_total,
    fecha_vencimiento,
    observaciones,
  } = body;

  return await transaction(async (repo) => {
    const alquiler = await repo.findAlquilerById(
      Number(id_alquiler)
    );

    if (!alquiler) {
      throw new AppError("El alquiler indicado no existe", 404);
    }

    if (!["PENDIENTE", "VIGENTE"].includes(alquiler.estado_alquiler)) {
      throw new AppError(
        "No se pueden registrar pagos para un alquiler finalizado o cancelado",
        400
      );
    }

    return await repo.createPago({
      id_alquiler: Number(id_alquiler),
      monto_total,
      fecha_pago: null,
      fecha_vencimiento: fecha_vencimiento
        ? new Date(fecha_vencimiento)
        : null,
      estado_pago: "PENDIENTE",
      observaciones: observaciones || null,
    });
  });
};

// POST /api/pagos/:id/detalles
export const registrarDetallePagoService = async (id, body) => {
  const id_pago = Number(id);

  const {
    id_metodo_pago,
    monto,
    descripcion,
    referencia_operacion,
  } = body;

  return await transaction(async (repo) => {
    const pago = await repo.findPagoById(id_pago);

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
    const alquiler = await repo.findAlquilerEstado(
      pago.id_alquiler
    );

    if (
      !alquiler ||
      !["PENDIENTE", "VIGENTE"].includes(alquiler.estado_alquiler)
    ) {
      throw new AppError(
        "No se pueden registrar abonos para un alquiler finalizado o cancelado",
        400
      );
    }

    // Comprobamos que el método de pago exista y esté activo.
    const metodo = await repo.findMetodoPagoById(
      Number(id_metodo_pago)
    );

    if (!metodo || metodo.estado_metodo !== "ACTIVO") {
      throw new AppError(
        "El método de pago no existe o está inactivo",
        400
      );
    }

    // Recuperamos el importe acumulado de los detalles anteriores.
    const acumulado = await repo.aggregateDetallesPago(id_pago);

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

    await repo.createDetallePago({
      id_pago,
      id_metodo_pago: Number(id_metodo_pago),
      monto: nuevoAbono,
      descripcion: descripcion || null,
      referencia_operacion: referencia_operacion || null,
    });

    // Actualizamos automáticamente el estado del pago.
    const estaPagado = nuevoTotal.greaterThanOrEqualTo(
      importeTotal
    );

    const pagoActualizado = await repo.updatePago(id_pago, {
      estado_pago: estaPagado ? "PAGADO" : "PARCIAL",
      fecha_pago: estaPagado ? new Date() : null,
    });

    const saldoPendiente = importeTotal.minus(nuevoTotal);

    return {
      pago: pagoActualizado,
      total_abonado: nuevoTotal.toFixed(2),
      saldo_pendiente: saldoPendiente.toFixed(2),
    };
  });
};

// PATCH /api/pagos/:id
export const updatePagoService = async (id, body) => {
  const { fecha_vencimiento, observaciones } = body;

  const actual = await findPagoById(Number(id));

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

  return await updatePago(Number(id), datos);
};

// DELETE /api/pagos/:id
// Anulación lógica: conserva el registro.
export const deletePagoService = async (id) => {
  const pago = await findPagoById(Number(id));

  if (!pago) {
    throw new AppError("Pago no encontrado", 404);
  }

  if (pago.estado_pago === "ANULADO") {
    throw new AppError("El pago ya está anulado", 400);
  }

  return await anularPago(Number(id));
};
