
import { Router } from "express";

import {
  getAlquileres,
  getAlquilerById,
  createAlquiler,
  updateAlquiler,
  deleteAlquiler,
} from "../controllers/alquileres.controller.js";

import {
  validateAlquilerId,
  createAlquilerValidators,
  updateAlquilerValidators,
} from "../validators/alquileres.validators.js";

import verifyToken from "../middleware/verifyToken.js";
import authorizePermission from "../middleware/authorizePermission.js";
import validateFields from "../middleware/validateFields.js";

const router = Router();

// Consultar todos los alquileres.
router.get(
  "/alquileres",
  verifyToken,
  authorizePermission("ALQUILERES_CONSULTAR"),
  getAlquileres
);

// Consultar un alquiler por ID.
router.get(
  "/alquileres/:id",
  verifyToken,
  authorizePermission("ALQUILERES_CONSULTAR"),
  validateAlquilerId,
  validateFields,
  getAlquilerById
);

// Registrar un alquiler.
router.post(
  "/alquileres",
  verifyToken,
  authorizePermission("ALQUILERES_CREAR"),
  createAlquilerValidators,
  validateFields,
  createAlquiler
);

// Modificar un alquiler.
router.patch(
  "/alquileres/:id",
  verifyToken,
  authorizePermission("ALQUILERES_EDITAR"),
  updateAlquilerValidators,
  validateFields,
  updateAlquiler
);

// Anular un alquiler (baja lógica).
router.delete(
  "/alquileres/:id",
  verifyToken,
  authorizePermission("ALQUILERES_ANULAR"),
  validateAlquilerId,
  validateFields,
  deleteAlquiler
);

export default router;
