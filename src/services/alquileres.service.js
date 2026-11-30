
import { alquileresRepository } from "../repositories/alquileres.repository.js";
import AppError from "../utils/AppError.js";

const estadosActivos = ["PENDIENTE", "VIGENTE"];

// Convierte una fecha a YYYY-MM-DD para comparar sin horas.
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

// Comprueba que el inmueble esté disponible y sin otro alquiler activo.
const verificarInmuebleDisponible = async (
  repository,
  idInmueble,
  idAlquiler = null
) => {
  const inmueble = await repository.findInmueble(idInmueble);

  if (!inmueble || inmueble.estado_inmueble !== "DISPONIBLE") {
    throw new AppError("El inmueble no existe o no está disponible", 400);
  }

  const alquilerActivo = await repository.findActiveAlquiler(
    idInmueble,
    idAlquiler
  );

  if (alquilerActivo) {
    throw new AppError(
      "El inmueble ya tiene un alquiler pendiente o vigente",
      400
    );
  }

  return inmueble;
};

// Obtener todos los alquileres.
export const getAlquileresService = async () => {
  return await alquileresRepository.findAll();
};

// Buscar un alquiler por ID.
export const getAlquilerByIdService = async (id) => {
  const alquiler = await alquileresRepository.findById(id);

  if (!alquiler) {
    throw new AppError("Alquiler no encontrado", 404);
  }

  return alquiler;
};

// Registrar un alquiler.
export const createAlquilerService = async (body, idUsuario) => {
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
  } = body;

  const idInmueble = Number(id_inmueble);
  const idCliente = Number(id_cliente);
  const id_usuario = Number(idUsuario);

  const estado = estado_alquiler || "PENDIENTE";

  // Solo se pueden crear alquileres pendientes o vigentes.
  if (!estadosActivos.includes(estado)) {
    throw new AppError(
      "El estado inicial debe ser PENDIENTE o VIGENTE",
      400
    );
  }

  validarFechasAlquiler(fecha_inicio, fecha_fin);

  return await alquileresRepository.transaction(async (repository) => {
    const usuario = await repository.findUser(id_usuario);

    if (!usuario || usuario.estado_usuario !== "ACTIVO") {
      throw new AppError("El usuario no existe o no está activo", 403);
    }

    const cliente = await repository.findCliente(idCliente);

    if (!cliente || cliente.estado_cliente !== "ACTIVO") {
      throw new AppError("El cliente no existe o no está activo", 400);
    }

    await verificarInmuebleDisponible(repository, idInmueble);

    const alquiler = await repository.createAlquiler({
      id_inmueble: idInmueble,
      id_cliente: idCliente,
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
    });

    await repository.syncEstadoInmueble(idInmueble);

    return await repository.findAlquilerWithRelations(
      alquiler.id_alquiler
    );
  });
};

// Modificar un alquiler.
export const updateAlquilerService = async (id, body) => {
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
  } = body;

  return await alquileresRepository.transaction(async (repository) => {
    const actual = await repository.findAlquiler(id);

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

    // Validar las fechas nuevas junto con las actuales.
    const nuevaFechaInicio =
      fecha_inicio !== undefined ? fecha_inicio : actual.fecha_inicio;

    const nuevaFechaFin =
      fecha_fin !== undefined ? fecha_fin : actual.fecha_fin;

    validarFechasAlquiler(nuevaFechaInicio, nuevaFechaFin);

    // Si cambia el inmueble, comprobar su disponibilidad.
    if (nuevoInmuebleId !== actual.id_inmueble) {
      await verificarInmuebleDisponible(
        repository,
        nuevoInmuebleId,
        id
      );
    }

    // Si cambia el cliente, comprobar que esté activo.
    if (id_cliente !== undefined) {
      const cliente = await repository.findCliente(nuevoClienteId);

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

    await repository.updateAlquiler(id, datos);

    // Si cambió el inmueble, sincronizar el anterior.
    if (nuevoInmuebleId !== actual.id_inmueble) {
      await repository.syncEstadoInmueble(actual.id_inmueble);
    }

    // Sincronizar el inmueble nuevo o el que conserva el alquiler.
    await repository.syncEstadoInmueble(nuevoInmuebleId);

    return await repository.findAlquilerWithRelations(id);
  });
};

// Cancelar un alquiler mediante baja lógica.
export const deleteAlquilerService = async (id) => {
  return await alquileresRepository.transaction(async (repository) => {
    const alquiler = await repository.findAlquiler(id);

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

    await repository.updateAlquiler(id, {
      estado_alquiler: "CANCELADO",
      fecha_cancelacion: new Date(),
    });

    await repository.syncEstadoInmueble(alquiler.id_inmueble);
  });
};
