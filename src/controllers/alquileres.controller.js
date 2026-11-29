
import { prisma } from "../db.js";
import AppError from "../utils/AppError.js";

const alquilerRelations = {
  cliente: {
    include: {
      persona: true,
    },
  },
  inmueble: {
    include: {
      domicilio: true,
      propietario: {
        include: {
          persona: true,
        },
      },
    },
  },
  usuario: {
    include: {
      persona: true,
    },
  },
};

const estadosActivos = ["PENDIENTE", "VIGENTE"];

// Convierte una fecha en formato YYYY-MM-DD para comparar fechas sin horas.
const obtenerFechaISO = (fecha) => {
  if (!fecha) return null;

  if (fecha instanceof Date) {
    return fecha.toISOString().slice(0, 10);
  }

  return String(fecha).slice(0, 10);
};

// Comprueba que la fecha final sea posterior a la inicial.
const validarFechasAlquiler = (fecha_inicio, fecha_fin) => {
  if (!fecha_inicio || !fecha_fin) return;

  if (obtenerFechaISO(fecha_fin) <= obtenerFechaISO(fecha_inicio)) {
    throw new AppError(
      "La fecha de fin debe ser posterior a la fecha de inicio",
      400
    );
  }
};

// Comprueba que el inmueble esté disponible y que no tenga otro alquiler activo.
const verificarInmuebleDisponible = async (
  tx,
  id_inmueble,
  id_alquiler = null
) => {
  const inmueble = await tx.inmueble.findUnique({
    where: { id_inmueble },
  });

  if (!inmueble || inmueble.estado_inmueble !== "DISPONIBLE") {
    throw new AppError("El inmueble no existe o no está disponible", 400);
  }

  const alquilerActivo = await tx.alquiler.findFirst({
    where: {
      id_inmueble,
      estado_alquiler: {
        in: estadosActivos,
      },
      ...(id_alquiler !== null && {
        id_alquiler: { not: id_alquiler },
      }),
    },
  });

  if (alquilerActivo) {
    throw new AppError(
      "El inmueble ya tiene un alquiler pendiente o vigente",
      400
    );
  }

  return inmueble;
};

// Sincroniza el estado del inmueble según sus alquileres activos.
const sincronizarEstadoInmueble = async (tx, id_inmueble) => {
  const inmueble = await tx.inmueble.findUnique({
    where: { id_inmueble },
  });

  if (!inmueble || inmueble.estado_inmueble === "INACTIVO") {
    return;
  }

  const alquilerActivo = await tx.alquiler.findFirst({
    where: {
      id_inmueble,
      estado_alquiler: {
        in: estadosActivos,
      },
    },
    orderBy: {
      id_alquiler: "desc",
    },
  });

  let nuevoEstado = "DISPONIBLE";

  if (alquilerActivo) {
    nuevoEstado =
      alquilerActivo.estado_alquiler === "VIGENTE"
        ? "ALQUILADO"
        : "RESERVADO";
  }

  await tx.inmueble.update({
    where: { id_inmueble },
    data: {
      estado_inmueble: nuevoEstado,
    },
  });
};

// GET /api/alquileres
export const getAlquileres = async (req, res, next) => {
  try {
    const alquileres = await prisma.alquiler.findMany({
      include: alquilerRelations,
      orderBy: {
        id_alquiler: "desc",
      },
    });

    res.json(alquileres);
  } catch (error) {
    next(error);
  }
};

// GET /api/alquileres/:id
export const getAlquilerById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const alquiler = await prisma.alquiler.findUnique({
      where: { id_alquiler: id },
      include: alquilerRelations,
    });

    if (!alquiler) {
      throw new AppError("Alquiler no encontrado", 404);
    }

    res.json(alquiler);
  } catch (error) {
    next(error);
  }
};

