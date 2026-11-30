
import { propietariosRepository } from "../repositories/propietarios.repository.js";
import AppError from "../utils/AppError.js";

// Preparar los datos personales.
const prepararDatosPersona = (body) => {
  const campos = [
    "tipo_persona",
    "tipo_documento",
    "nro_documento",
    "nombres",
    "apellidos",
    "razon_social",
    "telefono",
    "email",
  ];

  const data = {};

  for (const campo of campos) {
    if (Object.hasOwn(body, campo)) {
      data[campo] = body[campo];
    }
  }

  if (Object.hasOwn(body, "fecha_nacimiento")) {
    data.fecha_nacimiento = body.fecha_nacimiento
      ? new Date(body.fecha_nacimiento)
      : null;
  }

  return data;
};

// Obtener todos los propietarios.
export const getPropietariosService = async () => {
  return await propietariosRepository.findAll();
};

// Buscar propietario por ID.
export const getPropietarioByIdService = async (id) => {
  const propietario = await propietariosRepository.findById(id);

  if (!propietario) {
    throw new AppError("El propietario solicitado no existe", 404);
  }

  return propietario;
};

// Registrar una persona y su propietario.
export const createPropietarioService = async (body) => {
  const datosPersona = prepararDatosPersona(body);
  const fechaAlta = new Date(body.fecha_alta);

  const data = {
    fecha_alta: fechaAlta,
    observaciones: body.observaciones ?? null,
    estado_propietario: body.estado_propietario || "ACTIVO",
    persona: {
      create: {
        ...datosPersona,
        fecha_alta: fechaAlta,
        estado_persona: "ACTIVO",
      },
    },
  };

  try {
    return await propietariosRepository.create(data);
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

// Modificar datos personales o del propietario.
export const updatePropietarioService = async (id, body) => {
  const datosPersona = prepararDatosPersona(body);
  const datosPropietario = {};

  if (Object.hasOwn(body, "observaciones")) {
    datosPropietario.observaciones = body.observaciones;
  }

  if (Object.hasOwn(body, "estado_propietario")) {
    datosPropietario.estado_propietario = body.estado_propietario;
    datosPropietario.fecha_baja =
      body.estado_propietario === "INACTIVO" ? new Date() : null;
  }

  if (
    Object.keys(datosPersona).length === 0 &&
    Object.keys(datosPropietario).length === 0
  ) {
    throw new AppError("No se enviaron datos para modificar", 400);
  }

  const propietarioActual = await propietariosRepository.findByIdBasic(id);

  if (!propietarioActual) {
    throw new AppError("El propietario solicitado no existe", 404);
  }

  try {
    return await propietariosRepository.updatePersonaAndPropietario(
      id,
      propietarioActual.id_persona,
      datosPersona,
      datosPropietario
    );
  } catch (error) {
    if (error.code === "P2025") {
      throw new AppError("El propietario solicitado no existe", 404);
    }

    if (error.code === "P2002") {
      throw new AppError(
        "El documento o correo electrónico ya está registrado",
        409
      );
    }

    throw error;
  }
};

// Dar de baja al propietario sin eliminarlo físicamente.
export const deletePropietarioService = async (id) => {
  const propietario = await propietariosRepository.findByIdBasic(id);

  if (!propietario) {
    throw new AppError("El propietario solicitado no existe", 404);
  }

  // No permitir la baja si todavía tiene inmuebles activos.
  const inmuebleActivo =
    await propietariosRepository.findActiveInmueble(id);

  if (inmuebleActivo) {
    throw new AppError(
      "No se puede dar de baja un propietario que todavía tiene inmuebles activos",
      400
    );
  }

  return await propietariosRepository.deactivate(id);
};
