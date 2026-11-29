
import { prisma } from "../db.js";
import AppError from "../utils/AppError.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const SALT_ROUNDS = 10;

const relacionesUsuario = {
  persona: true,
  usuario_rol: {
    where: { fecha_baja: null },
    include: {
      rol: true,
    },
  },
};

// Devuelve los roles activos del usuario.
const obtenerRoles = (usuario) =>
  usuario.usuario_rol
    .filter(
      (item) =>
        item.fecha_baja === null &&
        item.rol.estado_rol === "ACTIVO" &&
        item.rol.fecha_baja === null
    )
    .map((item) => item.rol.nombre_rol);

// No devuelve nunca el hash de la contraseña.
const presentarUsuario = (usuario) => ({
  id_usuario: usuario.id_usuario,
  id_persona: usuario.id_persona,
  nombre_usuario: usuario.nombre_usuario,
  email: usuario.persona.email,
  nombres: usuario.persona.nombres,
  apellidos: usuario.persona.apellidos,
  estado_usuario: usuario.estado_usuario,
  fecha_alta: usuario.fecha_alta,
  roles: obtenerRoles(usuario),
});

// Genera el token JWT.
const generarToken = (usuario) => {
  const JWT_SECRET = process.env.JWT_SECRET;

  if (!JWT_SECRET) {
    throw new AppError(
      "No está configurada la clave JWT_SECRET",
      500
    );
  }

  const roles = obtenerRoles(usuario);

  return jwt.sign(
    {
      id: usuario.id_usuario,
      role: roles[0] ?? null,
      roles,
    },
    JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const validarRol = async (id_rol) => {
  const rol = await prisma.rol.findFirst({
    where: {
      id_rol: Number(id_rol),
      estado_rol: "ACTIVO",
      fecha_baja: null,
    },
  });

  if (!rol) {
    throw new AppError("El rol indicado no existe o está inactivo", 400);
  }

  return rol;
};

// GET /api/user
export const getUsers = async (req, res, next) => {
  try {
    const usuarios = await prisma.usuario.findMany({
      include: relacionesUsuario,
      orderBy: { id_usuario: "asc" },
    });

    res.status(200).json(usuarios.map(presentarUsuario));
  } catch (error) {
    next(error);
  }
};

// GET /api/user/:id
export const getUserById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario: id },
      include: relacionesUsuario,
    });

    if (!usuario) {
      throw new AppError("El usuario solicitado no existe", 404);
    }

    res.status(200).json(presentarUsuario(usuario));
  } catch (error) {
    next(error);
  }
};

