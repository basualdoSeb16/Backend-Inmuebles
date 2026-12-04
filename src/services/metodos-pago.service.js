import {
  findAllMetodosPago,
} from "../repositories/metodos-pago.repository.js";

export const getMetodosPagoService = async () => {
  return await findAllMetodosPago();
};