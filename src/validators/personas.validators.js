
import { body } from "express-validator";

export const createPersonaValidators = [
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
    .trim()
    .withMessage("Los nombres deben ser texto"),

  body("apellidos")
    .optional({ nullable: true })
    .isString()
    .trim()
    .withMessage("Los apellidos deben ser texto"),

  body("razon_social")
    .optional({ nullable: true })
    .isString()
    .trim()
    .withMessage("La razón social debe ser texto"),

  body("telefono")
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 30 })
    .withMessage("El teléfono no puede superar los 30 caracteres"),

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
    .optional()
    .isISO8601()
    .withMessage("La fecha de alta no es válida"),

  body().custom((_, { req }) => {
    const {
      tipo_persona,
      nombres,
      apellidos,
      razon_social,
    } = req.body;

    if (
      tipo_persona === "FISICA" &&
      (!nombres?.trim() || !apellidos?.trim())
    ) {
      throw new Error(
        "Las personas físicas deben tener nombres y apellidos"
      );
    }

    if (
      tipo_persona === "JURIDICA" &&
      !razon_social?.trim()
    ) {
      throw new Error(
        "Las personas jurídicas deben tener razón social"
      );
    }

    return true;
  }),
];
