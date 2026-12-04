
import { body, param } from "express-validator";

// Valida el ID del usuario recibido por URL.
export const validateUserId = [
  param("id")
    .isInt({ gt: 0 })
    .withMessage("El ID debe ser un entero positivo")
    .toInt(),
];

export const loginValidators = [
  body().custom((value) => {
    if (!value.email && !value.nombre_usuario) {
      throw new Error("Debe ingresar email o nombre de usuario");
    }

    return true;
  }),

  body("email")
    .optional()
    .isEmail()
    .withMessage("El email no tiene un formato válido"),

  body("nombre_usuario")
    .optional()
    .isString()
    .withMessage("El nombre de usuario debe ser texto"),

  body("password")
    .notEmpty()
    .withMessage("La contraseña es obligatoria")
    .bail()
    .isString()
    .withMessage("La contraseña debe ser texto"),
];

// Valida la solicitud de recuperación de contraseña.
export const forgotPasswordValidators = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El email es obligatorio")
    .bail()
    .isEmail()
    .withMessage("El email no tiene un formato válido")
    .normalizeEmail(),
];

// Valida el cambio de contraseña mediante el token.
export const resetPasswordValidators = [
  body("token")
    .notEmpty()
    .withMessage("El token es obligatorio")
    .bail()
    .isString()
    .withMessage("El token debe ser texto")
    .bail()
    .isLength({ min: 64, max: 64 })
    .withMessage("El token no tiene un formato válido")
    .bail()
    .isHexadecimal()
    .withMessage("El token no tiene un formato válido"),

  body("password")
    .notEmpty()
    .withMessage("La nueva contraseña es obligatoria")
    .bail()
    .isString()
    .withMessage("La contraseña debe ser texto")
    .bail()
    .isLength({ min: 8 })
    .withMessage("La contraseña debe tener al menos 8 caracteres"),
];

// Valida el registro de un usuario.
export const createUserValidators = [
  body("id_persona")
    .isInt({ gt: 0 })
    .withMessage("La persona debe tener un ID válido")
    .toInt(),

  body("nombre_usuario")
    .trim()
    .notEmpty()
    .withMessage("El nombre de usuario es obligatorio")
    .isLength({ max: 60 })
    .withMessage("El nombre de usuario no puede superar 60 caracteres"),

  body("password")
    .isString()
    .withMessage("La contraseña debe ser texto")
    .bail()
    .isLength({ min: 8 })
    .withMessage("La contraseña debe tener al menos 8 caracteres"),

  body("id_rol")
    .isInt({ gt: 0 })
    .withMessage("Debe seleccionar un rol válido")
    .toInt(),
];

// Valida los datos para actualizar un usuario.
export const updateUserValidators = [
  body("nombre_usuario")
    .optional()
    .trim()
    .notEmpty()
    .isLength({ max: 60 }),

  body("email")
    .optional({ nullable: true })
    .isEmail(),

  body("nombres")
    .optional({ nullable: true })
    .isString()
    .trim(),

  body("apellidos")
    .optional({ nullable: true })
    .isString()
    .trim(),

  body("password")
    .optional()
    .isLength({ min: 8 }),

  body("id_rol")
    .optional()
    .isInt({ gt: 0 })
    .toInt(),

  body("estado_usuario")
    .optional()
    .isIn(["ACTIVO", "INACTIVO", "BLOQUEADO"]),
];
