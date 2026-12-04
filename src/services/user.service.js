
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

import {
  findAllUsers,
  findUserById,
  findAvailablePeopleForUser,
  findAvailablePersonaForUserById,
  findActiveRole,
  findExistingUser,
  findUserForLogin,
  createUser,
  updateLastAccess,
  findUserForUpdate,
  findEmailInUse,
  findUsernameInUse,
  transaction,
  findUpdatedUser,
  deactivateUser,
} from "../repositories/user.repository.js";

const SALT_ROUNDS = 10;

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

// Presenta los datos públicos del usuario.
// Nunca devuelve el hash de la contraseña.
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

// Valida que el rol exista y esté activo.
const validarRol = async (id_rol) => {
  const rol = await findActiveRole(id_rol);

  if (!rol) {
    throw new AppError(
      "El rol indicado no existe o está inactivo",
      400
    );
  }

  return rol;
};

// GET /api/user
export const getUsersService = async () => {
  const usuarios = await findAllUsers();

  return usuarios.map(presentarUsuario);
};

// GET /api/personas/disponibles-usuario
export const getAvailablePeopleForUserService = async () => {
  return await findAvailablePeopleForUser();
};

// GET /api/user/:id
export const getUserByIdService = async (id) => {
  const usuario = await findUserById(Number(id));

  if (!usuario) {
    throw new AppError("El usuario solicitado no existe", 404);
  }

  return presentarUsuario(usuario);
};

// POST /api/user
export const registerUserService = async (body) => {
  const { id_persona, nombre_usuario, password, id_rol } = body;

  if (!id_persona || !nombre_usuario || !password || !id_rol) {
    throw new AppError(
      "id_persona, nombre_usuario, password e id_rol son obligatorios",
      400
    );
  }

  if (password.length < 8) {
    throw new AppError(
      "La contraseña debe tener al menos 8 caracteres",
      400
    );
  }

  // Comprueba que la persona esté activa y no sea cliente,
  // propietario ni tenga ya una cuenta de usuario.
  const persona = await findAvailablePersonaForUserById(
    Number(id_persona)
  );

  if (!persona) {
    throw new AppError(
      "La persona no está disponible para crear un usuario. Puede estar inactiva, ser cliente, propietario o tener ya una cuenta.",
      400
    );
  }

  // También comprueba que el nombre de usuario no esté ocupado.
  const usuarioExistente = await findExistingUser(
    id_persona,
    nombre_usuario
  );

  if (usuarioExistente) {
    throw new AppError(
      "La persona ya tiene usuario o el nombre de usuario está ocupado",
      409
    );
  }

  await validarRol(id_rol);

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
  const hoy = new Date();

  const usuario = await createUser({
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
  });

  return {
    mensaje: "Usuario registrado correctamente",
    usuario: presentarUsuario(usuario),
  };
};

// POST /api/auth/login
export const loginUserService = async (body) => {
  const { email, nombre_usuario, password } = body;

  const identificador = email || nombre_usuario;

  if (!identificador || !password) {
    throw new AppError(
      "El email o nombre de usuario y la contraseña son obligatorios",
      400
    );
  }

  const usuario = await findUserForLogin(identificador);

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
    throw new AppError(
      "El usuario no tiene un rol activo asignado",
      403
    );
  }

  await updateLastAccess(usuario.id_usuario);

  const token = generarToken(usuario);

  return {
    mensaje: "Inicio de sesión correcto",
    token,
    usuario: presentarUsuario(usuario),
  };
};

