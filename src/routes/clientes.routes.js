
import { Router } from "express";

import verifyToken from "../middleware/verifyToken.js";
import validateFields from "../middleware/validateFields.js";
import authorizePermission from "../middleware/authorizePermission.js";

import {
  validateClienteId,
  createClienteValidators,
  updateClienteValidators,
} from "../validators/clientes.validators.js";

import {
  getClientes,
  getClienteById,
  createCliente,
  updateCliente,
  deleteCliente,
} from "../controllers/clientes.controller.js";

const router = Router();

// Listar todos los clientes.
router.get(
  "/clientes",
  verifyToken,
  authorizePermission("CLIENTES_CONSULTAR"),
  getClientes
);

// Buscar un cliente por ID.
router.get(
  "/clientes/:id",
  verifyToken,
  authorizePermission("CLIENTES_CONSULTAR"),
  validateClienteId,
  validateFields,
  getClienteById
);

// Registrar un cliente.
router.post(
  "/clientes",
  verifyToken,
  authorizePermission("CLIENTES_CREAR"),
  createClienteValidators,
  validateFields,
  createCliente
);

// Modificar un cliente.
router.patch(
  "/clientes/:id",
  verifyToken,
  authorizePermission("CLIENTES_EDITAR"),
  updateClienteValidators,
  validateFields,
  updateCliente
);

// Dar de baja un cliente.
router.delete(
  "/clientes/:id",
  verifyToken,
  authorizePermission("CLIENTES_ELIMINAR"),
  validateClienteId,
  validateFields,
  deleteCliente
);

export default router;
