
import { Router } from "express";

import verifyToken from "../middleware/verifyToken.js";
import authorizePermission from "../middleware/authorizePermission.js";
import validateFields from "../middleware/validateFields.js";

import {
  createPersona,
  getPersonasDisponiblesUsuario,
} from "../controllers/personas.controller.js";

import {
  createPersonaValidators,
} from "../validators/personas.validators.js";

const router = Router();

// Personas disponibles para crear usuarios.
router.get(
  "/personas/disponibles-usuario",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  getPersonasDisponiblesUsuario
);

// Registrar una persona independiente.
router.post(
  "/personas",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  createPersonaValidators,
  validateFields,
  createPersona
);

export default router;
