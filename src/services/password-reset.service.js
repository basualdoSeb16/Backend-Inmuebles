
import crypto from "crypto";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";

import {
  findActiveUserByEmail,
  invalidateActiveResetTokens,
  createResetToken,
  findValidResetToken,
  updatePasswordAndConsumeToken,
  invalidateResetTokenByHash,
} from "../repositories/password-reset.repository.js";

const SALT_ROUNDS = 10;
const TOKEN_EXPIRATION_MINUTES = 30;

const mensajeSolicitud =
  "Si el correo está registrado, recibirás un enlace para recuperar tu contraseña.";

const crearError = (mensaje, statusCode) => {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  return error;
};

const enviarCorreoRecuperacion = async (email, token) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw crearError(
      "No está configurada la cuenta de correo del servidor",
      500
    );
  }

  if (!process.env.FRONTEND_URL) {
    throw crearError(
      "No está configurada la dirección del frontend",
      500
    );
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const urlRecuperacion =
    `${process.env.FRONTEND_URL.replace(/\/$/, "")}` +
    `/pages/reset-password.html?token=${encodeURIComponent(token)}`;

  await transporter.sendMail({
    from: `"Sistema de Alquileres" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Recuperación de contraseña",
    text: `Recibimos una solicitud para recuperar tu contraseña.

Ingresá al siguiente enlace para establecer una nueva contraseña:
${urlRecuperacion}

El enlace vence en ${TOKEN_EXPIRATION_MINUTES} minutos y solo puede utilizarse una vez.

Si no solicitaste esta recuperación, podés ignorar este correo.`,
    html: `
      <h2>Recuperación de contraseña</h2>
      <p>Recibimos una solicitud para recuperar tu contraseña.</p>
      <p>
        <a href="${urlRecuperacion}">
          Recuperar contraseña
        </a>
      </p>
      <p>El enlace vence en ${TOKEN_EXPIRATION_MINUTES} minutos y solo puede utilizarse una vez.</p>
      <p>Si no solicitaste esta recuperación, podés ignorar este correo.</p>
    `,
  });
};

// POST /api/auth/forgot-password
export const forgotPasswordService = async (emailIngresado) => {
  const email = emailIngresado.trim().toLowerCase();

  const usuario = await findActiveUserByEmail(email);

  // La respuesta es la misma aunque el correo no esté registrado.
  if (!usuario || !usuario.persona?.email) {
    return { mensaje: mensajeSolicitud };
  }

  const token = crypto.randomBytes(32).toString("hex");
  const token_hash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const fecha_expiracion = new Date(
    Date.now() + TOKEN_EXPIRATION_MINUTES * 60 * 1000
  );

  await invalidateActiveResetTokens(usuario.id_usuario);

  await createResetToken({
    id_usuario: usuario.id_usuario,
    token_hash,
    fecha_expiracion,
  });

  try {
    await enviarCorreoRecuperacion(usuario.persona.email, token);
  } catch (error) {
    await invalidateResetTokenByHash(token_hash);
    throw error;
  }

  return { mensaje: mensajeSolicitud };
};

// POST /api/auth/reset-password
export const resetPasswordService = async (token, nuevaPassword) => {
  const token_hash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const registro = await findValidResetToken(token_hash, new Date());

  if (!registro || registro.usuario.estado_usuario !== "ACTIVO") {
    throw crearError(
      "El enlace de recuperación es inválido o venció",
      400
    );
  }

  const password_hash = await bcrypt.hash(
    nuevaPassword,
    SALT_ROUNDS
  );

  const actualizado = await updatePasswordAndConsumeToken(
    registro.id_password_reset_token,
    registro.id_usuario,
    password_hash
  );

  if (!actualizado) {
    throw crearError(
      "El enlace de recuperación es inválido o venció",
      400
    );
  }

  return {
    mensaje: "La contraseña se actualizó correctamente",
  };
};
