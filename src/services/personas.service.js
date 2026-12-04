
import { personasRepository } from "../repositories/personas.repository.js";
import AppError from "../utils/AppError.js";

export const createPersonaService = async (body) => {
  const datosPersona = {
    tipo_persona: body.tipo_persona,
    tipo_documento: body.tipo_documento,
    nro_documento: body.nro_documento.trim(),
    nombres: body.nombres?.trim() || null,
    apellidos: body.apellidos?.trim() || null,
    razon_social: body.razon_social?.trim() || null,
    telefono: body.telefono?.trim() || null,
    email: body.email?.trim() || null,
    fecha_nacimiento: body.fecha_nacimiento
      ? new Date(body.fecha_nacimiento)
      : null,
    fecha_alta: body.fecha_alta
      ? new Date(body.fecha_alta)
      : new Date(),
    estado_persona: "ACTIVO",
  };

  if (
    datosPersona.tipo_persona === "FISICA" &&
    (!datosPersona.nombres || !datosPersona.apellidos)
  ) {
    throw new AppError(
      "Las personas físicas deben tener nombres y apellidos",
      400
    );
  }

  if (
    datosPersona.tipo_persona === "JURIDICA" &&
    !datosPersona.razon_social
  ) {
    throw new AppError(
      "Las personas jurídicas deben tener razón social",
      400
    );
  }

  try {
    return await personasRepository.create(datosPersona);
  } catch (error) {
    if (error.code === "P2002") {
      throw new AppError(
        "Ya existe una persona registrada con ese documento o correo electrónico",
        409
      );
    }

    throw error;
  }
};

export const getPersonasDisponiblesUsuarioService = async () => {
  return await personasRepository.findAvailableForUser();
};
