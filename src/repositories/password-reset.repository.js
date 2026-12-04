
import { prisma } from "../db.js";

// Busca un usuario activo mediante el correo asociado a su persona.
export const findActiveUserByEmail = (email) => {
  return prisma.usuario.findFirst({
    where: {
      estado_usuario: "ACTIVO",
      persona: {
        is: {
          email,
        },
      },
    },
    include: {
      persona: true,
    },
  });
};

// Invalida los tokens anteriores que todavía no fueron utilizados.
export const invalidateActiveResetTokens = (id_usuario) => {
  return prisma.password_reset_token.updateMany({
    where: {
      id_usuario,
      fecha_uso: null,
    },
    data: {
      fecha_uso: new Date(),
    },
  });
};

// Guarda el hash del nuevo token.
export const createResetToken = (data) => {
  return prisma.password_reset_token.create({
    data,
  });
};

// Busca un token que exista, no haya sido utilizado y no esté vencido.
export const findValidResetToken = (token_hash, now) => {
  return prisma.password_reset_token.findFirst({
    where: {
      token_hash,
      fecha_uso: null,
      fecha_expiracion: {
        gt: now,
      },
    },
    include: {
      usuario: true,
    },
  });
};

// Actualiza la contraseña y consume el token en una transacción.
export const updatePasswordAndConsumeToken = async (
  id_password_reset_token,
  id_usuario,
  password_hash
) => {
  return prisma.$transaction(async (tx) => {
    const tokenActualizado = await tx.password_reset_token.updateMany({
      where: {
        id_password_reset_token,
        id_usuario,
        fecha_uso: null,
        fecha_expiracion: {
          gt: new Date(),
        },
      },
      data: {
        fecha_uso: new Date(),
      },
    });

    if (tokenActualizado.count !== 1) {
      return false;
    }

    await tx.usuario.update({
      where: {
        id_usuario,
      },
      data: {
        password_hash,
      },
    });

    return true;
  });
};

// Invalida un token si ocurrió un error al enviar el correo.
export const invalidateResetTokenByHash = (token_hash) => {
  return prisma.password_reset_token.updateMany({
    where: {
      token_hash,
      fecha_uso: null,
    },
    data: {
      fecha_uso: new Date(),
    },
  });
};
