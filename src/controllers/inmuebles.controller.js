
import * as inmuebleService from "../services/inmuebles.service.js";

// GET: listar todos los inmuebles.
export const getInmuebles = async (req, res, next) => {
  try {
    const inmuebles = await inmuebleService.getInmuebles();

    res.status(200).json(inmuebles);
  } catch (error) {
    next(error);
  }
};

// GET: buscar un inmueble por su ID.
export const getInmuebleById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const inmueble = await inmuebleService.getInmuebleById(id);

    res.status(200).json(inmueble);
  } catch (error) {
    next(error);
  }
};

// POST: registrar un inmueble.
export const createInmueble = async (req, res, next) => {
  try {
    const inmueble = await inmuebleService.createInmueble(req.body);

    res.status(201).json({
      mensaje: "Inmueble registrado correctamente",
      inmueble,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH: modificar un inmueble.
export const updateInmueble = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const inmueble = await inmuebleService.updateInmueble(
      id,
      req.body
    );

    res.status(200).json({
      mensaje: "Inmueble actualizado correctamente",
      inmueble,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE: dar de baja un inmueble sin borrar su registro.
export const deleteInmueble = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const inmueble = await inmuebleService.deleteInmueble(id);

    res.status(200).json({
      mensaje: "Inmueble dado de baja correctamente",
      inmueble,
    });
  } catch (error) {
    next(error);
  }
};

// POST: reactivar un inmueble.
export const reactivarInmueble = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const inmueble = await inmuebleService.reactivarInmueble(id);

    res.status(200).json({
      mensaje: "Inmueble reactivado correctamente",
      inmueble,
    });
  } catch (error) {
    next(error);
  }
};

