
import AppError from "../utils/AppError.js";

import * as inmuebleRepository from "../repositories/inmuebles.repository.js";


// Comprueba que el domicilio y el propietario existan y estén activos.
// También verifica que el domicilio no pertenezca a otro inmueble.
const validarRelaciones = async (
  id_domicilio,
  id_propietario,
  inmuebleActualId = null
) => {
  const domicilio = await inmuebleRepository.findDomicilio(id_domicilio);

  if (!domicilio) {
    throw new AppError("El domicilio indicado no existe", 404);
  }

  if (
    domicilio.estado_domicilio !== "ACTIVO" ||
    domicilio.fecha_baja !== null
  ) {
    throw new AppError("No se puede asignar un domicilio inactivo", 400);
  }

  // Comprobar si el domicilio ya pertenece a otro inmueble.
  const inmuebleExistente =
    await inmuebleRepository.findByDomicilio(
      id_domicilio,
      inmuebleActualId
    );

  if (inmuebleExistente) {
    throw new AppError(
      "El domicilio seleccionado ya está asociado a otro inmueble",
      409
    );
  }

  const propietario = await inmuebleRepository.findPropietario(
    id_propietario
  );

  if (!propietario) {
    throw new AppError("El propietario indicado no existe", 404);
  }

  if (
    propietario.estado_propietario !== "ACTIVO" ||
    propietario.fecha_baja !== null
  ) {
    throw new AppError("No se puede asignar un propietario inactivo", 400);
  }
};

// Construye únicamente los datos permitidos.
const prepararDatosInmueble = (body) => {
  const campos = [
    "id_domicilio",
    "id_propietario",
    "tipo_inmueble",
    "descripcion",
    "superficie",
    "cantidad_ambientes",
    "cantidad_dormitorios",
    "cantidad_banios",
    "precio",
    "moneda",
  ];

  const data = {};

  for (const campo of campos) {
    if (Object.hasOwn(body, campo)) {
      data[campo] = body[campo];
    }
  }

  if (Object.hasOwn(body, "fecha_ingreso")) {
    data.fecha_ingreso = new Date(body.fecha_ingreso);
  }

  return data;
};

// Comprueba que el cliente no intente modificar campos administrados por el sistema.
const validarCamposAdministrados = (body) => {
  if (
    Object.hasOwn(body, "estado_inmueble") ||
    Object.hasOwn(body, "fecha_baja")
  ) {
    throw new AppError(
      "El estado y la fecha de baja del inmueble son administrados por el sistema",
      400
    );
  }
};

// Obtener todos los inmuebles.
export const getInmuebles = async () => {
  return await inmuebleRepository.findAll();
};

// Obtener un inmueble por ID.
export const getInmuebleById = async (id) => {
  const inmueble = await inmuebleRepository.findById(id);

  if (!inmueble) {
    throw new AppError("El inmueble solicitado no existe", 404);
  }

  return inmueble;
};

// Registrar un inmueble.
export const createInmueble = async (body) => {
  validarCamposAdministrados(body);

  const data = prepararDatosInmueble(body);

  await validarRelaciones(
    data.id_domicilio,
    data.id_propietario
  );

  return await inmuebleRepository.create(data);
};

// Modificar un inmueble.
export const updateInmueble = async (id, body) => {
  validarCamposAdministrados(body);

  const data = prepararDatosInmueble(body);

  if (Object.keys(data).length === 0) {
    throw new AppError("No se enviaron datos para modificar", 400);
  }

  const actual = await inmuebleRepository.findByIdSimple(id);

  if (!actual) {
    throw new AppError("El inmueble solicitado no existe", 404);
  }

  if (
    actual.estado_inmueble === "INACTIVO" ||
    actual.fecha_baja !== null
  ) {
    throw new AppError(
      "No se puede modificar un inmueble que está inactivo",
      400
    );
  }

  // Si cambia el domicilio o el propietario, validar las relaciones.
  if (
    Object.hasOwn(data, "id_domicilio") ||
    Object.hasOwn(data, "id_propietario")
  ) {
    await validarRelaciones(
      data.id_domicilio ?? actual.id_domicilio,
      data.id_propietario ?? actual.id_propietario,
      id
    );
  }

  try {
    return await inmuebleRepository.update(id, data);
  } catch (error) {
    if (error.code === "P2025") {
      throw new AppError("El inmueble solicitado no existe", 404);
    }

    throw error;
  }
};

// Dar de baja un inmueble sin eliminar su registro.
export const deleteInmueble = async (id) => {
  const inmueble = await inmuebleRepository.findByIdSimple(id);

  if (!inmueble) {
    throw new AppError("El inmueble solicitado no existe", 404);
  }

  if (
    inmueble.estado_inmueble === "INACTIVO" ||
    inmueble.fecha_baja !== null
  ) {
    throw new AppError("El inmueble ya está dado de baja", 400);
  }

  // No se permite dar de baja un inmueble con alquiler pendiente o vigente.
  const alquilerActivo = await inmuebleRepository.findAlquilerActivo(id);

  if (alquilerActivo) {
    throw new AppError(
      "No se puede dar de baja un inmueble con un alquiler pendiente o vigente",
      400
    );
  }

  try {
    return await inmuebleRepository.softDelete(id);
  } catch (error) {
    if (error.code === "P2025") {
      throw new AppError("El inmueble solicitado no existe", 404);
    }

    throw error;
  }
};

// Reactiva un inmueble dado de baja.
export const reactivarInmueble = async (id) => {
  const inmueble = await inmuebleRepository.findByIdSimple(id);

  if (!inmueble) {
    throw new AppError("El inmueble solicitado no existe", 404);
  }

  if (
    inmueble.estado_inmueble !== "INACTIVO" &&
    inmueble.fecha_baja === null
  ) {
    throw new AppError("El inmueble ya está activo", 400);
  }

  // Comprueba que el domicilio y el propietario estén activos.
  await validarRelaciones(
    inmueble.id_domicilio,
    inmueble.id_propietario,
    id
  );

  // Comprueba que no tenga un alquiler pendiente o vigente.
  const alquilerActivo =
    await inmuebleRepository.findAlquilerActivo(id);

  if (alquilerActivo) {
    throw new AppError(
      "No se puede reactivar un inmueble con un alquiler pendiente o vigente",
      400
    );
  }

  try {
    return await inmuebleRepository.reactivate(id);
  } catch (error) {
    if (error.code === "P2025") {
      throw new AppError("El inmueble solicitado no existe", 404);
    }

    throw error;
  }
};