// Función compartida para PUT y PATCH.
const actualizarUsuario = async (id, datos) => {
  const actual = await findUserForUpdate(id);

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
    dataUsuario.password_hash = await bcrypt.hash(
      password,
      SALT_ROUNDS
    );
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
    throw new AppError(
      "No se enviaron campos para actualizar",
      400
    );
  }

  if (id_rol !== undefined) {
    await validarRol(id_rol);
  }

  const emailEnUso = email
    ? await findEmailInUse(email, actual.id_persona)
    : null;

  if (emailEnUso) {
    throw new AppError("El email ya está registrado", 409);
  }

  const nombreEnUso = nombre_usuario
    ? await findUsernameInUse(nombre_usuario, id)
    : null;

  if (nombreEnUso) {
    throw new AppError("El nombre de usuario ya está ocupado", 409);
  }

  await transaction(async (repo) => {
    const hoy = new Date();

    if (Object.keys(dataUsuario).length > 0) {
      await repo.updateUser(id, dataUsuario);
    }

    if (Object.keys(dataPersona).length > 0) {
      await repo.updatePersona(actual.id_persona, {
        ...dataPersona,
        fecha_actualizacion: hoy,
      });
    }

    // Si se asigna un nuevo rol.
    if (id_rol !== undefined) {
      await repo.deactivateUserRoles(id, hoy);

      const relacionAnterior = await repo.findUserRole(
        id,
        Number(id_rol)
      );

      if (relacionAnterior) {
        await repo.reactivateUserRole(
          id,
          Number(id_rol),
          hoy
        );
      } else {
        await repo.createUserRole({
          id_usuario: id,
          id_rol: Number(id_rol),
          fecha_alta: hoy,
        });
      }
    }

    // Si se da de baja, también se dan de baja sus roles.
    else if (estado_usuario === "INACTIVO") {
      await repo.deactivateUserRoles(id, hoy);
    }

    // Si se reactiva, se recupera su último rol activo.
    else if (
      estado_usuario === "ACTIVO" &&
      actual.estado_usuario !== "ACTIVO"
    ) {
      const relacion = await repo.findLastInactiveUserRole(id);

      if (!relacion) {
        throw new AppError(
          "No se puede reactivar el usuario porque no tiene un rol anterior disponible. Debe asignarle un rol activo.",
          400
        );
      }

      await repo.reactivateUserRole(
        id,
        relacion.id_rol,
        hoy
      );
    }
  });

  const actualizado = await findUpdatedUser(id);

  return presentarUsuario(actualizado);
};

// PUT /api/user/:id
export const replaceUserService = async (id, body) => {
  const {
    nombre_usuario,
    email,
    nombres,
    apellidos,
    password,
    id_rol,
  } = body;

  if (!nombre_usuario || !email || !password || !id_rol) {
    throw new AppError(
      "nombre_usuario, email, password e id_rol son obligatorios",
      400
    );
  }

  if (password.length < 8) {
    throw new AppError(
      "La contraseña debe tener al menos 8 caracteres",
      400
    );
  }

  const usuario = await actualizarUsuario(Number(id), {
    nombre_usuario,
    email,
    nombres,
    apellidos,
    password,
    id_rol,
  });

  return {
    mensaje: "Usuario reemplazado correctamente",
    usuario,
  };
};

// PATCH /api/user/:id
export const updateUserService = async (id, body) => {
  const {
    nombre_usuario,
    email,
    nombres,
    apellidos,
    password,
    id_rol,
    estado_usuario,
  } = body;

  if (password && password.length < 8) {
    throw new AppError(
      "La contraseña debe tener al menos 8 caracteres",
      400
    );
  }

  if (
    estado_usuario &&
    !["ACTIVO", "INACTIVO", "BLOQUEADO"].includes(estado_usuario)
  ) {
    throw new AppError("El estado del usuario no es válido", 400);
  }

  const usuario = await actualizarUsuario(Number(id), {
    nombre_usuario,
    email,
    nombres,
    apellidos,
    password,
    id_rol,
    estado_usuario,
  });

  return {
    mensaje: "Usuario actualizado correctamente",
    usuario,
  };
};

// DELETE /api/user/:id
export const deleteUserService = async (id) => {
  const usuario = await findUserById(Number(id));

  if (!usuario) {
    throw new AppError("El usuario solicitado no existe", 404);
  }

  await deactivateUser(Number(id), new Date());

  return {
    mensaje: "Usuario dado de baja correctamente",
  };
};
