
import { body, param } from "express-validator";

// Valida el ID del pago.
export const validatePagoId = [
  param("id")
    .isInt({ gt: 0 })
    .withMessage("El ID del pago debe ser un entero positivo")
    .toInt(),
];

// Valida el ID del alquiler.
export const validateAlquilerPagoId = [
  param("id")
    .isInt({ gt: 0 })
    .withMessage("El ID del alquiler debe ser un entero positivo")
    .toInt(),
];

// Validaciones para registrar un nuevo pago.
export const createPagoValidators = [
  body("id_alquiler")
    .notEmpty()
    .withMessage("El alquiler es obligatorio")
    .bail()
    .isInt({ gt: 0 })
    .withMessage("El ID del alquiler debe ser un entero positivo")
    .toInt(),

  body("monto_total")
    .notEmpty()
    .withMessage("El monto total es obligatorio")
    .bail()
    .isFloat({ gt: 0 })
    .withMessage("El monto total debe ser mayor que cero")
    .toFloat(),

  body("fecha_vencimiento")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("La fecha de vencimiento debe tener un formato válido"),

  body("observaciones")
    .optional({ values: "null" })
    .isString()
    .withMessage("Las observaciones deben ser texto")
    .isLength({ max: 500 })
    .withMessage("Las observaciones no pueden superar los 500 caracteres"),
];

// Validaciones para registrar un abono.
export const createDetallePagoValidators = [
  body("id_metodo_pago")
    .notEmpty()
    .withMessage("El método de pago es obligatorio")
    .bail()
    .isInt({ gt: 0 })
    .withMessage("El ID del método de pago debe ser válido")
    .toInt(),

  body("monto")
    .notEmpty()
    .withMessage("El monto del abono es obligatorio")
    .bail()
    .isFloat({ gt: 0 })
    .withMessage("El monto del abono debe ser mayor que cero")
    .toFloat(),

  body("descripcion")
    .optional({ values: "null" })
    .isString()
    .withMessage("La descripción debe ser texto")
    .isLength({ max: 255 })
    .withMessage("La descripción no puede superar los 255 caracteres"),

  body("referencia_operacion")
    .optional({ values: "null" })
    .isString()
    .withMessage("La referencia debe ser texto")
    .isLength({ max: 100 })
    .withMessage("La referencia no puede superar los 100 caracteres"),
];

// Validaciones para modificar un pago.
export const updatePagoValidators = [
  body("fecha_vencimiento")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("La fecha de vencimiento debe tener un formato válido"),

  body("observaciones")
    .optional({ values: "null" })
    .isString()
    .withMessage("Las observaciones deben ser texto")
    .isLength({ max: 500 })
    .withMessage("Las observaciones no pueden superar los 500 caracteres"),
];
