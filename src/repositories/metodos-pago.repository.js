import { prisma } from "../db.js";

// Obtener todos los métodos de pago.
export const findAllMetodosPago = async () => {
  return await prisma.metodo_pago.findMany({
    where: {
      estado_metodo: "ACTIVO",
    },
    orderBy: {
      nombre_metodo: "asc",
    },
  });
};