
import { body, param } from "express-validator";

// Valida el ID del rol recibido por URL.
export const validateRoleId = [
  param("id")
    .isInt({ gt: 0 })
    .withMessage("El ID del rol debe ser un entero positivo")
    .toInt(),
];

// Valida los datos para crear un rol.
export const createRoleValidators = [
  body("nombre_rol")
    .trim()
    .notEmpty()
    .withMessage("El nombre del rol es obligatorio")
    .isLength({ max: 60 })
    .withMessage("El nombre del rol no puede superar los 60 caracteres"),

  body("descripcion")
    .optional({ values: "null" })
    .trim()
    .isLength({ max: 255 })
    .withMessage("La descripción no puede superar los 255 caracteres"),
];

// Valida los datos para modificar un rol.
export const updateRoleValidators = [
  body("nombre_rol")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El nombre del rol no puede estar vacío")
    .isLength({ max: 60 })
    .withMessage("El nombre del rol no puede superar los 60 caracteres"),

  body("descripcion")
    .optional({ values: "null" })
    .trim()
    .isLength({ max: 255 })
    .withMessage("La descripción no puede superar los 255 caracteres"),

  body("estado_rol")
    .optional()
    .isIn(["ACTIVO", "INACTIVO"])
    .withMessage("El estado debe ser ACTIVO o INACTIVO"),

  body().custom((value) => {
    const camposPermitidos = [
      "nombre_rol",
      "descripcion",
      "estado_rol",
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
