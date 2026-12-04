## Recuperación de Contraseñas

Se incorporó un sistema de recuperación y restablecimiento de contraseñas mediante correo electrónico, utilizando **Nodemailer y Gmail**.

### Funcionalidades implementadas

- **Solicitud de recuperación:** permite solicitar un enlace de recuperación mediante el correo electrónico asociado a la cuenta.
- **Generación de tokens:** el sistema genera tokens únicos y seguros para autorizar el restablecimiento de contraseñas.
- **Almacenamiento seguro:** los tokens se almacenan en la base de datos mediante su hash SHA-256, evitando guardar el token original.
- **Envío de correos electrónicos:** integración con Nodemailer para enviar automáticamente los enlaces de recuperación.
- **Vencimiento de tokens:** los enlaces tienen un período de validez limitado.
- **Uso único:** una vez utilizado, el token queda marcado como consumido y no puede volver a utilizarse.
- **Restablecimiento de contraseña:** permite establecer una nueva contraseña, almacenada mediante hash bcrypt.
- **Validaciones de seguridad:** se comprueba la validez, vigencia y estado de uso del token antes de permitir el cambio de contraseña.

### Tecnologías utilizadas

- Node.js
- Express
- Prisma ORM
- MySQL
- Nodemailer
- Gmail SMTP
- bcrypt
- Crypto (SHA-256)

### Configuración del entorno

Se incorporaron nuevas variables de entorno para configurar el servicio de correo y la dirección del frontend:

```env
EMAIL_USER=tu_correo@gmail.com
EMAIL_PASS=tu_contraseña_de_aplicacion
FRONTEND_URL=http://127.0.0.1:5500/Frontend-Parcial
```

Las credenciales deben configurarse localmente en el archivo `.env` y nunca deben subirse al repositorio.

### Base de datos

Se agregó el modelo `password_reset_token` mediante una nueva migración de Prisma.

Este modelo permite registrar:
- Usuario asociado al token.
- Hash del token.
- Fecha de creación.
- Fecha de expiración.
- Fecha de utilización.

También se incorporó la relación correspondiente con el modelo `usuario`.

### Resultado

El backend ahora permite gestionar el proceso completo de recuperación de contraseñas, desde la solicitud del correo electrónico hasta el restablecimiento seguro de las credenciales.
