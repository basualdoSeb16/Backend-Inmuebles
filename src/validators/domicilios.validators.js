
import { body, param } from "express-validator";

// Valida el ID del domicilio recibido por URL.
export const validateDomicilioId = [
  param("id")
    .isInt({ gt: 0 })
    .withMessage("El ID del domicilio debe ser un entero positivo")
    .toInt(),
];

// Valida los datos para crear un domicilio.
export const createDomicilioValidators = [
  body("id_persona")
    .isInt({ gt: 0 })
    .withMessage("Debés indicar una persona válida")
    .toInt(),

  body("tipo_domicilio")
    .optional()
    .isIn(["PARTICULAR", "LEGAL", "COMERCIAL", "OTRO"])
    .withMessage("El tipo de domicilio no es válido"),

  body("calle")
    .trim()
    .notEmpty()
    .withMessage("La calle es obligatoria")
    .isLength({ max: 100 })
    .withMessage("La calle no puede superar los 100 caracteres"),

  body("numero")
    .optional({ values: "null" })
    .isLength({ max: 10 })
    .withMessage("El número no puede superar los 10 caracteres"),

  body("piso")
    .optional({ values: "null" })
    .isLength({ max: 10 })
    .withMessage("El piso no puede superar los 10 caracteres"),

  body("departamento")
    .optional({ values: "null" })
    .isLength({ max: 10 })
    .withMessage("El departamento no puede superar los 10 caracteres"),

  body("localidad")
    .trim()
    .notEmpty()
    .withMessage("La localidad es obligatoria")
    .isLength({ max: 100 })
    .withMessage("La localidad no puede superar los 100 caracteres"),

  body("provincia")
    .trim()
    .notEmpty()
    .withMessage("La provincia es obligatoria")
    .isLength({ max: 100 })
    .withMessage("La provincia no puede superar los 100 caracteres"),

  body("codigo_postal")
    .optional({ values: "null" })
    .isLength({ max: 15 })
    .withMessage("El código postal no puede superar los 15 caracteres"),

  body("referencia")
    .optional({ values: "null" })
    .isLength({ max: 255 })
    .withMessage("La referencia no puede superar los 255 caracteres"),
];

// Valida los datos para modificar un domicilio.
export const updateDomicilioValidators = [
  body("id_persona")
    .optional()
    .isInt({ gt: 0 })
    .withMessage("La persona debe ser válida")
    .toInt(),

  body("tipo_domicilio")
    .optional()
    .isIn(["PARTICULAR", "LEGAL", "COMERCIAL", "OTRO"])
    .withMessage("El tipo de domicilio no es válido"),

  body("calle")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("La calle no puede estar vacía")
    .isLength({ max: 100 })
    .withMessage("La calle no puede superar los 100 caracteres"),

  body("numero")
    .optional({ values: "null" })
    .isLength({ max: 10 }),

  body("piso")
    .optional({ values: "null" })
    .isLength({ max: 10 }),

  body("departamento")
    .optional({ values: "null" })
    .isLength({ max: 10 }),

  body("localidad")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("La localidad no puede estar vacía")
    .isLength({ max: 100 }),

  body("provincia")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("La provincia no puede estar vacía")
    .isLength({ max: 100 }),

  body("codigo_postal")
    .optional({ values: "null" })
    .isLength({ max: 15 }),

  body("referencia")
    .optional({ values: "null" })
    .isLength({ max: 255 }),

  body().custom((value) => {
    const camposPermitidos = [
      "id_persona",
      "tipo_domicilio",
      "calle",
      "numero",
      "piso",
      "departamento",
      "localidad",
      "provincia",
      "codigo_postal",
      "referencia",
    ];

    const tieneCampo = camposPermitidos.some((campo) =>
      Object.prototype.hasOwnProperty.call(value, campo)
    );

    if (!tieneCampo) {
      throw new Error("Debés enviar al menos un campo para modificar");
    }

    const camposNoPermitidos = Object.keys(value).filter(
      (campo) => !camposPermitidos.includes(campo)
    );

    if (camposNoPermitidos.length > 0) {
      throw new Error("Se enviaron campos no permitidos");
    }

    return true;
  }),
];
