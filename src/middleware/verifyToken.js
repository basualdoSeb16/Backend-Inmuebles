
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import AppError from "../utils/AppError.js";

export default async function verifyToken(req, res, next) {
  const secret = process.env.JWT_SECRET;

  // Comprobar que exista la clave secreta.
  if (!secret) {
    return next(
      new AppError(
        "No está configurada la clave JWT_SECRET",
        500
      )
    );
  }

  // Obtener el token del encabezado Authorization.
  const authorization = req.headers.authorization;

  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : null;

  if (!token) {
    return next(
      new AppError("No hay token, acceso denegado", 401)
    );
  }

  try {
    // Verificar la firma y la validez del token.
    const decoded = jwt.verify(token, secret);

    // Comprobar que el token tenga un ID de usuario válido.
    if (!decoded || !Number.isInteger(decoded.id) || decoded.id <= 0) {
      throw new AppError("Token inválido", 401);
    }

    // Buscar el usuario y sus relaciones activas.
    const usuario = await prisma.usuario.findUnique({
      where: {
        id_usuario: decoded.id,
      },
      include: {
        persona: true,
        usuario_rol: {
          where: {
            fecha_baja: null,
          },
          include: {
            rol: true,
          },
        },
      },
    });

    // Comprobar que el usuario exista y esté activo.
    if (
      !usuario ||
      usuario.estado_usuario !== "ACTIVO" ||
      usuario.fecha_baja !== null
    ) {
      throw new AppError(
        "El usuario está inactivo o no existe",
        401
      );
    }

    // Comprobar que la persona asociada esté activa.
    if (
      !usuario.persona ||
      usuario.persona.estado_persona !== "ACTIVO" ||
      usuario.persona.fecha_baja !== null
    ) {
      throw new AppError(
        "La persona asociada está inactiva",
        403
      );
    }

    // Obtener únicamente los roles activos.
    const roles = usuario.usuario_rol
      .filter(
        (item) =>
          item.rol &&
          item.rol.estado_rol === "ACTIVO" &&
          item.rol.fecha_baja === null
      )
      .map((item) => item.rol.nombre_rol);

    // Comprobar que el usuario tenga al menos un rol activo.
    if (roles.length === 0) {
      throw new AppError(
        "El usuario no tiene roles activos",
        403
      );
    }

    // Guardar los datos del usuario autenticado.
    req.id = usuario.id_usuario;
    req.role = roles[0];
    req.roles = roles;

    return next();

  } catch (error) {
    // Los errores controlados conservan su código y mensaje.
    if (error instanceof AppError) {
      return next(error);
    }

    // Errores relacionados con la validación del JWT.
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return next(
        new AppError("Token inválido o expirado", 401)
      );
    }

    // Registrar el error en el servidor sin exponerlo al cliente.
    console.error("Error interno en verifyToken:", error);

    return next(
      new AppError(
        "Error interno al validar el usuario",
        500
      )
    );
  }
}
