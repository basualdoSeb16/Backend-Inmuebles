
import {
  getAlquileresService,
  getAlquilerByIdService,
  createAlquilerService,
  updateAlquilerService,
  deleteAlquilerService,
} from "../services/alquileres.service.js";

// GET /api/alquileres
export const getAlquileres = async (req, res, next) => {
  try {
    const alquileres = await getAlquileresService();

    res.json(alquileres);
  } catch (error) {
    next(error);
  }
};

// GET /api/alquileres/:id
export const getAlquilerById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const alquiler = await getAlquilerByIdService(id);

    res.json(alquiler);
  } catch (error) {
    next(error);
  }
};

// POST /api/alquileres
export const createAlquiler = async (req, res, next) => {
  try {
    const nuevoAlquiler = await createAlquilerService(req.body, req.id);

    res.status(201).json(nuevoAlquiler);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/alquileres/:id
export const updateAlquiler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const resultado = await updateAlquilerService(id, req.body);

    res.json(resultado);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/alquileres/:id
export const deleteAlquiler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    await deleteAlquilerService(id);

    res.json({
      mensaje: "Alquiler cancelado correctamente",
    });
  } catch (error) {
    next(error);
  }
};
