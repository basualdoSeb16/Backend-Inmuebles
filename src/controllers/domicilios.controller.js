
import {
  getDomiciliosService,
  getDomicilioByIdService,
  createDomicilioService,
  updateDomicilioService,
  deleteDomicilioService,
  reactivarDomicilioService,
} from "../services/domicilios.service.js";

// GET /domicilios
export const getDomicilios = async (req, res, next) => {
  try {
    const domicilios = await getDomiciliosService();

    res.status(200).json(domicilios);
  } catch (error) {
    next(error);
  }
};

// GET /domicilios/:id
export const getDomicilioById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const domicilio = await getDomicilioByIdService(id);

    res.status(200).json(domicilio);
  } catch (error) {
    next(error);
  }
};

// POST /domicilios
export const createDomicilio = async (req, res, next) => {
  try {
    const resultado = await createDomicilioService(req.body);

    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
};

// PATCH /domicilios/:id
export const updateDomicilio = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const resultado = await updateDomicilioService(
      id,
      req.body
    );

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

// DELETE /domicilios/:id
export const deleteDomicilio = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const resultado = await deleteDomicilioService(id);

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

// POST /domicilios/:id/reactivar
export const reactivarDomicilio = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const resultado = await reactivarDomicilioService(id);

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};
