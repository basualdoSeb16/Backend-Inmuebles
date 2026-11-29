
import { Router } from "express";

import verifyToken from "../middleware/verifyToken.js";
import authorizePermission from "../middleware/authorizePermission.js";
import validateFields from "../middleware/validateFields.js";

import {
  validatePermissionId,
  validateRolePermissionIds,
} from "../validators/permisos.validators.js";

import {
  getPermisos,
  getPermisosByRole,
  assignPermissionToRole,
  removePermissionFromRole,
} from "../controllers/permisos.controller.js";

const router = Router();

// Consultar todos los permisos.
router.get(
  "/permisos",
  verifyToken,
  authorizePermission("SEGURIDAD_GESTIONAR"),
  getPermisos
);

// Consultar los permisos asignados a un rol.
router.get(
  "/roles/:id/permisos",
  verifyToken,
  authorizePermission("SEGURIDAD_GESTIONAR"),
  validatePermissionId,
  validateFields,
  getPermisosByRole
);

// Asignar un permiso a un rol.
router.post(
  "/roles/:id/permisos",
  verifyToken,
  authorizePermission("SEGURIDAD_GESTIONAR"),
  validateRolePermissionIds,
  validateFields,
  assignPermissionToRole
);

// Quitar un permiso de un rol.
router.delete(
  "/roles/:id/permisos/:permisoId",
  verifyToken,
  authorizePermission("SEGURIDAD_GESTIONAR"),
  validateRolePermissionIds,
  validateFields,
  removePermissionFromRole
);

export default router;
