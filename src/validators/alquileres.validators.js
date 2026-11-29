
import { body, param } from "express-validator";

const estadosAlquiler = [
  "PENDIENTE",
  "VIGENTE",
  "FINALIZADO",
  "CANCELADO",
];

const estadosInicialesAlquiler = [
  "PENDIENTE",
  "VIGENTE",
];

const monedas = ["ARS", "USD"];

const frecuenciasPago = [
  "MENSUAL",
  "QUINCENAL",
  "SEMANAL",
  "DIARIA",
];

// Valida que el ID sea un entero positivo.
export const validateAlquilerId = [
  param("id")
    .isInt({ gt: 0 })
    .withMessage("El ID del alquiler debe ser un número entero positivo")
    .toInt(),
];

// Validaciones para registrar un alquiler.
export const createAlquilerValidators = [
  body("id_inmueble")
    .notEmpty()
    .withMessage("El inmueble es obligatorio")
    .bail()
    .isInt({ gt: 0 })
    .withMessage("El ID del inmueble debe ser un entero positivo")
    .toInt(),

  body("id_cliente")
    .notEmpty()
    .withMessage("El cliente es obligatorio")
    .bail()
    .isInt({ gt: 0 })
    .withMessage("El ID del cliente debe ser un entero positivo")
    .toInt(),

  body("fecha_inicio")
    .notEmpty()
    .withMessage("La fecha de inicio es obligatoria")
    .bail()
    .isISO8601()
    .withMessage("La fecha de inicio debe tener un formato válido"),

  body("fecha_fin")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("La fecha de fin debe tener un formato válido")
    .bail()
    .custom((value, { req }) => {
      if (
        req.body.fecha_inicio &&
        new Date(value) <= new Date(req.body.fecha_inicio)
      ) {
        throw new Error(
          "La fecha de fin debe ser posterior a la fecha de inicio"
        );
      }

      return true;
    }),

  body("fecha_reserva")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("La fecha de reserva debe tener un formato válido"),

  body("monto_acordado")
    .notEmpty()
    .withMessage("El monto acordado es obligatorio")
    .bail()
    .isFloat({ gt: 0 })
    .withMessage("El monto acordado debe ser mayor que cero")
    .toFloat(),

  body("moneda")
    .optional()
    .isIn(monedas)
    .withMessage("La moneda debe ser ARS o USD"),

  body("frecuencia_pago")
    .optional()
    .isIn(frecuenciasPago)
    .withMessage("La frecuencia de pago no es válida"),

  body("estado_alquiler")
    .optional()
    .isIn(estadosInicialesAlquiler)
    .withMessage("El estado inicial debe ser PENDIENTE o VIGENTE"),

  body("observaciones")
    .optional({ values: "null" })
    .isString()
    .withMessage("Las observaciones deben ser texto")
    .isLength({ max: 500 })
    .withMessage("Las observaciones no pueden superar los 500 caracteres"),
];

// Validaciones para modificar un alquiler.
export const updateAlquilerValidators = [
  validateAlquilerId,

  // Evita modificaciones sin ningún dato.
  body().custom((value) => {
    if (!value || Object.keys(value).length === 0) {
      throw new Error("Debe enviar al menos un campo para modificar");
    }

    return true;
  }),

  body("id_inmueble")
    .optional()
    .isInt({ gt: 0 })
    .withMessage("El ID del inmueble debe ser un entero positivo")
    .toInt(),

  body("id_cliente")
    .optional()
    .isInt({ gt: 0 })
    .withMessage("El ID del cliente debe ser un entero positivo")
    .toInt(),

  body("fecha_inicio")
    .optional()
    .isISO8601()
    .withMessage("La fecha de inicio debe tener un formato válido"),

  body("fecha_fin")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("La fecha de fin debe tener un formato válido"),

  body("fecha_reserva")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("La fecha de reserva debe tener un formato válido"),

  body("monto_acordado")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("El monto acordado debe ser mayor que cero")
    .toFloat(),

  body("moneda")
    .optional()
    .isIn(monedas)
    .withMessage("La moneda debe ser ARS o USD"),

  body("frecuencia_pago")
    .optional()
    .isIn(frecuenciasPago)
    .withMessage("La frecuencia de pago no es válida"),

  body("estado_alquiler")
    .optional()
    .isIn(estadosAlquiler)
    .withMessage("El estado del alquiler no es válido"),

  body("observaciones")
    .optional({ values: "null" })
    .isString()
    .withMessage("Las observaciones deben ser texto")
    .isLength({ max: 500 })
    .withMessage("Las observaciones no pueden superar los 500 caracteres"),

  // Si se envían ambas fechas, comprueba su coherencia.
  body().custom((value) => {
    if (
      value?.fecha_inicio &&
      value?.fecha_fin &&
      new Date(value.fecha_fin) <= new Date(value.fecha_inicio)
    ) {
      throw new Error(
        "La fecha de fin debe ser posterior a la fecha de inicio"
      );
    }

    return true;
  }),
];
