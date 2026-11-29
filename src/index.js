
import "dotenv/config";

import express from "express";
import cors from "cors";

import userRoutes from "./routes/user.routes.js";
import inmuebleRoutes from "./routes/inmuebles.routes.js";
import clienteRoutes from "./routes/clientes.routes.js";
import propietarioRoutes from "./routes/propietarios.routes.js";
import alquilerRoutes from "./routes/alquileres.routes.js";
import pagoRoutes from "./routes/pagos.routes.js";
import rolRoutes from "./routes/roles.routes.js";
import permisoRoutes from "./routes/permisos.routes.js";
import domicilioRoutes from "./routes/domicilios.routes.js";

const app = express();

// Middlewares generales.
app.use(cors());
app.use(express.json());

// Rutas de la API.
app.use("/api", userRoutes);
app.use("/api", inmuebleRoutes);
app.use("/api", clienteRoutes);
app.use("/api", propietarioRoutes);
app.use("/api", alquilerRoutes);
app.use("/api", pagoRoutes);
app.use("/api", rolRoutes);
app.use("/api", permisoRoutes);
app.use("/api", domicilioRoutes);

// Ruta para endpoints inexistentes.
app.use((req, res) => {
  res.status(404).json({
    error: "La ruta solicitada no existe",
  });
});

// Middleware general de manejo de errores.
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = 500;
  let message = "Error interno del servidor";

  // Errores personalizados de la aplicación.
  if (err.statusCode) {
    statusCode = err.statusCode;
    message = err.message;
  }

  // Errores conocidos de Prisma.
  if (err.code === "P2002") {
    statusCode = 409;
    message = "Ya existe un registro con esos datos";
  }

  if (err.code === "P2003") {
    statusCode = 409;
    message = "No se puede realizar la operación por una relación existente";
  }

  if (err.code === "P2025") {
    statusCode = 404;
    message = "No se encontró el registro solicitado";
  }

  // Validar que el código HTTP sea correcto.
  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
    message = "Error interno del servidor";
  }

  // Registrar los errores internos en el servidor.
  if (statusCode >= 500) {
    console.error("Error interno del servidor:", err);
  }

  // No exponer detalles internos en producción.
  if (
    statusCode >= 500 &&
    process.env.NODE_ENV === "production"
  ) {
    message = "Error interno del servidor";
  }

  res.status(statusCode).json({
    error: message,
  });
});

// Iniciar servidor.
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor iniciado en el puerto ${PORT}`);
});
