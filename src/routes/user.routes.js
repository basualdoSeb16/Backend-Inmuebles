
import { Router } from "express";

import verifyToken from "../middleware/verifyToken.js";
import authorizePermission from "../middleware/authorizePermission.js";
import validateFields from "../middleware/validateFields.js";

import {
  createUserValidators,
  updateUserValidators,
  validateUserId,
  loginValidators,
} from "../validators/user.validators.js";

import {
  getUsers,
  getUserById,
  getAvailablePeopleForUser,
  registerUser,
  loginUser,
  replaceUser,
  updateUser,
  deleteUser,
} from "../controllers/user.controller.js";

const router = Router();

// Inicio de sesión: no requiere token.
router.post(
  "/auth/login",
  loginValidators,
  validateFields,
  loginUser
);

// Consultar personas disponibles para crear usuarios.
router.get(
  "/personas/disponibles-usuario",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  getAvailablePeopleForUser
);

// Registrar usuarios: solamente Superadmin.
router.post(
  "/user",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  createUserValidators,
  validateFields,
  registerUser
);

// Consultar usuarios: solamente Superadmin.
router.get(
  "/user",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  getUsers
);

// Consultar un usuario por ID.
router.get(
  "/user/:id",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  validateUserId,
  validateFields,
  getUserById
);

// Reemplazar datos de un usuario.
router.put(
  "/user/:id",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  validateUserId,
  updateUserValidators,
  validateFields,
  replaceUser
);

// Actualizar parcialmente un usuario.
router.patch(
  "/user/:id",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  validateUserId,
  updateUserValidators,
  validateFields,
  updateUser
);

// Dar de baja un usuario.
router.delete(
  "/user/:id",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  validateUserId,
  validateFields,
  deleteUser
);

export default router;
