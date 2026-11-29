
import { body, param } from "express-validator";

// Valida que el ID del inmueble sea un entero positivo.
export const validateInmuebleId = [
  param("id")
    .isInt({ gt: 0 })
    .withMessage("El ID del inmueble debe ser un número entero positivo")
    .toInt(),
];

// Validaciones para registrar un inmueble.
export const createInmuebleValidators = [
  body("id_domicilio")
    .isInt({ gt: 0 })
    .withMessage("El domicilio debe ser un ID entero positivo")
    .toInt(),

  body("id_propietario")
    .isInt({ gt: 0 })
    .withMessage("El propietario debe ser un ID entero positivo")
    .toInt(),

  body("tipo_inmueble")
    .isIn(["CASA", "DEPARTAMENTO", "LOCAL", "OFICINA", "TERRENO", "OTRO"])
    .withMessage("El tipo de inmueble no es válido"),

  body("descripcion")
    .optional({ nullable: true })
    .isString()
    .withMessage("La descripción debe ser un texto")
    .trim(),

  body("superficie")
    .optional({ nullable: true })
    .isFloat({ gt: 0 })
    .withMessage("La superficie debe ser un número mayor a cero")
    .toFloat(),

  body("cantidad_ambientes")
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage("La cantidad de ambientes debe ser un entero no negativo")
    .toInt(),

  body("cantidad_dormitorios")
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage("La cantidad de dormitorios debe ser un entero no negativo")
    .toInt(),

  body("cantidad_banios")
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage("La cantidad de baños debe ser un entero no negativo")
    .toInt(),

  body("precio")
    .isFloat({ gt: 0 })
    .withMessage("El precio debe ser un número mayor a cero")
    .toFloat(),

  body("moneda")
    .optional()
    .isIn(["ARS", "USD"])
    .withMessage("La moneda debe ser ARS o USD"),

  body("fecha_ingreso")
    .isISO8601()
    .withMessage("La fecha de ingreso debe tener un formato de fecha válido"),
];

// Validaciones para modificar un inmueble.
export const updateInmuebleValidators = [
  validateInmuebleId,

  body()
    .custom((value) => {
      if (!value || Object.keys(value).length === 0) {
        throw new Error("Debe enviar al menos un campo para modificar");
      }

      return true;
    }),

  body("id_domicilio")
    .optional()
    .isInt({ gt: 0 })
    .withMessage("El domicilio debe ser un ID entero positivo")
    .toInt(),

  body("id_propietario")
    .optional()
    .isInt({ gt: 0 })
    .withMessage("El propietario debe ser un ID entero positivo")
    .toInt(),

  body("tipo_inmueble")
    .optional()
    .isIn(["CASA", "DEPARTAMENTO", "LOCAL", "OFICINA", "TERRENO", "OTRO"])
    .withMessage("El tipo de inmueble no es válido"),

  body("descripcion")
    .optional({ nullable: true })
    .isString()
    .withMessage("La descripción debe ser un texto")
    .trim(),

  body("superficie")
    .optional({ nullable: true })
    .isFloat({ gt: 0 })
    .withMessage("La superficie debe ser un número mayor a cero")
    .toFloat(),

  body("cantidad_ambientes")
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage("La cantidad de ambientes debe ser un entero no negativo")
    .toInt(),

  body("cantidad_dormitorios")
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage("La cantidad de dormitorios debe ser un entero no negativo")
    .toInt(),

  body("cantidad_banios")
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage("La cantidad de baños debe ser un entero no negativo")
    .toInt(),

  body("precio")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("El precio debe ser un número mayor a cero")
    .toFloat(),

  body("moneda")
    .optional()
    .isIn(["ARS", "USD"])
    .withMessage("La moneda debe ser ARS o USD"),

  body("fecha_ingreso")
    .optional()
    .isISO8601()
    .withMessage("La fecha de ingreso debe tener un formato de fecha válido"),
];
