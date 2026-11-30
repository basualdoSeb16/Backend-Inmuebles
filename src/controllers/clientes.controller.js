
import {
  getClientesService,
  getClienteByIdService,
  createClienteService,
  updateClienteService,
  deleteClienteService,
} from "../services/clientes.service.js";

// GET: listar todos los clientes.
export const getClientes = async (req, res, next) => {
  try {
    const clientes = await getClientesService();

    res.status(200).json(clientes);
  } catch (error) {
    next(error);
  }
};

// GET: buscar un cliente por ID.
export const getClienteById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const cliente = await getClienteByIdService(id);

    res.status(200).json(cliente);
  } catch (error) {
    next(error);
  }
};

// POST: registrar un cliente.
export const createCliente = async (req, res, next) => {
  try {
    const cliente = await createClienteService(req.body);

    res.status(201).json({
      mensaje: "Cliente registrado correctamente",
      cliente,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH: modificar los datos del cliente.
export const updateCliente = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const cliente = await updateClienteService(id, req.body);

    res.status(200).json({
      mensaje: "Cliente actualizado correctamente",
      cliente,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE: dar de baja un cliente.
export const deleteCliente = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const cliente = await deleteClienteService(id);

    res.status(200).json({
      mensaje: "Cliente dado de baja correctamente",
      cliente,
    });
  } catch (error) {
    next(error);
  }
};

