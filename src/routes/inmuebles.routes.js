
import { Router } from "express";

import verifyToken from "../middleware/verifyToken.js";
import validateFields from "../middleware/validateFields.js";
import authorizePermission from "../middleware/authorizePermission.js";

import {
  validateInmuebleId,
  createInmuebleValidators,
  updateInmuebleValidators,
} from "../validators/inmuebles.validators.js";

import {
  getInmuebles,
  getInmuebleById,
  createInmueble,
  updateInmueble,
  deleteInmueble,
  reactivarInmueble
} from "../controllers/inmuebles.controller.js";

const router = Router();

// Listar todos los inmuebles.
router.get(
  "/inmuebles",
  verifyToken,
  authorizePermission("INMUEBLES_CONSULTAR"),
  getInmuebles
);

// Buscar un inmueble por ID.
router.get(
  "/inmuebles/:id",
  verifyToken,
  authorizePermission("INMUEBLES_CONSULTAR"),
  validateInmuebleId,
  validateFields,
  getInmuebleById
);

// Registrar un inmueble.
router.post(
  "/inmuebles",
  verifyToken,
  authorizePermission("INMUEBLES_CREAR"),
  createInmuebleValidators,
  validateFields,
  createInmueble
);

// Modificar un inmueble.
router.patch(
  "/inmuebles/:id",
  verifyToken,
  authorizePermission("INMUEBLES_EDITAR"),
  updateInmuebleValidators,
  validateFields,
  updateInmueble
);

// Dar de baja un inmueble.
router.delete(
  "/inmuebles/:id",
  verifyToken,
  authorizePermission("INMUEBLES_ELIMINAR"),
  validateInmuebleId,
  validateFields,
  deleteInmueble
);

// Reactivar un inmueble.
router.post(
  "/inmuebles/:id/reactivar",
  verifyToken,
  authorizePermission("INMUEBLES_EDITAR"),
  validateInmuebleId,
  validateFields,
  reactivarInmueble
);

export default router;
