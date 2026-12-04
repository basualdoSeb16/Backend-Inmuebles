
import {
  getRolesService,
  getRoleByIdService,
  createRoleService,
  updateRoleService,
  deleteRoleService,
  reactivateRoleService,
} from "../services/roles.service.js";

// GET /roles
export const getRoles = async (req, res, next) => {
  try {
    const roles = await getRolesService();

    res.status(200).json(roles);
  } catch (error) {
    next(error);
  }
};

// GET /roles/:id
export const getRoleById = async (req, res, next) => {
  try {
    const rol = await getRoleByIdService(req.params.id);

    res.status(200).json(rol);
  } catch (error) {
    next(error);
  }
};

// POST /roles
export const createRole = async (req, res, next) => {
  try {
    const resultado = await createRoleService(req.body);

    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
};

// PATCH /roles/:id
export const updateRole = async (req, res, next) => {
  try {
    const resultado = await updateRoleService(
      req.params.id,
      req.body
    );

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

// PATCH /roles/:id/reactivar
export const reactivateRole = async (req, res, next) => {
  try {
    const resultado = await reactivateRoleService(req.params.id);

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

// DELETE /roles/:id
export const deleteRole = async (req, res, next) => {
  try {
    const resultado = await deleteRoleService(req.params.id);

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

