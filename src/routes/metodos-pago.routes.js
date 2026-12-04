import { Router } from "express";

import {
  getMetodosPago,
} from "../controllers/metodos-pago.controller.js";

import verifyToken from "../middleware/verifyToken.js";
import authorizePermission from "../middleware/authorizePermission.js";

const router = Router();

// Consultar métodos de pago activos.
router.get(
  "/metodos-pago",
  verifyToken,
  authorizePermission("PAGOS_CONSULTAR"),
  getMetodosPago
);

export default router;