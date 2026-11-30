import { clientesRepository } from "../repositories/clientes.repository.js";
import AppError from "../utils/AppError.js";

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

// Obtener todos los clientes.
export const getClientesService = async () => {
  return await clientesRepository.findAll();
};

// Buscar un cliente por ID.
export const getClienteByIdService = async (id) => {
  const cliente = await clientesRepository.findById(id);

  if (!cliente) {
    throw new AppError("El cliente solicitado no existe", 404);
  }

  return cliente;
};

// Registrar una persona y su correspondiente cliente.
export const createClienteService = async (body) => {
  const datosPersona = prepararDatosPersona(body);
  const fechaAlta = new Date(body.fecha_alta);

  const data = {
    fecha_alta: fechaAlta,
    estado_cliente: body.estado_cliente || "ACTIVO",
    persona: {
      create: {
        ...datosPersona,
        fecha_alta: fechaAlta,
        estado_persona: "ACTIVO",
      },
    },
  };

  try {
    const cliente = await clientesRepository.create(data);

    return cliente;
  } catch (error) {
    if (error.code === "P2002") {
      throw new AppError(
        "Ya existe una persona registrada con ese documento o correo electrónico",
        409
      );
    }

    throw error;
  }
};

// Modificar los datos del cliente o de su persona.
export const updateClienteService = async (id, body) => {
  const datosPersona = prepararDatosPersona(body);

  const datosCliente = {};

  if (Object.hasOwn(body, "estado_cliente")) {
    datosCliente.estado_cliente = body.estado_cliente;
    datosCliente.fecha_baja =
      body.estado_cliente === "INACTIVO" ? new Date() : null;
  }

  if (
    Object.keys(datosPersona).length === 0 &&
    Object.keys(datosCliente).length === 0
  ) {
    throw new AppError("No se enviaron datos para modificar", 400);
  }

  const clienteActual = await clientesRepository.findByIdWithPersona(id);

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

  // Validamos el resultado completo.
  validarDatosPersona(datosPersonaFinales);

  try {
    return await clientesRepository.updatePersonaAndCliente(
      id,
      clienteActual.id_persona,
      datosPersona,
      datosCliente
    );
  } catch (error) {
    if (error.code === "P2025") {
      throw new AppError("El cliente solicitado no existe", 404);
    }

    if (error.code === "P2002") {
      throw new AppError(
        "El documento o correo electrónico ya está registrado",
        409
      );
    }

    throw error;
  }
};

// Dar de baja un cliente sin borrar sus registros.
export const deleteClienteService = async (id) => {
  const cliente = await clientesRepository.findByIdBasic(id);

  if (!cliente) {
    throw new AppError("El cliente solicitado no existe", 404);
  }

  // No se permite dar de baja un cliente con alquiler pendiente o vigente.
  const alquilerActivo = await clientesRepository.findActiveAlquiler(id);

  if (alquilerActivo) {
    throw new AppError(
      "No se puede dar de baja un cliente con un alquiler pendiente o vigente",
      400
    );
  }

  return await clientesRepository.deactivate(id);
};