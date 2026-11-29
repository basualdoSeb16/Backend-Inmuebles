
import { Router } from "express";

import verifyToken from "../middleware/verifyToken.js";
import validateFields from "../middleware/validateFields.js";
import authorizePermission from "../middleware/authorizePermission.js";

import {
  validatePropietarioId,
  createPropietarioValidators,
  updatePropietarioValidators,
} from "../validators/propietarios.validators.js";

import {
  getPropietarios,
  getPropietarioById,
  createPropietario,
  updatePropietario,
  deletePropietario,
} from "../controllers/propietarios.controller.js";

const router = Router();

// Listar propietarios.
router.get(
  "/propietarios",
  verifyToken,
  authorizePermission("PROPIETARIOS_CONSULTAR"),
  getPropietarios
);

// Buscar propietario por ID.
router.get(
  "/propietarios/:id",
  verifyToken,
  authorizePermission("PROPIETARIOS_CONSULTAR"),
  validatePropietarioId,
  validateFields,
  getPropietarioById
);

// Registrar propietario.
router.post(
  "/propietarios",
  verifyToken,
  authorizePermission("PROPIETARIOS_CREAR"),
  createPropietarioValidators,
  validateFields,
  createPropietario
);

// Modificar propietario.
router.patch(
  "/propietarios/:id",
  verifyToken,
  authorizePermission("PROPIETARIOS_EDITAR"),
  updatePropietarioValidators,
  validateFields,
  updatePropietario
);

// Dar de baja propietario.
router.delete(
  "/propietarios/:id",
  verifyToken,
  authorizePermission("PROPIETARIOS_ELIMINAR"),
  validatePropietarioId,
  validateFields,
  deletePropietario
);

export default router;
