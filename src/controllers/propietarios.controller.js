
import {
  getPropietariosService,
  getPropietarioByIdService,
  createPropietarioService,
  updatePropietarioService,
  deletePropietarioService,
} from "../services/propietarios.service.js";

// GET: listar todos los propietarios.
export const getPropietarios = async (req, res, next) => {
  try {
    const propietarios = await getPropietariosService();

    res.status(200).json(propietarios);
  } catch (error) {
    next(error);
  }
};

// GET: buscar propietario por ID.
export const getPropietarioById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const propietario = await getPropietarioByIdService(id);

    res.status(200).json(propietario);
  } catch (error) {
    next(error);
  }
};

// POST: registrar un propietario.
export const createPropietario = async (req, res, next) => {
  try {
    const propietario = await createPropietarioService(req.body);

    res.status(201).json({
      mensaje: "Propietario registrado correctamente",
      propietario,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH: modificar datos del propietario.
export const updatePropietario = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const propietario = await updatePropietarioService(id, req.body);

    res.status(200).json({
      mensaje: "Propietario actualizado correctamente",
      propietario,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE: dar de baja al propietario.
export const deletePropietario = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const propietario = await deletePropietarioService(id);

    res.status(200).json({
      mensaje: "Propietario dado de baja correctamente",
      propietario,
    });
  } catch (error) {
    next(error);
  }
};
