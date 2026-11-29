
import { param, body } from "express-validator";

// Valida el ID del permiso recibido por URL.
export const validatePermissionId = [
  param("id")
    .isInt({ gt: 0 })
    .withMessage("El ID debe ser un entero positivo")
    .toInt(),
];

// Valida los IDs del rol y del permiso.
export const validateRolePermissionIds = [
  param("id")
    .isInt({ gt: 0 })
    .withMessage("El ID del rol debe ser un entero positivo")
    .toInt(),

  param("permisoId")
    .if(param("permisoId").exists())
    .isInt({ gt: 0 })
    .withMessage("El ID del permiso debe ser un entero positivo")
    .toInt(),

  body("id_permiso")
    .if(body("id_permiso").exists())
    .isInt({ gt: 0 })
    .withMessage("El ID del permiso debe ser un entero positivo")
    .toInt(),

  body().custom((value, { req }) => {
    if (req.method === "POST" && !value.id_permiso) {
      throw new Error("Debés indicar el ID del permiso");
    }

    if (
      req.method === "POST" &&
      Object.keys(value).some((campo) => campo !== "id_permiso")
    ) {
      throw new Error("Solo se permite enviar id_permiso");
    }

    return true;
  }),
];
