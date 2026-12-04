
import { prisma } from "../db.js";

export const personasRepository = {
  // Registrar una persona sin crear cliente ni propietario.
  create: (data) => {
    return prisma.persona.create({
      data,
    });
  },

  // Buscar una persona por documento.
  findByDocument: (nro_documento) => {
    return prisma.persona.findUnique({
      where: { nro_documento },
    });
  },

  // Listar personas disponibles para crear usuarios.
  findAvailableForUser: () => {
    return prisma.persona.findMany({
      where: {
        estado_persona: "ACTIVO",
        fecha_baja: null,
        usuario: { is: null },
      },
      select: {
        id_persona: true,
        tipo_persona: true,
        tipo_documento: true,
        nro_documento: true,
        nombres: true,
        apellidos: true,
        razon_social: true,
        email: true,
      },
      orderBy: [
        { apellidos: "asc" },
        { nombres: "asc" },
        { razon_social: "asc" },
      ],
    });
  },
};
