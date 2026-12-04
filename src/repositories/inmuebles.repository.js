
import { prisma } from "../db.js";

// Relaciones que se devuelven junto con el inmueble.
const inmuebleRelations = {
  domicilio: true,
  propietario: {
    include: {
      persona: true,
    },
  },
};

// Obtener todos los inmuebles.
export const findAll = async () => {
  return await prisma.inmueble.findMany({
    include: inmuebleRelations,
    orderBy: {
      id_inmueble: "asc",
    },
  });
};

// Buscar un inmueble por ID incluyendo sus relaciones.
export const findById = async (id) => {
  return await prisma.inmueble.findUnique({
    where: { id_inmueble: id },
    include: inmuebleRelations,
  });
};

// Buscar un inmueble por ID sin incluir relaciones.
export const findByIdSimple = async (id) => {
  return await prisma.inmueble.findUnique({
    where: { id_inmueble: id },
  });
};

// Buscar si un domicilio ya está asociado a otro inmueble.
// excludeId permite excluir el inmueble que estamos editando.
export const findByDomicilio = async (id_domicilio, excludeId = null) => {
  return await prisma.inmueble.findFirst({
    where: {
      id_domicilio,
      ...(excludeId !== null
        ? {
            id_inmueble: {
              not: excludeId,
            },
          }
        : {}),
    },
  });
};

// Buscar un domicilio.
export const findDomicilio = async (id_domicilio) => {
  return await prisma.domicilio.findUnique({
    where: { id_domicilio },
  });
};

// Buscar un propietario.
export const findPropietario = async (id_propietario) => {
  return await prisma.propietario.findUnique({
    where: { id_propietario },
  });
};

// Registrar un inmueble.
export const create = async (data) => {
  return await prisma.inmueble.create({
    data: {
      ...data,
      estado_inmueble: "DISPONIBLE",
      fecha_baja: null,
    },
    include: inmuebleRelations,
  });
};

// Modificar un inmueble.
export const update = async (id, data) => {
  return await prisma.inmueble.update({
    where: { id_inmueble: id },
    data,
    include: inmuebleRelations,
  });
};

// Buscar alquileres pendientes o vigentes de un inmueble.
export const findAlquilerActivo = async (id_inmueble) => {
  return await prisma.alquiler.findFirst({
    where: {
      id_inmueble,
      estado_alquiler: {
        in: ["PENDIENTE", "VIGENTE"],
      },
    },
  });
};

// Dar de baja un inmueble sin eliminarlo físicamente.
export const softDelete = async (id) => {
  return await prisma.inmueble.update({
    where: { id_inmueble: id },
    data: {
      estado_inmueble: "INACTIVO",
      fecha_baja: new Date(),
    },
  });
};

// Reactiva un inmueble.
export const reactivate = async (id) => {
  return await prisma.inmueble.update({
    where: {
      id_inmueble: id,
    },
    data: {
      estado_inmueble: "DISPONIBLE",
      fecha_baja: null,
    },
    include: inmuebleRelations,
  });
};
