
import { prisma } from "../db.js";

// Relaciones que queremos devolver.
const propietarioRelations = {
  persona: {
    include: {
      domicilio: true,
    },
  },
  inmueble: true,
};

export const propietariosRepository = {
  // Listar todos los propietarios.
  findAll: () => {
    return prisma.propietario.findMany({
      include: propietarioRelations,
      orderBy: {
        id_propietario: "asc",
      },
    });
  },

  // Buscar propietario por ID.
  findById: (id) => {
    return prisma.propietario.findUnique({
      where: { id_propietario: id },
      include: propietarioRelations,
    });
  },

  // Registrar una persona y su propietario.
  create: (data) => {
    return prisma.propietario.create({
      data,
      include: propietarioRelations,
    });
  },

  // Buscar propietario sin relaciones.
  findByIdBasic: (id) => {
    return prisma.propietario.findUnique({
      where: { id_propietario: id },
    });
  },

  // Actualizar persona y propietario mediante una transacción.
  updatePersonaAndPropietario: (
    id,
    idPersona,
    datosPersona,
    datosPropietario
  ) => {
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

      return tx.propietario.update({
        where: { id_propietario: id },
        data: datosPropietario,
        include: propietarioRelations,
      });
    });
  },

  // Buscar inmuebles activos pertenecientes al propietario.
  findActiveInmueble: (id) => {
    return prisma.inmueble.findFirst({
      where: {
        id_propietario: id,
        estado_inmueble: {
          in: ["DISPONIBLE", "ALQUILADO", "RESERVADO"],
        },
      },
    });
  },

  // Dar de baja al propietario.
  deactivate: (id) => {
    return prisma.propietario.update({
      where: { id_propietario: id },
      data: {
        estado_propietario: "INACTIVO",
        fecha_baja: new Date(),
      },
      include: propietarioRelations,
    });
  },
};
