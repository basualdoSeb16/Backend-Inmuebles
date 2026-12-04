import {
  getMetodosPagoService,
} from "../services/metodos-pago.service.js";

export const getMetodosPago = async (req, res, next) => {
  try {
    const metodosPago = await getMetodosPagoService();

    return res.status(200).json({
      mensaje: "Métodos de pago obtenidos correctamente",
      datos: metodosPago,
    });
  } catch (error) {
    next(error);
  }
};