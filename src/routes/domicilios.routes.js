
import { Router } from "express";

import verifyToken from "../middleware/verifyToken.js";
import authorizePermission from "../middleware/authorizePermission.js";
import validateFields from "../middleware/validateFields.js";

import {
  validateDomicilioId,
  createDomicilioValidators,
  updateDomicilioValidators,
} from "../validators/domicilios.validators.js";

import {
  getDomicilios,
  getDomicilioById,
  createDomicilio,
  updateDomicilio,
  deleteDomicilio,
  reactivarDomicilio,
} from "../controllers/domicilios.controller.js";

const router = Router();

// Consultar todos los domicilios.
router.get(
  "/domicilios",
  verifyToken,
  authorizePermission("DOMICILIOS_CONSULTAR"),
  getDomicilios
);

// Consultar un domicilio por ID.
router.get(
  "/domicilios/:id",
  verifyToken,
  authorizePermission("DOMICILIOS_CONSULTAR"),
  validateDomicilioId,
  validateFields,
  getDomicilioById
);

// Crear un domicilio.
router.post(
  "/domicilios",
  verifyToken,
  authorizePermission("DOMICILIOS_CREAR"),
  createDomicilioValidators,
  validateFields,
  createDomicilio
);

// Modificar un domicilio.
router.patch(
  "/domicilios/:id",
  verifyToken,
  authorizePermission("DOMICILIOS_EDITAR"),
  validateDomicilioId,
  updateDomicilioValidators,
  validateFields,
  updateDomicilio
);

// Dar de baja un domicilio.
router.delete(
  "/domicilios/:id",
  verifyToken,
  authorizePermission("DOMICILIOS_ELIMINAR"),
  validateDomicilioId,
  validateFields,
  deleteDomicilio
);

// Reactivar un domicilio.
router.post(
  "/domicilios/:id/reactivar",
  verifyToken,
  authorizePermission("DOMICILIOS_EDITAR"),
  validateDomicilioId,
  validateFields,
  reactivarDomicilio
);

export default router;
