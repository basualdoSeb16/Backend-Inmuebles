
import { prisma } from "../db.js";

// Obtiene todos los domicilios, activos e inactivos, con los datos de la persona.
export const findAllDomicilios = () => {
  return prisma.domicilio.findMany({
    include: {
      persona: true,
    },
    orderBy: {
      id_domicilio: "asc",
    },
  });
};

// Busca un domicilio activo por su ID e incluye la persona.
export const findActiveDomicilioById = (id) => {
  return prisma.domicilio.findFirst({
    where: {
      id_domicilio: id,
      estado_domicilio: "ACTIVO",
      fecha_baja: null,
    },
    include: {
      persona: true,
    },
  });
};

// Busca un domicilio activo sin incluir relaciones.
export const findActiveDomicilio = (id) => {
  return prisma.domicilio.findFirst({
    where: {
      id_domicilio: id,
      estado_domicilio: "ACTIVO",
      fecha_baja: null,
    },
  });
};

// Busca una persona activa.
export const findActivePersona = (id) => {
  return prisma.persona.findFirst({
    where: {
      id_persona: id,
      estado_persona: "ACTIVO",
      fecha_baja: null,
    },
  });
};

// Cuenta los inmuebles asociados a un domicilio.
export const countInmueblesByDomicilio = (id) => {
  return prisma.inmueble.count({
    where: {
      id_domicilio: id,
    },
  });
};

// Registra un domicilio e incluye los datos de la persona.
export const createDomicilioRepository = (data) => {
  return prisma.domicilio.create({
    data,
    include: {
      persona: true,
    },
  });
};

// Actualiza un domicilio e incluye los datos de la persona.
export const updateDomicilioRepository = (id, data) => {
  return prisma.domicilio.update({
    where: {
      id_domicilio: id,
    },
    data,
    include: {
      persona: true,
    },
  });
};

// Realiza la baja lógica de un domicilio.
export const deactivateDomicilio = (id) => {
  return prisma.domicilio.update({
    where: {
      id_domicilio: id,
    },
    data: {
      estado_domicilio: "INACTIVO",
      fecha_baja: new Date(),
    },
  });
};

// Busca un domicilio por ID, aunque esté inactivo.
export const findDomicilioById = (id) => {
  return prisma.domicilio.findUnique({
    where: {
      id_domicilio: id,
    },
  });
};

// Reactiva un domicilio.
export const reactivateDomicilio = (id) => {
  return prisma.domicilio.update({
    where: {
      id_domicilio: id,
    },
    data: {
      estado_domicilio: "ACTIVO",
      fecha_baja: null,
    },
    include: {
      persona: true,
    },
  });
};
