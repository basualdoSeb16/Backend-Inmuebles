
import { prisma } from "../db.js";

// Datos relacionados que devolvemos junto con cada cliente.
const clienteRelations = {
  persona: {
    include: {
      domicilio: true,
    },
  },
};

export const clientesRepository = {
  // Obtener todos los clientes.
  findAll: () => {
    return prisma.cliente.findMany({
      include: clienteRelations,
      orderBy: {
        id_cliente: "asc",
      },
    });
  },

  // Buscar un cliente por ID.
  findById: (id) => {
    return prisma.cliente.findUnique({
      where: { id_cliente: id },
      include: clienteRelations,
    });
  },

  // Registrar una persona y su correspondiente cliente.
  create: (data) => {
    return prisma.cliente.create({
      data,
      include: clienteRelations,
    });
  },

  // Buscar un cliente junto con su persona actual.
  findByIdWithPersona: (id) => {
    return prisma.cliente.findUnique({
      where: { id_cliente: id },
      include: {
        persona: true,
      },
    });
  },

  // Actualizar los datos de la persona y del cliente
  // dentro de una misma transacción.
  updatePersonaAndCliente: (id, idPersona, datosPersona, datosCliente) => {
    return prisma.$transaction(async (tx) => {
      if (Object.keys(datosPersona).length > 0) {
        await tx.persona.update({
          where: {
            id_persona: idPersona,
          },
          data: {
            ...datosPersona,
            fecha_actualizacion: new Date(),
          },
        });
      }

      return tx.cliente.update({
        where: { id_cliente: id },
        data: datosCliente,
        include: clienteRelations,
      });
    });
  },

  // Buscar un cliente sin incluir relaciones.
  findByIdBasic: (id) => {
    return prisma.cliente.findUnique({
      where: { id_cliente: id },
    });
  },

  // Buscar si el cliente tiene un alquiler pendiente o vigente.
  findActiveAlquiler: (id) => {
    return prisma.alquiler.findFirst({
      where: {
        id_cliente: id,
        estado_alquiler: {
          in: ["PENDIENTE", "VIGENTE"],
        },
      },
    });
  },

  // Dar de baja al cliente sin eliminar sus registros.
  deactivate: (id) => {
    return prisma.cliente.update({
      where: { id_cliente: id },
      data: {
        estado_cliente: "INACTIVO",
        fecha_baja: new Date(),
      },
      include: clienteRelations,
    });
  },
};
