
import { prisma } from "../db.js";

// Consulta todos los permisos activos.
export const findAllPermisos = () => {
  return prisma.permiso.findMany({
    where: {
      estado_permiso: "ACTIVO",
      fecha_baja: null,
    },
    orderBy: [
      { modulo: "asc" },
      { nombre_permiso: "asc" },
    ],
  });
};

// Busca un rol activo por su ID.
export const findActiveRole = (id) => {
  return prisma.rol.findFirst({
    where: {
      id_rol: id,
      estado_rol: "ACTIVO",
      fecha_baja: null,
    },
  });
};

// Busca un permiso activo por su ID.
export const findActivePermiso = (id) => {
  return prisma.permiso.findFirst({
    where: {
      id_permiso: id,
      estado_permiso: "ACTIVO",
      fecha_baja: null,
    },
  });
};

// Busca un permiso por su ID, aunque esté inactivo.
export const findPermisoById = (id) => {
  return prisma.permiso.findUnique({
    where: {
      id_permiso: id,
    },
  });
};

// Consulta las asignaciones activas de permisos de un rol.
export const findPermisosByRole = (idRol) => {
  return prisma.rol_permiso.findMany({
    where: {
      id_rol: idRol,
      fecha_baja: null,
      permiso: {
        estado_permiso: "ACTIVO",
        fecha_baja: null,
      },
    },
    include: {
      permiso: true,
    },
    orderBy: {
      id_permiso: "asc",
    },
  });
};

// Busca una asignación entre un rol y un permiso.
export const findRolePermission = (idRol, idPermiso) => {
  return prisma.rol_permiso.findUnique({
    where: {
      id_rol_id_permiso: {
        id_rol: idRol,
        id_permiso: idPermiso,
      },
    },
  });
};

// Reactiva una asignación que anteriormente fue dada de baja.
export const reactivateRolePermission = (idRol, idPermiso) => {
  return prisma.rol_permiso.update({
    where: {
      id_rol_id_permiso: {
        id_rol: idRol,
        id_permiso: idPermiso,
      },
    },
    data: {
      fecha_alta: new Date(),
      fecha_baja: null,
    },
  });
};

// Crea una nueva asignación entre un rol y un permiso.
export const createRolePermission = (idRol, idPermiso) => {
  return prisma.rol_permiso.create({
    data: {
      id_rol: idRol,
      id_permiso: idPermiso,
      fecha_alta: new Date(),
      fecha_baja: null,
    },
  });
};

// Da de baja una asignación entre un rol y un permiso.
export const deactivateRolePermission = (idRol, idPermiso) => {
  return prisma.rol_permiso.update({
    where: {
      id_rol_id_permiso: {
        id_rol: idRol,
        id_permiso: idPermiso,
      },
    },
    data: {
      fecha_baja: new Date(),
    },
  });
};