// POST /api/alquileres
export const createAlquiler = async (req, res, next) => {
  try {
    const {
      id_inmueble,
      id_cliente,
      fecha_inicio,
      fecha_fin,
      fecha_reserva,
      monto_acordado,
      moneda,
      frecuencia_pago,
      estado_alquiler,
      observaciones,
    } = req.body;

    const id_usuario = Number(req.id);

    const estado = estado_alquiler || "PENDIENTE";

    // Solo se pueden crear alquileres pendientes o vigentes.
    if (!estadosActivos.includes(estado)) {
      throw new AppError(
        "El estado inicial debe ser PENDIENTE o VIGENTE",
        400
      );
    }

    validarFechasAlquiler(fecha_inicio, fecha_fin);

    const nuevoAlquiler = await prisma.$transaction(async (tx) => {
      const usuario = await tx.usuario.findUnique({
        where: { id_usuario },
      });

      if (!usuario || usuario.estado_usuario !== "ACTIVO") {
        throw new AppError("El usuario no existe o no está activo", 403);
      }

      const cliente = await tx.cliente.findUnique({
        where: { id_cliente: Number(id_cliente) },
      });

      if (!cliente || cliente.estado_cliente !== "ACTIVO") {
        throw new AppError("El cliente no existe o no está activo", 400);
      }

      await verificarInmuebleDisponible(tx, Number(id_inmueble));

      const alquiler = await tx.alquiler.create({
        data: {
          id_inmueble: Number(id_inmueble),
          id_cliente: Number(id_cliente),
          id_usuario,
          fecha_registro: new Date(),
          fecha_inicio: new Date(fecha_inicio),
          fecha_fin: fecha_fin ? new Date(fecha_fin) : null,
          fecha_reserva: fecha_reserva ? new Date(fecha_reserva) : null,
          monto_acordado,
          moneda: moneda || "ARS",
          frecuencia_pago: frecuencia_pago || "MENSUAL",
          estado_alquiler: estado,
          observaciones: observaciones ?? null,
        },
      });

      await sincronizarEstadoInmueble(tx, Number(id_inmueble));

      return tx.alquiler.findUnique({
        where: { id_alquiler: alquiler.id_alquiler },
        include: alquilerRelations,
      });
    });

    res.status(201).json(nuevoAlquiler);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/alquileres/:id
export const updateAlquiler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const {
      id_inmueble,
      id_cliente,
      fecha_inicio,
      fecha_fin,
      fecha_reserva,
      monto_acordado,
      moneda,
      frecuencia_pago,
      estado_alquiler,
      observaciones,
    } = req.body;

    const resultado = await prisma.$transaction(async (tx) => {
      const actual = await tx.alquiler.findUnique({
        where: { id_alquiler: id },
      });

      if (!actual) {
        throw new AppError("Alquiler no encontrado", 404);
      }

      if (["FINALIZADO", "CANCELADO"].includes(actual.estado_alquiler)) {
        throw new AppError(
          "No se puede modificar un alquiler finalizado o cancelado",
          400
        );
      }

      // La cancelación debe realizarse mediante DELETE.
      if (estado_alquiler === "CANCELADO") {
        throw new AppError(
          "Para cancelar un alquiler debe utilizar la operación de anulación",
          400
        );
      }

      const nuevoInmuebleId =
        id_inmueble !== undefined
          ? Number(id_inmueble)
          : actual.id_inmueble;

      const nuevoClienteId =
        id_cliente !== undefined
          ? Number(id_cliente)
          : actual.id_cliente;

      const nuevoEstado = estado_alquiler || actual.estado_alquiler;

      if (!["PENDIENTE", "VIGENTE", "FINALIZADO"].includes(nuevoEstado)) {
        throw new AppError("El estado del alquiler no es válido", 400);
      }

      // Comprueba las fechas nuevas junto con las que ya están guardadas.
      const nuevaFechaInicio =
        fecha_inicio !== undefined
          ? fecha_inicio
          : actual.fecha_inicio;

      const nuevaFechaFin =
        fecha_fin !== undefined
          ? fecha_fin
          : actual.fecha_fin;

      validarFechasAlquiler(nuevaFechaInicio, nuevaFechaFin);

      // Si se asigna otro inmueble, debe estar disponible.
      if (nuevoInmuebleId !== actual.id_inmueble) {
        await verificarInmuebleDisponible(tx, nuevoInmuebleId, id);
      }

      // Si se asigna otro cliente, debe estar activo.
      if (id_cliente !== undefined) {
        const cliente = await tx.cliente.findUnique({
          where: { id_cliente: nuevoClienteId },
        });

        if (!cliente || cliente.estado_cliente !== "ACTIVO") {
          throw new AppError("El cliente no existe o no está activo", 400);
        }
      }

      const datos = {};

      if (id_inmueble !== undefined) {
        datos.id_inmueble = nuevoInmuebleId;
      }

      if (id_cliente !== undefined) {
        datos.id_cliente = nuevoClienteId;
      }

      if (fecha_inicio !== undefined) {
        datos.fecha_inicio = new Date(fecha_inicio);
      }

      if (fecha_fin !== undefined) {
        datos.fecha_fin = fecha_fin ? new Date(fecha_fin) : null;
      }

      if (fecha_reserva !== undefined) {
        datos.fecha_reserva = fecha_reserva
          ? new Date(fecha_reserva)
          : null;
      }

      if (monto_acordado !== undefined) {
        datos.monto_acordado = monto_acordado;
      }

      if (moneda !== undefined) {
        datos.moneda = moneda;
      }

      if (frecuencia_pago !== undefined) {
        datos.frecuencia_pago = frecuencia_pago;
      }

      if (estado_alquiler !== undefined) {
        datos.estado_alquiler = estado_alquiler;
      }

      if (observaciones !== undefined) {
        datos.observaciones = observaciones;
      }

      await tx.alquiler.update({
        where: { id_alquiler: id },
        data: datos,
      });

      // Si cambió el inmueble, libera el anterior si corresponde.
      if (nuevoInmuebleId !== actual.id_inmueble) {
        await sincronizarEstadoInmueble(tx, actual.id_inmueble);
      }

      // Actualiza el estado del inmueble nuevo o del que conserva el alquiler.
      await sincronizarEstadoInmueble(tx, nuevoInmuebleId);

      return tx.alquiler.findUnique({
        where: { id_alquiler: id },
        include: alquilerRelations,
      });
    });

    res.json(resultado);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/alquileres/:id
// La eliminación es lógica: el alquiler queda registrado como CANCELADO.
export const deleteAlquiler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    await prisma.$transaction(async (tx) => {
      const alquiler = await tx.alquiler.findUnique({
        where: { id_alquiler: id },
      });

      if (!alquiler) {
        throw new AppError("Alquiler no encontrado", 404);
      }

      if (alquiler.estado_alquiler === "CANCELADO") {
        throw new AppError("El alquiler ya está cancelado", 400);
      }

      if (alquiler.estado_alquiler === "FINALIZADO") {
        throw new AppError(
          "No se puede cancelar un alquiler finalizado",
          400
        );
      }

      await tx.alquiler.update({
        where: { id_alquiler: id },
        data: {
          estado_alquiler: "CANCELADO",
          fecha_cancelacion: new Date(),
        },
      });

      await sincronizarEstadoInmueble(tx, alquiler.id_inmueble);
    });

    res.json({ mensaje: "Alquiler cancelado correctamente" });
  } catch (error) {
    next(error);
  }
};
