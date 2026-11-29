
import { body, param } from "express-validator";

// Validar ID del propietario.
export const validatePropietarioId = [
  param("id")
    .isInt({ gt: 0 })
    .withMessage("El ID del propietario debe ser un entero positivo")
    .toInt(),
];

// Validaciones para registrar un propietario.
export const createPropietarioValidators = [
  body("tipo_persona")
    .isIn(["FISICA", "JURIDICA"])
    .withMessage("El tipo de persona debe ser FISICA o JURIDICA"),

  body("tipo_documento")
    .isIn(["DNI", "CUIT", "CUIL", "PASAPORTE", "OTRO"])
    .withMessage("El tipo de documento no es válido"),

  body("nro_documento")
    .trim()
    .notEmpty()
    .withMessage("El número de documento es obligatorio")
    .isLength({ max: 20 })
    .withMessage("El documento no puede superar los 20 caracteres"),

  body("nombres")
    .optional({ nullable: true })
    .isString()
    .withMessage("Los nombres deben ser texto")
    .trim(),

  body("apellidos")
    .optional({ nullable: true })
    .isString()
    .withMessage("Los apellidos deben ser texto")
    .trim(),

  body("razon_social")
    .optional({ nullable: true })
    .isString()
    .withMessage("La razón social debe ser texto")
    .trim(),

  body("telefono")
    .optional({ nullable: true })
    .isString()
    .withMessage("El teléfono debe ser texto")
    .isLength({ max: 30 }),

  body("email")
    .optional({ nullable: true })
    .isEmail()
    .withMessage("El correo electrónico no es válido")
    .isLength({ max: 150 }),

  body("fecha_nacimiento")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("La fecha de nacimiento no es válida"),

  body("fecha_alta")
    .isISO8601()
    .withMessage("La fecha de alta debe tener un formato válido"),

  body("observaciones")
    .optional({ nullable: true })
    .isString()
    .withMessage("Las observaciones deben ser texto")
    .isLength({ max: 500 }),

  body("estado_propietario")
    .optional()
    .isIn(["ACTIVO", "INACTIVO"])
    .withMessage("El estado del propietario no es válido"),

  body().custom((_, { req }) => {
    const {
      tipo_persona,
      nombres,
      apellidos,
      razon_social,
    } = req.body;

    if (tipo_persona === "FISICA" && (!nombres?.trim() || !apellidos?.trim())) {
      throw new Error("Las personas físicas deben tener nombres y apellidos");
    }

    if (tipo_persona === "JURIDICA" && !razon_social?.trim()) {
      throw new Error("Las personas jurídicas deben tener razón social");
    }

    return true;
  }),
];

// Validaciones para modificar un propietario.
export const updatePropietarioValidators = [
  validatePropietarioId,

  body("tipo_persona")
    .optional()
    .isIn(["FISICA", "JURIDICA"])
    .withMessage("El tipo de persona no es válido"),

  body("tipo_documento")
    .optional()
    .isIn(["DNI", "CUIT", "CUIL", "PASAPORTE", "OTRO"])
    .withMessage("El tipo de documento no es válido"),

  body("nro_documento")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El documento no puede estar vacío")
    .isLength({ max: 20 }),

  body("nombres")
    .optional({ nullable: true })
    .isString()
    .withMessage("Los nombres deben ser texto")
    .trim(),

  body("apellidos")
    .optional({ nullable: true })
    .isString()
    .withMessage("Los apellidos deben ser texto")
    .trim(),

  body("razon_social")
    .optional({ nullable: true })
    .isString()
    .withMessage("La razón social debe ser texto")
    .trim(),

  body("telefono")
    .optional({ nullable: true })
    .isString()
    .withMessage("El teléfono debe ser texto")
    .isLength({ max: 30 }),

  body("email")
    .optional({ nullable: true })
    .isEmail()
    .withMessage("El correo electrónico no es válido")
    .isLength({ max: 150 }),

  body("fecha_nacimiento")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("La fecha de nacimiento no es válida"),

  body("observaciones")
    .optional({ nullable: true })
    .isString()
    .withMessage("Las observaciones deben ser texto")
    .isLength({ max: 500 }),

  body("estado_propietario")
    .optional()
    .isIn(["ACTIVO", "INACTIVO"])
    .withMessage("El estado del propietario no es válido"),

  body().custom((_, { req }) => {
    const {
      tipo_persona,
      nombres,
      apellidos,
      razon_social,
    } = req.body;

    if (tipo_persona === "FISICA" && (!nombres?.trim() || !apellidos?.trim())) {
      throw new Error("Las personas físicas deben tener nombres y apellidos");
    }

    if (tipo_persona === "JURIDICA" && !razon_social?.trim()) {
      throw new Error("Las personas jurídicas deben tener razón social");
    }

    return true;
  }),
];
