
import AppError from "../utils/AppError.js";

import {
  findAllDomicilios,
  findActiveDomicilioById,
  findActiveDomicilio,
  findActivePersona,
  countInmueblesByDomicilio,
  createDomicilioRepository,
  updateDomicilioRepository,
  deactivateDomicilio,
  findDomicilioById,
reactivateDomicilio,
} from "../repositories/domicilios.repository.js";

// Obtiene todos los domicilios activos.
export const getDomiciliosService = async () => {
  return findAllDomicilios();
};

// Obtiene un domicilio activo por su ID.
export const getDomicilioByIdService = async (id) => {
  const domicilio = await findActiveDomicilioById(id);

  if (!domicilio) {
    throw new AppError("Domicilio no encontrado", 404);
  }

  return domicilio;
};

// Registra un domicilio para una persona.
export const createDomicilioService = async (datos) => {
  const {
    id_persona,
    tipo_domicilio,
    calle,
    numero,
    piso,
    departamento,
    localidad,
    provincia,
    codigo_postal,
    referencia,
  } = datos;

  const persona = await findActivePersona(Number(id_persona));

  if (!persona) {
    throw new AppError(
      "La persona no existe o está inactiva",
      404
    );
  }

  const domicilio = await createDomicilioRepository({
    id_persona: Number(id_persona),
    tipo_domicilio: tipo_domicilio || "PARTICULAR",
    calle: calle.trim(),
    numero: numero || null,
    piso: piso || null,
    departamento: departamento || null,
    localidad: localidad.trim(),
    provincia: provincia.trim(),
    codigo_postal: codigo_postal || null,
    referencia: referencia || null,
    fecha_alta: new Date(),
    fecha_baja: null,
    estado_domicilio: "ACTIVO",
  });

  return {
    mensaje: "Domicilio registrado correctamente",
    domicilio,
  };
};

// Modifica los datos de un domicilio.
export const updateDomicilioService = async (id, datos) => {
  const domicilioExistente = await findActiveDomicilio(id);

  if (!domicilioExistente) {
    throw new AppError(
      "Domicilio no encontrado o inactivo",
      404
    );
  }

  const {
    id_persona,
    tipo_domicilio,
    calle,
    numero,
    piso,
    departamento,
    localidad,
    provincia,
    codigo_postal,
    referencia,
  } = datos;

  // Si se cambia la persona, verifica que exista y esté activa.
  if (id_persona !== undefined) {
    const persona = await findActivePersona(Number(id_persona));

    if (!persona) {
      throw new AppError(
        "La persona no existe o está inactiva",
        404
      );
    }

    // No permite cambiar la persona si el domicilio pertenece a un inmueble.
    const inmueblesAsociados = await countInmueblesByDomicilio(id);

    if (inmueblesAsociados > 0) {
      throw new AppError(
        "No se puede cambiar la persona de un domicilio asociado a un inmueble",
        409
      );
    }
  }

  const datosActualizados = {
    ...(id_persona !== undefined && {
      id_persona: Number(id_persona),
    }),
    ...(tipo_domicilio !== undefined && { tipo_domicilio }),
    ...(calle !== undefined && { calle: calle.trim() }),
    ...(numero !== undefined && { numero }),
    ...(piso !== undefined && { piso }),
    ...(departamento !== undefined && { departamento }),
    ...(localidad !== undefined && { localidad: localidad.trim() }),
    ...(provincia !== undefined && { provincia: provincia.trim() }),
    ...(codigo_postal !== undefined && { codigo_postal }),
    ...(referencia !== undefined && { referencia }),
  };

  const domicilioActualizado = await updateDomicilioRepository(
    id,
    datosActualizados
  );

  return {
    mensaje: "Domicilio actualizado correctamente",
    domicilio: domicilioActualizado,
  };
};

// Realiza una baja lógica del domicilio.
export const deleteDomicilioService = async (id) => {
  const domicilio = await findActiveDomicilio(id);

  if (!domicilio) {
    throw new AppError(
      "Domicilio no encontrado o inactivo",
      404
    );
  }

  // Verifica que ningún inmueble esté utilizando este domicilio.
  const inmueblesAsociados = await countInmueblesByDomicilio(id);

  if (inmueblesAsociados > 0) {
    throw new AppError(
      "No se puede dar de baja un domicilio asociado a un inmueble",
      409
    );
  }

  await deactivateDomicilio(id);

  return {
    mensaje: "Domicilio dado de baja correctamente",
  };
};

// Reactiva un domicilio dado de baja.
export const reactivarDomicilioService = async (id) => {
  const domicilio = await findDomicilioById(id);

  if (!domicilio) {
    throw new AppError("Domicilio no encontrado", 404);
  }

  if (
    domicilio.estado_domicilio === "ACTIVO" &&
    domicilio.fecha_baja === null
  ) {
    throw new AppError("El domicilio ya está activo", 400);
  }

  const persona = await findActivePersona(domicilio.id_persona);

  if (!persona) {
    throw new AppError(
      "No se puede reactivar el domicilio porque su persona asociada está inactiva",
      400
    );
  }

  const inmueblesAsociados = await countInmueblesByDomicilio(id);

  if (inmueblesAsociados > 0) {
    throw new AppError(
      "No se puede reactivar el domicilio porque está asociado a un inmueble",
      409
    );
  }

  const domicilioActualizado = await reactivateDomicilio(id);

  return {
    mensaje: "Domicilio reactivado correctamente",
    domicilio: domicilioActualizado,
  };
};