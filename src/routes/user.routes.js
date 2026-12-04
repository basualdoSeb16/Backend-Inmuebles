
import { Router } from "express";

import verifyToken from "../middleware/verifyToken.js";
import authorizePermission from "../middleware/authorizePermission.js";
import validateFields from "../middleware/validateFields.js";

import {
  createUserValidators,
  updateUserValidators,
  validateUserId,
  loginValidators,
  forgotPasswordValidators,
  resetPasswordValidators,
} from "../validators/user.validators.js";

import {
  getUsers,
  getUserById,
  getAvailablePeopleForUser,
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
  replaceUser,
  updateUser,
  deleteUser,
} from "../controllers/user.controller.js";

const router = Router();

// Autenticación y recuperación de contraseña.
router.post("/auth/login", loginValidators, validateFields, loginUser);

router.post(
  "/auth/forgot-password",
  forgotPasswordValidators,
  validateFields,
  forgotPassword
);

router.post(
  "/auth/reset-password",
  resetPasswordValidators,
  validateFields,
  resetPassword
);

// Personas disponibles para crear usuarios.
router.get(
  "/personas/disponibles-usuario",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  getAvailablePeopleForUser
);

// Gestión de usuarios.
router.post(
  "/user",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  createUserValidators,
  validateFields,
  registerUser
);

router.get(
  "/user",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  getUsers
);

router.get(
  "/user/:id",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  validateUserId,
  validateFields,
  getUserById
);

router.put(
  "/user/:id",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  validateUserId,
  updateUserValidators,
  validateFields,
  replaceUser
);

router.patch(
  "/user/:id",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  validateUserId,
  updateUserValidators,
  validateFields,
  updateUser
);

router.delete(
  "/user/:id",
  verifyToken,
  authorizePermission("USUARIOS_GESTIONAR"),
  validateUserId,
  validateFields,
  deleteUser
);

export default router;
