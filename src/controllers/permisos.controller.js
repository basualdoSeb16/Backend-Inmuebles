
import { prisma } from "../db.js";
import AppError from "../utils/AppError.js";

// GET /permisos
// Consulta todos los permisos activos.
export const getPermisos = async (req, res, next) => {
  try {
    const permisos = await prisma.permiso.findMany({
      where: {
        estado_permiso: "ACTIVO",
        fecha_baja: null,
      },
      orderBy: [
        { modulo: "asc" },
        { nombre_permiso: "asc" },
      ],
    });

    res.status(200).json(permisos);
  } catch (error) {
    next(error);
  }
};

// GET /roles/:id/permisos
// Consulta los permisos activos asignados a un rol.
export const getPermisosByRole = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const rol = await prisma.rol.findFirst({
      where: {
        id_rol: id,
        estado_rol: "ACTIVO",
        fecha_baja: null,
      },
    });

    if (!rol) {
      return next(new AppError("Rol no encontrado o inactivo", 404));
    }

    const asignaciones = await prisma.rol_permiso.findMany({
      where: {
        id_rol: id,
        fecha_baja: null,
        permiso: {
          estado_permiso: "ACTIVO",
          fecha_baja: null,
        },
      },
      include: {
        permiso: true,
      },
      orderBy: {
        id_permiso: "asc",
      },
    });

    res.status(200).json({
      rol,
      permisos: asignaciones.map((asignacion) => asignacion.permiso),
    });
  } catch (error) {
    next(error);
  }
};

// POST /roles/:id/permisos
// Asigna un permiso a un rol.
export const assignPermissionToRole = async (req, res, next) => {
  try {
    const idRol = Number(req.params.id);
    const idPermiso = Number(req.body.id_permiso);

    const rol = await prisma.rol.findFirst({
      where: {
        id_rol: idRol,
        estado_rol: "ACTIVO",
        fecha_baja: null,
      },
    });

    if (!rol) {
      return next(new AppError("Rol no encontrado o inactivo", 404));
    }

    const permiso = await prisma.permiso.findFirst({
      where: {
        id_permiso: idPermiso,
        estado_permiso: "ACTIVO",
        fecha_baja: null,
      },
    });

    if (!permiso) {
      return next(new AppError("Permiso no encontrado o inactivo", 404));
    }

    const asignacionExistente = await prisma.rol_permiso.findUnique({
      where: {
        id_rol_id_permiso: {
          id_rol: idRol,
          id_permiso: idPermiso,
        },
      },
    });

    if (asignacionExistente?.fecha_baja === null) {
      return next(new AppError("El permiso ya está asignado a este rol", 409));
    }

    let asignacion;

    if (asignacionExistente) {
      asignacion = await prisma.rol_permiso.update({
        where: {
          id_rol_id_permiso: {
            id_rol: idRol,
            id_permiso: idPermiso,
          },
        },
        data: {
          fecha_alta: new Date(),
          fecha_baja: null,
        },
      });
    } else {
      asignacion = await prisma.rol_permiso.create({
        data: {
          id_rol: idRol,
          id_permiso: idPermiso,
          fecha_alta: new Date(),
          fecha_baja: null,
        },
      });
    }

    res.status(201).json({
      mensaje: "Permiso asignado correctamente",
      asignacion,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /roles/:id/permisos/:permisoId
// Quita un permiso de un rol mediante baja lógica.
export const removePermissionFromRole = async (req, res, next) => {
  try {
    const idRol = Number(req.params.id);
    const idPermiso = Number(req.params.permisoId);

    const rol = await prisma.rol.findFirst({
      where: {
        id_rol: idRol,
        estado_rol: "ACTIVO",
        fecha_baja: null,
      },
    });

    if (!rol) {
      return next(new AppError("Rol no encontrado o inactivo", 404));
    }

    const permiso = await prisma.permiso.findUnique({
      where: {
        id_permiso: idPermiso,
      },
    });

    if (!permiso) {
      return next(new AppError("Permiso no encontrado", 404));
    }

    // Evita quitar el permiso que permite administrar la seguridad
    // del rol Superadmin.
    if (
      rol.nombre_rol === "Superadmin" &&
      permiso.nombre_permiso === "SEGURIDAD_GESTIONAR"
    ) {
      return next(
        new AppError(
          "No se puede quitar el permiso de administración de seguridad al Superadmin",
          400
        )
      );
    }

    const asignacion = await prisma.rol_permiso.findUnique({
      where: {
        id_rol_id_permiso: {
          id_rol: idRol,
          id_permiso: idPermiso,
        },
      },
    });

    if (!asignacion || asignacion.fecha_baja !== null) {
      return next(
        new AppError("El permiso no está asignado a este rol", 404)
      );
    }

    await prisma.rol_permiso.update({
      where: {
        id_rol_id_permiso: {
          id_rol: idRol,
          id_permiso: idPermiso,
        },
      },
      data: {
        fecha_baja: new Date(),
      },
    });

    res.status(200).json({
      mensaje: "Permiso quitado correctamente",
    });
  } catch (error) {
    next(error);
  }
};
