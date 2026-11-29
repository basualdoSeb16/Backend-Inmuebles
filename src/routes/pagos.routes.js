
import { Router } from "express";

import {
  getPagos,
  getPagoById,
  getPagosByAlquiler,
  createPago,
  registrarDetallePago,
  updatePago,
  deletePago,
} from "../controllers/pagos.controller.js";

import {
  validatePagoId,
  validateAlquilerPagoId,
  createPagoValidators,
  createDetallePagoValidators,
  updatePagoValidators,
} from "../validators/pagos.validators.js";

import verifyToken from "../middleware/verifyToken.js";
import authorizePermission from "../middleware/authorizePermission.js";
import validateFields from "../middleware/validateFields.js";

const router = Router();

// Consultar todos los pagos.
router.get(
  "/pagos",
  verifyToken,
  authorizePermission("PAGOS_CONSULTAR"),
  getPagos
);

// Consultar un pago por ID.
router.get(
  "/pagos/:id",
  verifyToken,
  authorizePermission("PAGOS_CONSULTAR"),
  validatePagoId,
  validateFields,
  getPagoById
);

// Consultar los pagos de un alquiler.
router.get(
  "/alquileres/:id/pagos",
  verifyToken,
  authorizePermission("PAGOS_CONSULTAR"),
  validateAlquilerPagoId,
  validateFields,
  getPagosByAlquiler
);

// Registrar un nuevo pago.
router.post(
  "/pagos",
  verifyToken,
  authorizePermission("PAGOS_CREAR"),
  createPagoValidators,
  validateFields,
  createPago
);

// Registrar un abono dentro de un pago existente.
router.post(
  "/pagos/:id/detalles",
  verifyToken,
  authorizePermission("PAGOS_CREAR"),
  validatePagoId,
  createDetallePagoValidators,
  validateFields,
  registrarDetallePago
);

// Modificar datos administrativos de un pago.
router.patch(
  "/pagos/:id",
  verifyToken,
  authorizePermission("PAGOS_EDITAR"),
  validatePagoId,
  updatePagoValidators,
  validateFields,
  updatePago
);

// Anular un pago.
router.delete(
  "/pagos/:id",
  verifyToken,
  authorizePermission("PAGOS_ANULAR"),
  validatePagoId,
  validateFields,
  deletePago
);

export default router;
