
import { prisma } from "../db.js";

// Relaciones que se incluyen al consultar un pago.
export const pagoRelations = {
  alquiler: {
    include: {
      cliente: {
        include: {
          persona: true,
        },
      },
      inmueble: true,
    },
  },
  detalle_pago: {
    include: {
      metodo_pago: true,
    },
  },
};

// Obtiene todos los pagos.
export const findAllPagos = () => {
  return prisma.pago.findMany({
    include: pagoRelations,
    orderBy: { id_pago: "desc" },
  });
};

// Busca un pago por ID.
export const findPagoById = (id) => {
  return prisma.pago.findUnique({
    where: { id_pago: id },
    include: pagoRelations,
  });
};

// Busca un alquiler por ID.
export const findAlquilerById = (id) => {
  return prisma.alquiler.findUnique({
    where: { id_alquiler: id },
  });
};

// Obtiene los pagos correspondientes a un alquiler.
export const findPagosByAlquiler = (id_alquiler) => {
  return prisma.pago.findMany({
    where: { id_alquiler },
    include: pagoRelations,
    orderBy: { id_pago: "desc" },
  });
};

// Ejecuta operaciones dentro de una transacción.
export const transaction = (callback) => {
  return prisma.$transaction(async (tx) => {
    const transactionRepository = {
      findAlquilerById: (id) =>
        tx.alquiler.findUnique({
          where: { id_alquiler: id },
        }),

      findPagoById: (id) =>
        tx.pago.findUnique({
          where: { id_pago: id },
        }),

      findAlquilerEstado: (id) =>
        tx.alquiler.findUnique({
          where: { id_alquiler: id },
          select: { estado_alquiler: true },
        }),

      findMetodoPagoById: (id) =>
        tx.metodo_pago.findUnique({
          where: { id_metodo_pago: id },
        }),

      aggregateDetallesPago: (id_pago) =>
        tx.detalle_pago.aggregate({
          where: { id_pago },
          _sum: { monto: true },
        }),

      createPago: (data) =>
        tx.pago.create({
          data,
          include: pagoRelations,
        }),

      createDetallePago: (data) =>
        tx.detalle_pago.create({
          data,
        }),

      updatePago: (id, data) =>
        tx.pago.update({
          where: { id_pago: id },
          data,
          include: pagoRelations,
        }),
    };

    return callback(transactionRepository);
  });
};

// Actualiza los datos administrativos de un pago.
export const updatePago = (id, data) => {
  return prisma.pago.update({
    where: { id_pago: id },
    data,
    include: pagoRelations,
  });
};

// Anula un pago.
export const anularPago = (id) => {
  return prisma.pago.update({
    where: { id_pago: id },
    data: {
      estado_pago: "ANULADO",
    },
  });
};
