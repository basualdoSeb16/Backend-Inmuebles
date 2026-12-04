
import { prisma } from "../db.js";

// Relaciones que se incluyen al consultar un usuario.
export const relacionesUsuario = {
  persona: true,
  usuario_rol: {
    where: { fecha_baja: null },
    include: {
      rol: true,
    },
  },
};

// Obtiene todos los usuarios.
export const findAllUsers = () => {
  return prisma.usuario.findMany({
    include: relacionesUsuario,
    orderBy: { id_usuario: "asc" },
  });
};

// Busca un usuario por ID.
export const findUserById = (id) => {
  return prisma.usuario.findUnique({
    where: { id_usuario: id },
    include: relacionesUsuario,
  });
};

// Busca un usuario con sus datos personales.
export const findUserForUpdate = (id) => {
  return prisma.usuario.findUnique({
    where: { id_usuario: id },
    include: { persona: true },
  });
};

// Obtiene las personas activas que pueden tener una cuenta de usuario.
// Excluye clientes, propietarios y personas que ya tienen usuario.
export const findAvailablePeopleForUser = () => {
  return prisma.persona.findMany({
    where: {
      estado_persona: "ACTIVO",
      fecha_baja: null,
      cliente: { is: null },
      propietario: { is: null },
      usuario: { is: null },
    },
    select: {
      id_persona: true,
      tipo_persona: true,
      tipo_documento: true,
      nro_documento: true,
      nombres: true,
      apellidos: true,
      razon_social: true,
      email: true,
    },
    orderBy: [
      { apellidos: "asc" },
      { nombres: "asc" },
      { razon_social: "asc" },
    ],
  });
};

// Busca una persona disponible para recibir una cuenta de usuario.
export const findAvailablePersonaForUserById = (id) => {
  return prisma.persona.findFirst({
    where: {
      id_persona: Number(id),
      estado_persona: "ACTIVO",
      fecha_baja: null,
      cliente: { is: null },
      propietario: { is: null },
      usuario: { is: null },
    },
  });
};

// Busca un rol activo.
export const findActiveRole = (id_rol) => {
  return prisma.rol.findFirst({
    where: {
      id_rol: Number(id_rol),
      estado_rol: "ACTIVO",
      fecha_baja: null,
    },
  });
};

// Comprueba si la persona o el nombre de usuario ya tienen una cuenta.
export const findExistingUser = (id_persona, nombre_usuario) => {
  return prisma.usuario.findFirst({
    where: {
      OR: [
        { id_persona: Number(id_persona) },
        { nombre_usuario },
      ],
    },
  });
};

// Busca un usuario para iniciar sesión por email o nombre de usuario.
export const findUserForLogin = (identificador) => {
  return prisma.usuario.findFirst({
    where: {
      OR: [
        { nombre_usuario: identificador },
        { persona: { email: identificador } },
      ],
    },
    include: relacionesUsuario,
  });
};

// Registra un usuario.
export const createUser = (data) => {
  return prisma.usuario.create({
    data,
    include: relacionesUsuario,
  });
};

// Actualiza el último acceso.
export const updateLastAccess = (id) => {
  return prisma.usuario.update({
    where: { id_usuario: id },
    data: { ultimo_acceso: new Date() },
  });
};

// Busca si un email pertenece a otra persona.
export const findEmailInUse = (email, id_persona) => {
  return prisma.persona.findFirst({
    where: {
      email,
      NOT: { id_persona },
    },
  });
};

// Busca si un nombre de usuario pertenece a otro usuario.
export const findUsernameInUse = (nombre_usuario, id_usuario) => {
  return prisma.usuario.findFirst({
    where: {
      nombre_usuario,
      NOT: { id_usuario },
    },
  });
};

// Operaciones transaccionales para actualizar usuarios y roles.
export const transaction = (callback) => {
  return prisma.$transaction(async (tx) => {
    const transactionRepository = {
      updateUser: (id, data) =>
        tx.usuario.update({
          where: { id_usuario: id },
          data,
        }),

      updatePersona: (id, data) =>
        tx.persona.update({
          where: { id_persona: id },
          data,
        }),

      // Da de baja los roles activos del usuario.
      deactivateUserRoles: (id, fecha) =>
        tx.usuario_rol.updateMany({
          where: {
            id_usuario: id,
            fecha_baja: null,
          },
          data: {
            fecha_baja: fecha,
          },
        }),

      // Busca una relación entre usuario y rol.
      findUserRole: (id_usuario, id_rol) =>
        tx.usuario_rol.findUnique({
          where: {
            id_usuario_id_rol: {
              id_usuario,
              id_rol,
            },
          },
        }),

      // Busca el último rol dado de baja que todavía esté activo.
      findLastInactiveUserRole: (id_usuario) =>
        tx.usuario_rol.findFirst({
          where: {
            id_usuario,
            fecha_baja: { not: null },
            rol: {
              is: {
                estado_rol: "ACTIVO",
                fecha_baja: null,
              },
            },
          },
          orderBy: {
            fecha_baja: "desc",
          },
        }),

      // Reactiva una relación anterior.
      reactivateUserRole: (id_usuario, id_rol, fecha) =>
        tx.usuario_rol.update({
          where: {
            id_usuario_id_rol: {
              id_usuario,
              id_rol,
            },
          },
          data: {
            fecha_alta: fecha,
            fecha_baja: null,
          },
        }),

      // Crea una relación nueva.
      createUserRole: (data) =>
        tx.usuario_rol.create({
          data,
        }),
    };

    return callback(transactionRepository);
  });
};

// Obtiene nuevamente el usuario actualizado.
export const findUpdatedUser = (id) => {
  return prisma.usuario.findUnique({
    where: { id_usuario: id },
    include: relacionesUsuario,
  });
};

// Da de baja un usuario y sus roles activos en una transacción.
export const deactivateUser = (id, fecha) => {
  return prisma.$transaction(async (tx) => {
    await tx.usuario.update({
      where: { id_usuario: id },
      data: {
        estado_usuario: "INACTIVO",
        fecha_baja: fecha,
      },
    });

    await tx.usuario_rol.updateMany({
      where: {
        id_usuario: id,
        fecha_baja: null,
      },
      data: {
        fecha_baja: fecha,
      },
    });
  });
};
