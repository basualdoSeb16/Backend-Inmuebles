
import { prisma } from "../db.js";
import AppError from "../utils/AppError.js";

export default function authorizePermission(nombrePermiso) {
  return async (req, res, next) => {
    try {
      // Verifica que el usuario esté autenticado.
      if (!req.id) {
        return next(new AppError("No autenticado", 401));
      }

      // Busca los roles activos y sus permisos vigentes.
      const asignaciones = await prisma.usuario_rol.findMany({
        where: {
          id_usuario: req.id,
          fecha_baja: null,
        },
        include: {
          rol: {
            include: {
              rol_permiso: {
                where: {
                  fecha_baja: null,
                },
                include: {
                  permiso: true,
                },
              },
            },
          },
        },
      });

      // Comprueba si alguno de los roles tiene el permiso solicitado.
      const tienePermiso = asignaciones.some((asignacion) => {
        const rol = asignacion.rol;

        if (
          !rol ||
          rol.estado_rol !== "ACTIVO" ||
          rol.fecha_baja !== null
        ) {
          return false;
        }

        return rol.rol_permiso.some((relacion) => {
          const permiso = relacion.permiso;

          return (
            permiso &&
            permiso.nombre_permiso === nombrePermiso &&
            permiso.estado_permiso === "ACTIVO" &&
            permiso.fecha_baja === null
          );
        });
      });

      if (!tienePermiso) {
        return next(
          new AppError("No tenés permiso para realizar esta operación", 403)
        );
      }

      next();
    } catch (error) {
      console.error("Error al verificar permisos:", error);
      next(new AppError("Error interno al verificar los permisos", 500));
    }
  };
}
