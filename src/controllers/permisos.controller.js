
import {
  getPermisosService,
  getPermisosByRoleService,
  assignPermissionToRoleService,
  removePermissionFromRoleService,
} from "../services/permisos.service.js";

// GET /permisos
export const getPermisos = async (req, res, next) => {
  try {
    const permisos = await getPermisosService();

    res.status(200).json(permisos);
  } catch (error) {
    next(error);
  }
};

// GET /roles/:id/permisos
export const getPermisosByRole = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const resultado = await getPermisosByRoleService(id);

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

// POST /roles/:id/permisos
export const assignPermissionToRole = async (req, res, next) => {
  try {
    const idRol = Number(req.params.id);
    const idPermiso = Number(req.body.id_permiso);

    const resultado = await assignPermissionToRoleService(
      idRol,
      idPermiso
    );

    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
};

// DELETE /roles/:id/permisos/:permisoId
export const removePermissionFromRole = async (req, res, next) => {
  try {
    const idRol = Number(req.params.id);
    const idPermiso = Number(req.params.permisoId);

    const resultado = await removePermissionFromRoleService(
      idRol,
      idPermiso
    );

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

