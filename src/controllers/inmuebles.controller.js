
import { prisma } from "../db.js";
import AppError from "../utils/AppError.js";

// Datos relacionados que queremos devolver junto con el inmueble.
const inmuebleRelations = {
  domicilio: true,
  propietario: {
    include: {
      persona: true,
    },
  },
};

// Comprueba que el domicilio y el propietario existan y estén activos.
const validarRelaciones = async (id_domicilio, id_propietario) => {
  const domicilio = await prisma.domicilio.findUnique({
    where: { id_domicilio },
  });

  if (!domicilio) {
    throw new AppError("El domicilio indicado no existe", 404);
  }

  if (
    domicilio.estado_domicilio !== "ACTIVO" ||
    domicilio.fecha_baja !== null
  ) {
    throw new AppError(
      "No se puede asignar un domicilio inactivo",
      400
    );
  }

  const propietario = await prisma.propietario.findUnique({
    where: { id_propietario },
  });

  if (!propietario) {
    throw new AppError("El propietario indicado no existe", 404);
  }

  if (
    propietario.estado_propietario !== "ACTIVO" ||
    propietario.fecha_baja !== null
  ) {
    throw new AppError(
      "No se puede asignar un propietario inactivo",
      400
    );
  }
};

// Construye los datos permitidos para evitar guardar campos no autorizados.
const prepararDatosInmueble = (body) => {
  const campos = [
    "id_domicilio",
    "id_propietario",
    "tipo_inmueble",
    "descripcion",
    "superficie",
    "cantidad_ambientes",
    "cantidad_dormitorios",
    "cantidad_banios",
    "precio",
    "moneda",
  ];

  const data = {};

  for (const campo of campos) {
    if (Object.hasOwn(body, campo)) {
      data[campo] = body[campo];
    }
  }

  if (Object.hasOwn(body, "fecha_ingreso")) {
    data.fecha_ingreso = new Date(body.fecha_ingreso);
  }

  return data;
};

// GET: listar todos los inmuebles.
export const getInmuebles = async (req, res, next) => {
  try {
    const inmuebles = await prisma.inmueble.findMany({
      include: inmuebleRelations,
      orderBy: {
        id_inmueble: "asc",
      },
    });

    res.status(200).json(inmuebles);
  } catch (error) {
    next(error);
  }
};

// GET: buscar un inmueble por su ID.
export const getInmuebleById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const inmueble = await prisma.inmueble.findUnique({
      where: { id_inmueble: id },
      include: inmuebleRelations,
    });

    if (!inmueble) {
      throw new AppError("El inmueble solicitado no existe", 404);
    }

    res.status(200).json(inmueble);
  } catch (error) {
    next(error);
  }
};

// POST: registrar un inmueble.
export const createInmueble = async (req, res, next) => {
  try {
    // El estado y la fecha de baja son administrados por el sistema.
    if (
      Object.hasOwn(req.body, "estado_inmueble") ||
      Object.hasOwn(req.body, "fecha_baja")
    ) {
      throw new AppError(
        "El estado y la fecha de baja del inmueble son administrados por el sistema",
        400
      );
    }

    const data = prepararDatosInmueble(req.body);

    await validarRelaciones(
      data.id_domicilio,
      data.id_propietario
    );

    const inmueble = await prisma.inmueble.create({
      data: {
        ...data,
        estado_inmueble: "DISPONIBLE",
        fecha_baja: null,
      },
      include: inmuebleRelations,
    });

    res.status(201).json({
      mensaje: "Inmueble registrado correctamente",
      inmueble,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH: modificar un inmueble.
export const updateInmueble = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    // El estado y la fecha de baja no pueden modificarse directamente.
    if (
      Object.hasOwn(req.body, "estado_inmueble") ||
      Object.hasOwn(req.body, "fecha_baja")
    ) {
      throw new AppError(
        "El estado y la fecha de baja del inmueble son administrados por el sistema",
        400
      );
    }

    const data = prepararDatosInmueble(req.body);

    if (Object.keys(data).length === 0) {
      throw new AppError("No se enviaron datos para modificar", 400);
    }

    const actual = await prisma.inmueble.findUnique({
      where: { id_inmueble: id },
    });

    if (!actual) {
      throw new AppError("El inmueble solicitado no existe", 404);
    }

    if (
      actual.estado_inmueble === "INACTIVO" ||
      actual.fecha_baja !== null
    ) {
      throw new AppError(
        "No se puede modificar un inmueble que está inactivo",
        400
      );
    }

    // Si cambia el domicilio o el propietario, verificamos que estén activos.
    if (
      Object.hasOwn(data, "id_domicilio") ||
      Object.hasOwn(data, "id_propietario")
    ) {
      await validarRelaciones(
        data.id_domicilio ?? actual.id_domicilio,
        data.id_propietario ?? actual.id_propietario
      );
    }

    const inmueble = await prisma.inmueble.update({
      where: { id_inmueble: id },
      data,
      include: inmuebleRelations,
    });

    res.status(200).json({
      mensaje: "Inmueble actualizado correctamente",
      inmueble,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("El inmueble solicitado no existe", 404));
    }

    next(error);
  }
};

// DELETE: dar de baja un inmueble sin borrar su registro.
export const deleteInmueble = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const inmueble = await prisma.inmueble.findUnique({
      where: { id_inmueble: id },
    });

    if (!inmueble) {
      throw new AppError("El inmueble solicitado no existe", 404);
    }

    if (
      inmueble.estado_inmueble === "INACTIVO" ||
      inmueble.fecha_baja !== null
    ) {
      throw new AppError("El inmueble ya está dado de baja", 400);
    }

    // No se permite dar de baja un inmueble con alquiler pendiente o vigente.
    const alquilerActivo = await prisma.alquiler.findFirst({
      where: {
        id_inmueble: id,
        estado_alquiler: {
          in: ["PENDIENTE", "VIGENTE"],
        },
      },
    });

    if (alquilerActivo) {
      throw new AppError(
        "No se puede dar de baja un inmueble con un alquiler pendiente o vigente",
        400
      );
    }

    const inmuebleActualizado = await prisma.inmueble.update({
      where: { id_inmueble: id },
      data: {
        estado_inmueble: "INACTIVO",
        fecha_baja: new Date(),
      },
    });

    res.status(200).json({
      mensaje: "Inmueble dado de baja correctamente",
      inmueble: inmuebleActualizado,
    });
  } catch (error) {
    next(error);
  }
};
