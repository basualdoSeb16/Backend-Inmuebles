
import {
  getPagosService,
  getPagoByIdService,
  getPagosByAlquilerService,
  createPagoService,
  registrarDetallePagoService,
  updatePagoService,
  deletePagoService,
} from "../services/pagos.service.js";

// GET /api/pagos
export const getPagos = async (req, res, next) => {
  try {
    const pagos = await getPagosService();

    res.json(pagos);
  } catch (error) {
    next(error);
  }
};

// GET /api/pagos/:id
export const getPagoById = async (req, res, next) => {
  try {
    const pago = await getPagoByIdService(req.params.id);

    res.json(pago);
  } catch (error) {
    next(error);
  }
};

// GET /api/alquileres/:id/pagos
export const getPagosByAlquiler = async (req, res, next) => {
  try {
    const pagos = await getPagosByAlquilerService(req.params.id);

    res.json(pagos);
  } catch (error) {
    next(error);
  }
};

// POST /api/pagos
export const createPago = async (req, res, next) => {
  try {
    const nuevoPago = await createPagoService(req.body);

    res.status(201).json(nuevoPago);
  } catch (error) {
    next(error);
  }
};

// POST /api/pagos/:id/detalles
export const registrarDetallePago = async (req, res, next) => {
  try {
    const resultado = await registrarDetallePagoService(
      req.params.id,
      req.body
    );

    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/pagos/:id
export const updatePago = async (req, res, next) => {
  try {
    const actualizado = await updatePagoService(
      req.params.id,
      req.body
    );

    res.json(actualizado);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/pagos/:id
export const deletePago = async (req, res, next) => {
  try {
    const actualizado = await deletePagoService(req.params.id);

    res.json({
      mensaje: "Pago anulado correctamente",
      pago: actualizado,
    });
  } catch (error) {
    next(error);
  }
};

