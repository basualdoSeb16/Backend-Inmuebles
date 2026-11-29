
import { prisma } from "../db.js";
import AppError from "../utils/AppError.js";

// GET /roles
// Obtiene todos los roles.
export const getRoles = async (req, res, next) => {
  try {
    const roles = await prisma.rol.findMany({
      orderBy: {
        id_rol: "asc",
      },
    });

    res.status(200).json(roles);
  } catch (error) {
    next(error);
  }
};

// GET /roles/:id
// Obtiene un rol por su ID.
export const getRoleById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const rol = await prisma.rol.findUnique({
      where: {
        id_rol: id,
      },
      include: {
        rol_permiso: {
          where: {
            fecha_baja: null,
          },
          include: {
            permiso: true,
          },
        },
        usuario_rol: {
          where: {
            fecha_baja: null,
          },
        },
      },
    });

    if (!rol) {
      return next(new AppError("Rol no encontrado", 404));
    }

    res.status(200).json(rol);
  } catch (error) {
    next(error);
  }
};

// POST /roles
// Crea un nuevo rol.
export const createRole = async (req, res, next) => {
  try {
    const { nombre_rol, descripcion } = req.body;

    const rol = await prisma.rol.create({
      data: {
        nombre_rol: nombre_rol.trim(),
        descripcion: descripcion?.trim() || null,
        estado_rol: "ACTIVO",
        fecha_alta: new Date(),
        fecha_baja: null,
      },
    });

    res.status(201).json({
      mensaje: "Rol creado correctamente",
      rol,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return next(
        new AppError("Ya existe un rol con ese nombre", 409)
      );
    }

    next(error);
  }
};

// PATCH /roles/:id
// Modifica los datos de un rol.
export const updateRole = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { nombre_rol, descripcion, estado_rol } = req.body;

    const rolExistente = await prisma.rol.findUnique({
      where: {
        id_rol: id,
      },
    });

    if (!rolExistente || rolExistente.fecha_baja !== null) {
      return next(new AppError("Rol no encontrado o inactivo", 404));
    }

    // Protege los roles principales del sistema.
    const rolesDelSistema = ["Superadmin", "Gerente", "Empleado"];

    if (
      rolesDelSistema.includes(rolExistente.nombre_rol) &&
      nombre_rol &&
      nombre_rol.trim() !== rolExistente.nombre_rol
    ) {
      return next(
        new AppError("No se puede cambiar el nombre de un rol del sistema", 400)
      );
    }

    if (
      rolesDelSistema.includes(rolExistente.nombre_rol) &&
      estado_rol === "INACTIVO"
    ) {
      return next(
        new AppError("No se puede desactivar un rol principal del sistema", 400)
      );
    }

    const rolActualizado = await prisma.rol.update({
      where: {
        id_rol: id,
      },
      data: {
        ...(nombre_rol !== undefined && {
          nombre_rol: nombre_rol.trim(),
        }),
        ...(descripcion !== undefined && {
          descripcion: descripcion?.trim() || null,
        }),
        ...(estado_rol !== undefined && {
          estado_rol,
        }),
      },
    });

    res.status(200).json({
      mensaje: "Rol actualizado correctamente",
      rol: rolActualizado,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return next(
        new AppError("Ya existe un rol con ese nombre", 409)
      );
    }

    next(error);
  }
};

// DELETE /roles/:id
// Realiza una baja lógica del rol.
export const deleteRole = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const rol = await prisma.rol.findUnique({
      where: {
        id_rol: id,
      },
    });

    if (!rol || rol.fecha_baja !== null) {
      return next(new AppError("Rol no encontrado o inactivo", 404));
    }

    const rolesDelSistema = ["Superadmin", "Gerente", "Empleado"];

    if (rolesDelSistema.includes(rol.nombre_rol)) {
      return next(
        new AppError("No se puede dar de baja un rol principal del sistema", 400)
      );
    }

    const usuariosAsignados = await prisma.usuario_rol.count({
      where: {
        id_rol: id,
        fecha_baja: null,
      },
    });

    if (usuariosAsignados > 0) {
      return next(
        new AppError(
          "No se puede dar de baja un rol que tiene usuarios asignados",
          409
        )
      );
    }

    await prisma.$transaction([
      prisma.rol_permiso.updateMany({
        where: {
          id_rol: id,
          fecha_baja: null,
        },
        data: {
          fecha_baja: new Date(),
        },
      }),

      prisma.rol.update({
        where: {
          id_rol: id,
        },
        data: {
          estado_rol: "INACTIVO",
          fecha_baja: new Date(),
        },
      }),
    ]);

    res.status(200).json({
      mensaje: "Rol dado de baja correctamente",
    });
  } catch (error) {
    next(error);
  }
};
