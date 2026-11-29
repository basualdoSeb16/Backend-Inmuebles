
import { prisma } from "../db.js";
import AppError from "../utils/AppError.js";

// GET /domicilios
// Obtiene todos los domicilios activos.
export const getDomicilios = async (req, res, next) => {
  try {
    const domicilios = await prisma.domicilio.findMany({
      where: {
        estado_domicilio: "ACTIVO",
        fecha_baja: null,
      },
      include: {
        persona: true,
      },
      orderBy: {
        id_domicilio: "asc",
      },
    });

    res.status(200).json(domicilios);
  } catch (error) {
    next(error);
  }
};

// GET /domicilios/:id
// Obtiene un domicilio por su ID.
export const getDomicilioById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const domicilio = await prisma.domicilio.findFirst({
      where: {
        id_domicilio: id,
        estado_domicilio: "ACTIVO",
        fecha_baja: null,
      },
      include: {
        persona: true,
      },
    });

    if (!domicilio) {
      return next(new AppError("Domicilio no encontrado", 404));
    }

    res.status(200).json(domicilio);
  } catch (error) {
    next(error);
  }
};

// POST /domicilios
// Registra un domicilio para una persona.
export const createDomicilio = async (req, res, next) => {
  try {
    const {
      id_persona,
      tipo_domicilio,
      calle,
      numero,
      piso,
      departamento,
      localidad,
      provincia,
      codigo_postal,
      referencia,
    } = req.body;

    const persona = await prisma.persona.findFirst({
      where: {
        id_persona: Number(id_persona),
        estado_persona: "ACTIVO",
        fecha_baja: null,
      },
    });

    if (!persona) {
      return next(new AppError("La persona no existe o está inactiva", 404));
    }

    const domicilio = await prisma.domicilio.create({
      data: {
        id_persona: Number(id_persona),
        tipo_domicilio: tipo_domicilio || "PARTICULAR",
        calle: calle.trim(),
        numero: numero || null,
        piso: piso || null,
        departamento: departamento || null,
        localidad: localidad.trim(),
        provincia: provincia.trim(),
        codigo_postal: codigo_postal || null,
        referencia: referencia || null,
        fecha_alta: new Date(),
        fecha_baja: null,
        estado_domicilio: "ACTIVO",
      },
      include: {
        persona: true,
      },
    });

    res.status(201).json({
      mensaje: "Domicilio registrado correctamente",
      domicilio,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /domicilios/:id
// Modifica los datos de un domicilio.
export const updateDomicilio = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const domicilioExistente = await prisma.domicilio.findFirst({
      where: {
        id_domicilio: id,
        estado_domicilio: "ACTIVO",
        fecha_baja: null,
      },
    });

    if (!domicilioExistente) {
      return next(new AppError("Domicilio no encontrado o inactivo", 404));
    }

    const {
      id_persona,
      tipo_domicilio,
      calle,
      numero,
      piso,
      departamento,
      localidad,
      provincia,
      codigo_postal,
      referencia,
    } = req.body;

    // Si se cambia la persona, verifica que exista y esté activa.
    if (id_persona !== undefined) {
      const persona = await prisma.persona.findFirst({
        where: {
          id_persona: Number(id_persona),
          estado_persona: "ACTIVO",
          fecha_baja: null,
        },
      });

      if (!persona) {
        return next(
          new AppError("La persona no existe o está inactiva", 404)
        );
      }

      // No permite cambiar la persona si el domicilio pertenece a un inmueble.
      const inmueblesAsociados = await prisma.inmueble.count({
        where: {
          id_domicilio: id,
        },
      });

      if (inmueblesAsociados > 0) {
        return next(
          new AppError(
            "No se puede cambiar la persona de un domicilio asociado a un inmueble",
            409
          )
        );
      }
    }

    const datosActualizados = {
      ...(id_persona !== undefined && {
        id_persona: Number(id_persona),
      }),
      ...(tipo_domicilio !== undefined && { tipo_domicilio }),
      ...(calle !== undefined && { calle: calle.trim() }),
      ...(numero !== undefined && { numero }),
      ...(piso !== undefined && { piso }),
      ...(departamento !== undefined && { departamento }),
      ...(localidad !== undefined && { localidad: localidad.trim() }),
      ...(provincia !== undefined && { provincia: provincia.trim() }),
      ...(codigo_postal !== undefined && { codigo_postal }),
      ...(referencia !== undefined && { referencia }),
    };

    const domicilioActualizado = await prisma.domicilio.update({
      where: {
        id_domicilio: id,
      },
      data: datosActualizados,
      include: {
        persona: true,
      },
    });

    res.status(200).json({
      mensaje: "Domicilio actualizado correctamente",
      domicilio: domicilioActualizado,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /domicilios/:id
// Realiza una baja lógica del domicilio.
export const deleteDomicilio = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const domicilio = await prisma.domicilio.findFirst({
      where: {
        id_domicilio: id,
        estado_domicilio: "ACTIVO",
        fecha_baja: null,
      },
    });

    if (!domicilio) {
      return next(new AppError("Domicilio no encontrado o inactivo", 404));
    }

    // Verifica que ningún inmueble esté utilizando este domicilio.
    const inmueblesAsociados = await prisma.inmueble.count({
      where: {
        id_domicilio: id,
      },
    });

    if (inmueblesAsociados > 0) {
      return next(
        new AppError(
          "No se puede dar de baja un domicilio asociado a un inmueble",
          409
        )
      );
    }

    await prisma.domicilio.update({
      where: {
        id_domicilio: id,
      },
      data: {
        estado_domicilio: "INACTIVO",
        fecha_baja: new Date(),
      },
    });

    res.status(200).json({
      mensaje: "Domicilio dado de baja correctamente",
    });
  } catch (error) {
    next(error);
  }
};
