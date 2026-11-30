
import AppError from "../utils/AppError.js";

import {
  findAllPermisos,
  findActiveRole,
  findActivePermiso,
  findPermisoById,
  findPermisosByRole,
  findRolePermission,
  reactivateRolePermission,
  createRolePermission,
  deactivateRolePermission,
} from "../repositories/permisos.repository.js";

// Consulta todos los permisos activos.
export const getPermisosService = async () => {
  return findAllPermisos();
};

// Consulta los permisos activos asignados a un rol.
export const getPermisosByRoleService = async (idRol) => {
  const rol = await findActiveRole(idRol);

  if (!rol) {
    throw new AppError("Rol no encontrado o inactivo", 404);
  }

  const asignaciones = await findPermisosByRole(idRol);

  return {
    rol,
    permisos: asignaciones.map((asignacion) => asignacion.permiso),
  };
};

// Asigna un permiso a un rol.
export const assignPermissionToRoleService = async (
  idRol,
  idPermiso
) => {
  const rol = await findActiveRole(idRol);

  if (!rol) {
    throw new AppError("Rol no encontrado o inactivo", 404);
  }

  const permiso = await findActivePermiso(idPermiso);

  if (!permiso) {
    throw new AppError("Permiso no encontrado o inactivo", 404);
  }

  const asignacionExistente = await findRolePermission(
    idRol,
    idPermiso
  );

  if (asignacionExistente?.fecha_baja === null) {
    throw new AppError(
      "El permiso ya está asignado a este rol",
      409
    );
  }

  let asignacion;

  if (asignacionExistente) {
    asignacion = await reactivateRolePermission(
      idRol,
      idPermiso
    );
  } else {
    asignacion = await createRolePermission(
      idRol,
      idPermiso
    );
  }

  return {
    mensaje: "Permiso asignado correctamente",
    asignacion,
  };
};

// Quita un permiso de un rol mediante baja lógica.
export const removePermissionFromRoleService = async (
  idRol,
  idPermiso
) => {
  const rol = await findActiveRole(idRol);

  if (!rol) {
    throw new AppError("Rol no encontrado o inactivo", 404);
  }

  const permiso = await findPermisoById(idPermiso);

  if (!permiso) {
    throw new AppError("Permiso no encontrado", 404);
  }

  // Evita quitar el permiso de administración de seguridad
  // al rol Superadmin.
  if (
    rol.nombre_rol === "Superadmin" &&
    permiso.nombre_permiso === "SEGURIDAD_GESTIONAR"
  ) {
    throw new AppError(
      "No se puede quitar el permiso de administración de seguridad al Superadmin",
      400
    );
  }

  const asignacion = await findRolePermission(
    idRol,
    idPermiso
  );

  if (!asignacion || asignacion.fecha_baja !== null) {
    throw new AppError(
      "El permiso no está asignado a este rol",
      404
    );
  }

  await deactivateRolePermission(idRol, idPermiso);

  return {
    mensaje: "Permiso quitado correctamente",
  };
};
