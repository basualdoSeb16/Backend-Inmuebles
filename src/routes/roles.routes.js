
import { Router } from "express";

import verifyToken from "../middleware/verifyToken.js";
import authorizePermission from "../middleware/authorizePermission.js";
import validateFields from "../middleware/validateFields.js";

import {
  validateRoleId,
  createRoleValidators,
  updateRoleValidators,
} from "../validators/roles.validators.js";

import {
  getRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
  reactivateRole,
} from "../controllers/roles.controller.js";

const router = Router();

// Consultar todos los roles.
router.get(
  "/roles",
  verifyToken,
  authorizePermission("SEGURIDAD_GESTIONAR"),
  getRoles
);

// Consultar un rol por ID.
router.get(
  "/roles/:id",
  verifyToken,
  authorizePermission("SEGURIDAD_GESTIONAR"),
  validateRoleId,
  validateFields,
  getRoleById
);

// Crear un rol.
router.post(
  "/roles",
  verifyToken,
  authorizePermission("SEGURIDAD_GESTIONAR"),
  createRoleValidators,
  validateFields,
  createRole
);

// Modificar un rol.
router.patch(
  "/roles/:id",
  verifyToken,
  authorizePermission("SEGURIDAD_GESTIONAR"),
  validateRoleId,
  updateRoleValidators,
  validateFields,
  updateRole
);

// Recuperar un rol dado de baja.
router.patch(
  "/roles/:id/reactivar",
  verifyToken,
  authorizePermission("SEGURIDAD_GESTIONAR"),
  validateRoleId,
  validateFields,
  reactivateRole
);

// Dar de baja un rol.
router.delete(
  "/roles/:id",
  verifyToken,
  authorizePermission("SEGURIDAD_GESTIONAR"),
  validateRoleId,
  validateFields,
  deleteRole
);

export default router;
