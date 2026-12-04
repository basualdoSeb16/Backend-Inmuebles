
import AppError from "../utils/AppError.js";

import {
  findAllRoles,
  findRoleById,
  findRole,
  createRole,
  updateRole,
  reactivateRole,
  countAssignedUsers,
  deactivateRole,
} from "../repositories/roles.repository.js";

// Roles principales protegidos del sistema.
const rolesDelSistema = ["Superadmin", "Gerente", "Empleado"];

// Convierte los errores de nombres duplicados de Prisma.
const manejarErrorDuplicado = (error) => {
  if (error.code === "P2002") {
    throw new AppError("Ya existe un rol con ese nombre", 409);
  }

  throw error;
};

// GET /roles
export const getRolesService = async () => {
  return await findAllRoles();
};

// GET /roles/:id
export const getRoleByIdService = async (id) => {
  const rol = await findRoleById(Number(id));

  if (!rol) {
    throw new AppError("Rol no encontrado", 404);
  }

  return rol;
};

// POST /roles
export const createRoleService = async (body) => {
  const { nombre_rol, descripcion } = body;

  try {
    const rol = await createRole({
      nombre_rol: nombre_rol.trim(),
      descripcion: descripcion?.trim() || null,
      estado_rol: "ACTIVO",
      fecha_alta: new Date(),
      fecha_baja: null,
    });

    return {
      mensaje: "Rol creado correctamente",
      rol,
    };
  } catch (error) {
    manejarErrorDuplicado(error);
  }
};

// PATCH /roles/:id
export const updateRoleService = async (id, body) => {
  const idRol = Number(id);

  const {
    nombre_rol,
    descripcion,
    estado_rol,
  } = body;

  const rolExistente = await findRole(idRol);

  if (!rolExistente || rolExistente.fecha_baja !== null) {
    throw new AppError("Rol no encontrado o inactivo", 404);
  }

  // Protege los roles principales del sistema.
  if (
    rolesDelSistema.includes(rolExistente.nombre_rol) &&
    nombre_rol &&
    nombre_rol.trim() !== rolExistente.nombre_rol
  ) {
    throw new AppError(
      "No se puede cambiar el nombre de un rol del sistema",
      400
    );
  }

  if (
    rolesDelSistema.includes(rolExistente.nombre_rol) &&
    estado_rol === "INACTIVO"
  ) {
    throw new AppError(
      "No se puede desactivar un rol principal del sistema",
      400
    );
  }

  const datos = {
    ...(nombre_rol !== undefined && {
      nombre_rol: nombre_rol.trim(),
    }),
    ...(descripcion !== undefined && {
      descripcion: descripcion?.trim() || null,
    }),
    ...(estado_rol !== undefined && {
      estado_rol,
    }),
  };

  try {
    const rolActualizado = await updateRole(idRol, datos);

    return {
      mensaje: "Rol actualizado correctamente",
      rol: rolActualizado,
    };
  } catch (error) {
    manejarErrorDuplicado(error);
  }
};

// PATCH /roles/:id/reactivar
export const reactivateRoleService = async (id) => {
  const idRol = Number(id);

  const rol = await findRole(idRol);

  if (!rol) {
    throw new AppError("Rol no encontrado", 404);
  }

  // No permite recuperar roles principales del sistema.
  if (rolesDelSistema.includes(rol.nombre_rol)) {
    throw new AppError(
      "No se necesita recuperar un rol principal del sistema",
      400
    );
  }

  // Comprueba que el rol realmente esté inactivo.
  if (
    rol.estado_rol === "ACTIVO" &&
    rol.fecha_baja === null
  ) {
    throw new AppError(
      "El rol ya se encuentra activo",
      409
    );
  }

  const rolReactivado = await reactivateRole(idRol);

  return {
    mensaje: "Rol recuperado correctamente. Sus permisos deben asignarse nuevamente.",
    rol: rolReactivado,
  };
};

// DELETE /roles/:id
export const deleteRoleService = async (id) => {
  const idRol = Number(id);

  const rol = await findRole(idRol);

  if (!rol || rol.fecha_baja !== null) {
    throw new AppError("Rol no encontrado o inactivo", 404);
  }

  // No permite dar de baja los roles principales.
  if (rolesDelSistema.includes(rol.nombre_rol)) {
    throw new AppError(
      "No se puede dar de baja un rol principal del sistema",
      400
    );
  }

  // Comprueba que no existan usuarios con ese rol activo.
  const usuariosAsignados = await countAssignedUsers(idRol);

  if (usuariosAsignados > 0) {
    throw new AppError(
      "No se puede dar de baja un rol que tiene usuarios asignados",
      409
    );
  }

  await deactivateRole(idRol);

  return {
    mensaje: "Rol dado de baja correctamente",
  };
};