// POST /api/user
// Registra un usuario asociado a una persona ya existente.
export const registerUser = async (req, res, next) => {
  try {
    const { id_persona, nombre_usuario, password, id_rol } = req.body;

    if (!id_persona || !nombre_usuario || !password || !id_rol) {
      throw new AppError(
        "id_persona, nombre_usuario, password e id_rol son obligatorios",
        400
      );
    }

    if (password.length < 8) {
      throw new AppError("La contraseña debe tener al menos 8 caracteres", 400);
    }

    const persona = await prisma.persona.findUnique({
      where: { id_persona: Number(id_persona) },
    });

    if (!persona || persona.estado_persona !== "ACTIVO" || persona.fecha_baja) {
      throw new AppError("La persona no existe o está inactiva", 400);
    }

    const usuarioExistente = await prisma.usuario.findFirst({
      where: {
        OR: [
          { id_persona: Number(id_persona) },
          { nombre_usuario },
        ],
      },
    });

    if (usuarioExistente) {
      throw new AppError(
        "La persona ya tiene usuario o el nombre de usuario está ocupado",
        409
      );
    }

    await validarRol(id_rol);

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    const hoy = new Date();

    const usuario = await prisma.usuario.create({
      data: {
        id_persona: Number(id_persona),
        nombre_usuario,
        password_hash,
        fecha_alta: hoy,
        estado_usuario: "ACTIVO",
        usuario_rol: {
          create: {
            id_rol: Number(id_rol),
            fecha_alta: hoy,
          },
        },
      },
      include: relacionesUsuario,
    });

    res.status(201).json({
      mensaje: "Usuario registrado correctamente",
      usuario: presentarUsuario(usuario),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
// Permite ingresar con email o nombre de usuario.
export const loginUser = async (req, res, next) => {
  try {
    const { email, nombre_usuario, password } = req.body;
    const identificador = email || nombre_usuario;

    if (!identificador || !password) {
      throw new AppError(
        "El email o nombre de usuario y la contraseña son obligatorios",
        400
      );
    }

    const usuario = await prisma.usuario.findFirst({
      where: {
        OR: [
          { nombre_usuario: identificador },
          { persona: { email: identificador } },
        ],
      },
      include: relacionesUsuario,
    });

    if (
      !usuario ||
      usuario.estado_usuario !== "ACTIVO" ||
      usuario.fecha_baja
    ) {
      throw new AppError("Usuario o contraseña incorrectos", 401);
    }

    if (
      usuario.persona.estado_persona !== "ACTIVO" ||
      usuario.persona.fecha_baja
    ) {
      throw new AppError("La persona asociada está inactiva", 403);
    }

    const passwordCorrecta = await bcrypt.compare(
      password,
      usuario.password_hash
    );

    if (!passwordCorrecta) {
      throw new AppError("Usuario o contraseña incorrectos", 401);
    }

    const roles = obtenerRoles(usuario);

    if (roles.length === 0) {
      throw new AppError("El usuario no tiene un rol activo asignado", 403);
    }

    await prisma.usuario.update({
      where: { id_usuario: usuario.id_usuario },
      data: { ultimo_acceso: new Date() },
    });

    const token = generarToken(usuario);

    res.status(200).json({
      mensaje: "Inicio de sesión correcto",
      token,
      usuario: presentarUsuario(usuario),
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/user/:id
// Reemplaza los datos editables enviados.
export const replaceUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { nombre_usuario, email, nombres, apellidos, password, id_rol } =
      req.body;

    if (!nombre_usuario || !email || !password || !id_rol) {
      throw new AppError(
        "nombre_usuario, email, password e id_rol son obligatorios",
        400
      );
    }

    if (password.length < 8) {
      throw new AppError("La contraseña debe tener al menos 8 caracteres", 400);
    }

    await actualizarUsuario(id, {
      nombre_usuario,
      email,
      nombres,
      apellidos,
      password,
      id_rol,
    });

    res.status(200).json({ mensaje: "Usuario reemplazado correctamente" });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/user/:id
// Modifica solamente los campos enviados.
export const updateUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const {
      nombre_usuario,
      email,
      nombres,
      apellidos,
      password,
      id_rol,
      estado_usuario,
    } = req.body;

    if (password && password.length < 8) {
      throw new AppError("La contraseña debe tener al menos 8 caracteres", 400);
    }

    if (
      estado_usuario &&
      !["ACTIVO", "INACTIVO", "BLOQUEADO"].includes(estado_usuario)
    ) {
      throw new AppError("El estado del usuario no es válido", 400);
    }

    const usuario = await actualizarUsuario(id, {
      nombre_usuario,
      email,
      nombres,
      apellidos,
      password,
      id_rol,
      estado_usuario,
    });

    res.status(200).json({
      mensaje: "Usuario actualizado correctamente",
      usuario,
    });
  } catch (error) {
    next(error);
  }
};

// Función compartida para PUT y PATCH.
const actualizarUsuario = async (id, datos) => {
  const actual = await prisma.usuario.findUnique({
    where: { id_usuario: id },
    include: { persona: true },
  });

  if (!actual) {
    throw new AppError("El usuario solicitado no existe", 404);
  }

  const {
    nombre_usuario,
    email,
    nombres,
    apellidos,
    password,
    id_rol,
    estado_usuario,
  } = datos;

  const dataUsuario = {};
  const dataPersona = {};

  if (nombre_usuario !== undefined) {
    dataUsuario.nombre_usuario = nombre_usuario;
  }

  if (password !== undefined) {
    dataUsuario.password_hash = await bcrypt.hash(password, SALT_ROUNDS);
  }

  if (estado_usuario !== undefined) {
    dataUsuario.estado_usuario = estado_usuario;

    if (estado_usuario === "ACTIVO") {
      dataUsuario.fecha_baja = null;
    }

    if (estado_usuario === "INACTIVO") {
      dataUsuario.fecha_baja = new Date();
    }
  }

  if (email !== undefined) {
    dataPersona.email = email;
  }

  if (nombres !== undefined) {
    dataPersona.nombres = nombres;
  }

  if (apellidos !== undefined) {
    dataPersona.apellidos = apellidos;
  }

  if (
    Object.keys(dataUsuario).length === 0 &&
    Object.keys(dataPersona).length === 0 &&
    id_rol === undefined
  ) {
    throw new AppError("No se enviaron campos para actualizar", 400);
  }

  if (id_rol !== undefined) {
    await validarRol(id_rol);
  }

  const emailEnUso = email
    ? await prisma.persona.findFirst({
        where: {
          email,
          NOT: { id_persona: actual.id_persona },
        },
      })
    : null;

  if (emailEnUso) {
    throw new AppError("El email ya está registrado", 409);
  }

  const nombreEnUso = nombre_usuario
    ? await prisma.usuario.findFirst({
        where: {
          nombre_usuario,
          NOT: { id_usuario: id },
        },
      })
    : null;

  if (nombreEnUso) {
    throw new AppError("El nombre de usuario ya está ocupado", 409);
  }

  await prisma.$transaction(async (tx) => {
    if (Object.keys(dataUsuario).length > 0) {
      await tx.usuario.update({
        where: { id_usuario: id },
        data: dataUsuario,
      });
    }

    if (Object.keys(dataPersona).length > 0) {
      await tx.persona.update({
        where: { id_persona: actual.id_persona },
        data: {
          ...dataPersona,
          fecha_actualizacion: new Date(),
        },
      });
    }

    if (id_rol !== undefined) {
      const hoy = new Date();

      await tx.usuario_rol.updateMany({
        where: {
          id_usuario: id,
          fecha_baja: null,
        },
        data: { fecha_baja: hoy },
      });

      const relacionAnterior = await tx.usuario_rol.findUnique({
        where: {
          id_usuario_id_rol: {
            id_usuario: id,
            id_rol: Number(id_rol),
          },
        },
      });

      if (relacionAnterior) {
        await tx.usuario_rol.update({
          where: {
            id_usuario_id_rol: {
              id_usuario: id,
              id_rol: Number(id_rol),
            },
          },
          data: {
            fecha_alta: hoy,
            fecha_baja: null,
          },
        });
      } else {
        await tx.usuario_rol.create({
          data: {
            id_usuario: id,
            id_rol: Number(id_rol),
            fecha_alta: hoy,
          },
        });
      }
    }
  });

  const actualizado = await prisma.usuario.findUnique({
    where: { id_usuario: id },
    include: relacionesUsuario,
  });

  return presentarUsuario(actualizado);
};

// DELETE /api/user/:id
// Baja lógica: conserva el registro y sus relaciones.
export const deleteUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario: id },
    });

    if (!usuario) {
      throw new AppError("El usuario solicitado no existe", 404);
    }

    const hoy = new Date();

    await prisma.$transaction([
      prisma.usuario.update({
        where: { id_usuario: id },
        data: {
          estado_usuario: "INACTIVO",
          fecha_baja: hoy,
        },
      }),
      prisma.usuario_rol.updateMany({
        where: {
          id_usuario: id,
          fecha_baja: null,
        },
        data: { fecha_baja: hoy },
      }),
    ]);

    res.status(200).json({
      mensaje: "Usuario dado de baja correctamente",
    });
  } catch (error) {
    next(error);
  }
};
