
import AppError from "../utils/AppError.js";

export default function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    const roles = req.roles?.length
      ? req.roles
      : req.role
        ? [req.role]
        : [];

    if (roles.length === 0) {
      return next(new AppError("No autenticado", 401));
    }

    const normalizedRoles = roles.map((role) =>
      String(role).trim().toUpperCase()
    );

    const allowed = allowedRoles.map((role) =>
      String(role).trim().toUpperCase()
    );

    const autorizado = allowed.some((role) =>
      normalizedRoles.includes(role)
    );

    if (!autorizado) {
      return next(new AppError("No autorizado", 403));
    }

    next();
  };
}
