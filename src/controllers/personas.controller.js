
import {
  createPersonaService,
  getPersonasDisponiblesUsuarioService,
} from "../services/personas.service.js";

export const createPersona = async (req, res, next) => {
  try {
    const persona = await createPersonaService(req.body);

    res.status(201).json({
      mensaje: "Persona registrada correctamente",
      persona,
    });
  } catch (error) {
    next(error);
  }
};

export const getPersonasDisponiblesUsuario = async (req, res, next) => {
  try {
    const personas = await getPersonasDisponiblesUsuarioService();

    res.status(200).json(personas);
  } catch (error) {
    next(error);
  }
};
