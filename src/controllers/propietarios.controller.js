
import { prisma } from "../db.js";
import AppError from "../utils/AppError.js";

// Relaciones que queremos devolver.
const propietarioRelations = {
  persona: {
    include: {
      domicilio: true,
    },
  },
  inmueble: true,
};

// Preparar los datos personales.
const prepararDatosPersona = (body) => {
  const campos = [
    "tipo_persona",
    "tipo_documento",
    "nro_documento",
    "nombres",
    "apellidos",
    "razon_social",
    "telefono",
    "email",
  ];

  const data = {};

  for (const campo of campos) {
    if (Object.hasOwn(body, campo)) {
      data[campo] = body[campo];
    }
  }

  if (Object.hasOwn(body, "fecha_nacimiento")) {
    data.fecha_nacimiento = body.fecha_nacimiento
      ? new Date(body.fecha_nacimiento)
      : null;
  }

  return data;
};

// GET: listar todos los propietarios.
export const getPropietarios = async (req, res, next) => {
  try {
    const propietarios = await prisma.propietario.findMany({
      include: propietarioRelations,
      orderBy: {
        id_propietario: "asc",
      },
    });

    res.status(200).json(propietarios);
  } catch (error) {
    next(error);
  }
};

// GET: buscar propietario por ID.
export const getPropietarioById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const propietario = await prisma.propietario.findUnique({
      where: { id_propietario: id },
      include: propietarioRelations,
    });

    if (!propietario) {
      throw new AppError("El propietario solicitado no existe", 404);
    }

    res.status(200).json(propietario);
  } catch (error) {
    next(error);
  }
};

// POST: registrar una persona y su propietario.
export const createPropietario = async (req, res, next) => {
  try {
    const datosPersona = prepararDatosPersona(req.body);
    const fechaAlta = new Date(req.body.fecha_alta);

    const propietario = await prisma.propietario.create({
      data: {
        fecha_alta: fechaAlta,
        observaciones: req.body.observaciones ?? null,
        estado_propietario: req.body.estado_propietario || "ACTIVO",
        persona: {
          create: {
            ...datosPersona,
            fecha_alta: fechaAlta,
            estado_persona: "ACTIVO",
          },
        },
      },
      include: propietarioRelations,
    });

    res.status(201).json({
      mensaje: "Propietario registrado correctamente",
      propietario,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return next(
        new AppError(
          "Ya existe una persona registrada con ese documento o correo electrónico",
          409
        )
      );
    }

    next(error);
  }
};

// PATCH: modificar datos personales o del propietario.
export const updatePropietario = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const datosPersona = prepararDatosPersona(req.body);

    const datosPropietario = {};

    if (Object.hasOwn(req.body, "observaciones")) {
      datosPropietario.observaciones = req.body.observaciones;
    }

    if (Object.hasOwn(req.body, "estado_propietario")) {
      datosPropietario.estado_propietario = req.body.estado_propietario;
      datosPropietario.fecha_baja =
        req.body.estado_propietario === "INACTIVO" ? new Date() : null;
    }

    if (
      Object.keys(datosPersona).length === 0 &&
      Object.keys(datosPropietario).length === 0
    ) {
      throw new AppError("No se enviaron datos para modificar", 400);
    }

    const propietarioActual = await prisma.propietario.findUnique({
      where: { id_propietario: id },
    });

    if (!propietarioActual) {
      throw new AppError("El propietario solicitado no existe", 404);
    }

    const propietario = await prisma.$transaction(async (tx) => {
      if (Object.keys(datosPersona).length > 0) {
        await tx.persona.update({
          where: {
            id_persona: propietarioActual.id_persona,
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

    res.status(200).json({
      mensaje: "Propietario actualizado correctamente",
      propietario,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("El propietario solicitado no existe", 404));
    }

    if (error.code === "P2002") {
      return next(
        new AppError(
          "El documento o correo electrónico ya está registrado",
          409
        )
      );
    }

    next(error);
  }
};

// DELETE: dar de baja al propietario sin eliminarlo físicamente.
export const deletePropietario = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const propietario = await prisma.propietario.findUnique({
      where: { id_propietario: id },
    });

    if (!propietario) {
      throw new AppError("El propietario solicitado no existe", 404);
    }

    // No permitir la baja si todavía tiene inmuebles activos.
    const inmuebleActivo = await prisma.inmueble.findFirst({
      where: {
        id_propietario: id,
        estado_inmueble: {
          in: ["DISPONIBLE", "ALQUILADO", "RESERVADO"],
        },
      },
    });

    if (inmuebleActivo) {
      throw new AppError(
        "No se puede dar de baja un propietario que todavía tiene inmuebles activos",
        400
      );
    }

    const propietarioActualizado = await prisma.propietario.update({
      where: { id_propietario: id },
      data: {
        estado_propietario: "INACTIVO",
        fecha_baja: new Date(),
      },
      include: propietarioRelations,
    });

    res.status(200).json({
      mensaje: "Propietario dado de baja correctamente",
      propietario: propietarioActualizado,
    });
  } catch (error) {
    next(error);
  }
};
