
import { prisma } from "../db.js";

// Obtiene todos los roles.
export const findAllRoles = () => {
  return prisma.rol.findMany({
    orderBy: {
      id_rol: "asc",
    },
  });
};

// Busca un rol por ID con sus permisos y usuarios activos.
export const findRoleById = (id) => {
  return prisma.rol.findUnique({
    where: {
      id_rol: id,
    },
    include: {
      rol_permiso: {
        where: {
          fecha_baja: null,
        },
        include: {
          permiso: true,
        },
      },
      usuario_rol: {
        where: {
          fecha_baja: null,
        },
      },
    },
  });
};

// Busca un rol sin relaciones.
export const findRole = (id) => {
  return prisma.rol.findUnique({
    where: {
      id_rol: id,
    },
  });
};

// Crea un rol.
export const createRole = (data) => {
  return prisma.rol.create({
    data,
  });
};

// Actualiza un rol.
export const updateRole = (id, data) => {
  return prisma.rol.update({
    where: {
      id_rol: id,
    },
    data,
  });
};

// Reactiva un rol dado de baja.
export const reactivateRole = (id) => {
  return prisma.rol.update({
    where: {
      id_rol: id,
    },
    data: {
      estado_rol: "ACTIVO",
      fecha_baja: null,
    },
  });
};

// Cuenta los usuarios que tienen asignado el rol activamente.
export const countAssignedUsers = (id) => {
  return prisma.usuario_rol.count({
    where: {
      id_rol: id,
      fecha_baja: null,
    },
  });
};

// Ejecuta la baja lógica del rol y sus permisos en una transacción.
export const deactivateRole = (id) => {
  return prisma.$transaction(async (tx) => {
    const hoy = new Date();

    await tx.rol_permiso.updateMany({
      where: {
        id_rol: id,
        fecha_baja: null,
      },
      data: {
        fecha_baja: hoy,
      },
    });

    await tx.rol.update({
      where: {
        id_rol: id,
      },
      data: {
        estado_rol: "INACTIVO",
        fecha_baja: hoy,
      },
    });
  });
};

