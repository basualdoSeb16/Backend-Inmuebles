
import { prisma } from "../db.js";

const alquilerRelations = {
  cliente: {
    include: {
      persona: true,
    },
  },
  inmueble: {
    include: {
      domicilio: true,
      propietario: {
        include: {
          persona: true,
        },
      },
    },
  },
  usuario: {
    include: {
      persona: true,
    },
  },
};

const estadosActivos = ["PENDIENTE", "VIGENTE"];

export const alquileresRepository = {
  // Listar todos los alquileres.
  findAll: () => {
    return prisma.alquiler.findMany({
      include: alquilerRelations,
      orderBy: {
        id_alquiler: "desc",
      },
    });
  },

  // Buscar un alquiler por ID.
  findById: (id) => {
    return prisma.alquiler.findUnique({
      where: { id_alquiler: id },
      include: alquilerRelations,
    });
  },

  // Ejecutar operaciones dentro de una transacción.
  transaction: (callback) => {
    return prisma.$transaction(async (tx) => {
      // Operaciones disponibles dentro de la transacción.
      const transactionRepository = {
        findUser: (id) => {
          return tx.usuario.findUnique({
            where: { id_usuario: id },
          });
        },

        findCliente: (id) => {
          return tx.cliente.findUnique({
            where: { id_cliente: id },
          });
        },

        findInmueble: (id) => {
          return tx.inmueble.findUnique({
            where: { id_inmueble: id },
          });
        },

        findAlquiler: (id) => {
          return tx.alquiler.findUnique({
            where: { id_alquiler: id },
          });
        },

        findActiveAlquiler: (idInmueble, idAlquiler = null) => {
          return tx.alquiler.findFirst({
            where: {
              id_inmueble: idInmueble,
              estado_alquiler: {
                in: estadosActivos,
              },
              ...(idAlquiler !== null && {
                id_alquiler: { not: idAlquiler },
              }),
            },
          });
        },

        createAlquiler: (data) => {
          return tx.alquiler.create({ data });
        },

        updateAlquiler: (id, data) => {
          return tx.alquiler.update({
            where: { id_alquiler: id },
            data,
          });
        },

        findAlquilerWithRelations: (id) => {
          return tx.alquiler.findUnique({
            where: { id_alquiler: id },
            include: alquilerRelations,
          });
        },

        // Sincronizar el estado del inmueble según sus alquileres activos.
        syncEstadoInmueble: async (idInmueble) => {
          const inmueble = await tx.inmueble.findUnique({
            where: { id_inmueble: idInmueble },
          });

          if (!inmueble || inmueble.estado_inmueble === "INACTIVO") {
            return;
          }

          const alquilerActivo = await tx.alquiler.findFirst({
            where: {
              id_inmueble: idInmueble,
              estado_alquiler: {
                in: estadosActivos,
              },
            },
            orderBy: {
              id_alquiler: "desc",
            },
          });

          let nuevoEstado = "DISPONIBLE";

          if (alquilerActivo) {
            nuevoEstado =
              alquilerActivo.estado_alquiler === "VIGENTE"
                ? "ALQUILADO"
                : "RESERVADO";
          }

          await tx.inmueble.update({
            where: { id_inmueble: idInmueble },
            data: {
              estado_inmueble: nuevoEstado,
            },
          });
        },
      };

      return callback(transactionRepository);
    });
  },
};
