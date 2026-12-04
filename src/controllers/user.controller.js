
import {
  getUsersService,
  getUserByIdService,
  getAvailablePeopleForUserService,
  registerUserService,
  loginUserService,
  replaceUserService,
  updateUserService,
  deleteUserService,
} from "../services/user.service.js";

import {
  forgotPasswordService,
  resetPasswordService,
} from "../services/password-reset.service.js";

// GET /api/user
export const getUsers = async (req, res, next) => {
  try {
    const usuarios = await getUsersService();
    res.status(200).json(usuarios);
  } catch (error) {
    next(error);
  }
};

// GET /api/personas/disponibles-usuario
export const getAvailablePeopleForUser = async (req, res, next) => {
  try {
    const personas = await getAvailablePeopleForUserService();
    res.status(200).json(personas);
  } catch (error) {
    next(error);
  }
};

// GET /api/user/:id
export const getUserById = async (req, res, next) => {
  try {
    const usuario = await getUserByIdService(req.params.id);
    res.status(200).json(usuario);
  } catch (error) {
    next(error);
  }
};

// POST /api/user
export const registerUser = async (req, res, next) => {
  try {
    const resultado = await registerUserService(req.body);
    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
export const loginUser = async (req, res, next) => {
  try {
    const resultado = await loginUserService(req.body);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
  try {
    const resultado = await forgotPasswordService(req.body.email);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/reset-password
export const resetPassword = async (req, res, next) => {
  try {
    const resultado = await resetPasswordService(
      req.body.token,
      req.body.password
    );

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

// PUT /api/user/:id
export const replaceUser = async (req, res, next) => {
  try {
    await replaceUserService(req.params.id, req.body);

    res.status(200).json({
      mensaje: "Usuario reemplazado correctamente",
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/user/:id
export const updateUser = async (req, res, next) => {
  try {
    const resultado = await updateUserService(
      req.params.id,
      req.body
    );

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/user/:id
export const deleteUser = async (req, res, next) => {
  try {
    const resultado = await deleteUserService(req.params.id);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};
