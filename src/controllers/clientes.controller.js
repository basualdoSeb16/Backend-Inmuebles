
import { prisma } from "../db.js";
import AppError from "../utils/AppError.js";

// Datos relacionados que devolvemos junto con cada cliente.
const clienteRelations = {
  persona: {
    include: {
      domicilio: true,
    },
  },
};

// Campos de PERSONA que permitimos registrar o modificar.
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

// Comprueba que los datos de PERSONA sean coherentes con su tipo.
const validarDatosPersona = (persona) => {
  if (
    persona.tipo_persona === "FISICA" &&
    (!persona.nombres?.trim() || !persona.apellidos?.trim())
  ) {
    throw new AppError(
      "Las personas físicas deben tener nombres y apellidos",
      400
    );
  }

  if (
    persona.tipo_persona === "JURIDICA" &&
    !persona.razon_social?.trim()
  ) {
    throw new AppError(
      "Las personas jurídicas deben tener razón social",
      400
    );
  }
};

// GET: listar todos los clientes.
export const getClientes = async (req, res, next) => {
  try {
    const clientes = await prisma.cliente.findMany({
      include: clienteRelations,
      orderBy: {
        id_cliente: "asc",
      },
    });

    res.status(200).json(clientes);
  } catch (error) {
    next(error);
  }
};

// GET: buscar un cliente por ID.
export const getClienteById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const cliente = await prisma.cliente.findUnique({
      where: { id_cliente: id },
      include: clienteRelations,
    });

    if (!cliente) {
      throw new AppError("El cliente solicitado no existe", 404);
    }

    res.status(200).json(cliente);
  } catch (error) {
    next(error);
  }
};

// POST: registrar una persona y su correspondiente cliente.
export const createCliente = async (req, res, next) => {
  try {
    const datosPersona = prepararDatosPersona(req.body);
    const fechaAlta = new Date(req.body.fecha_alta);

    const cliente = await prisma.cliente.create({
      data: {
        fecha_alta: fechaAlta,
        estado_cliente: req.body.estado_cliente || "ACTIVO",
        persona: {
          create: {
            ...datosPersona,
            fecha_alta: fechaAlta,
            estado_persona: "ACTIVO",
          },
        },
      },
      include: clienteRelations,
    });

    res.status(201).json({
      mensaje: "Cliente registrado correctamente",
      cliente,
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

// PATCH: modificar los datos del cliente o de su persona.
export const updateCliente = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const datosPersona = prepararDatosPersona(req.body);

    const datosCliente = {};

    if (Object.hasOwn(req.body, "estado_cliente")) {
      datosCliente.estado_cliente = req.body.estado_cliente;
      datosCliente.fecha_baja =
        req.body.estado_cliente === "INACTIVO" ? new Date() : null;
    }

    if (
      Object.keys(datosPersona).length === 0 &&
      Object.keys(datosCliente).length === 0
    ) {
      throw new AppError("No se enviaron datos para modificar", 400);
    }

    // Buscamos el cliente junto con su persona actual.
    const clienteActual = await prisma.cliente.findUnique({
      where: { id_cliente: id },
      include: {
        persona: true,
      },
    });

    if (!clienteActual) {
      throw new AppError("El cliente solicitado no existe", 404);
    }

    if (!clienteActual.persona) {
      throw new AppError("El cliente no tiene una persona asociada", 400);
    }

    // Combinamos los datos actuales con los nuevos datos recibidos.
    const datosPersonaFinales = {
      ...clienteActual.persona,
      ...datosPersona,
    };

    // Validamos el resultado completo, no solamente los campos enviados.
    validarDatosPersona(datosPersonaFinales);

    const cliente = await prisma.$transaction(async (tx) => {
      if (Object.keys(datosPersona).length > 0) {
        await tx.persona.update({
          where: {
            id_persona: clienteActual.id_persona,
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

    res.status(200).json({
      mensaje: "Cliente actualizado correctamente",
      cliente,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("El cliente solicitado no existe", 404));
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

// DELETE: dar de baja un cliente sin borrar sus registros.
export const deleteCliente = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const cliente = await prisma.cliente.findUnique({
      where: { id_cliente: id },
    });

    if (!cliente) {
      throw new AppError("El cliente solicitado no existe", 404);
    }

    // No se permite dar de baja un cliente con alquiler pendiente o vigente.
    const alquilerActivo = await prisma.alquiler.findFirst({
      where: {
        id_cliente: id,
        estado_alquiler: {
          in: ["PENDIENTE", "VIGENTE"],
        },
      },
    });

    if (alquilerActivo) {
      throw new AppError(
        "No se puede dar de baja un cliente con un alquiler pendiente o vigente",
        400
      );
    }

    const clienteActualizado = await prisma.cliente.update({
      where: { id_cliente: id },
      data: {
        estado_cliente: "INACTIVO",
        fecha_baja: new Date(),
      },
      include: clienteRelations,
    });

    res.status(200).json({
      mensaje: "Cliente dado de baja correctamente",
      cliente: clienteActualizado,
    });
  } catch (error) {
    next(error);
  }
};
