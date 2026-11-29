# Sistema Web de Gestión de Alquileres

## Descripción del proyecto

El Sistema Web de Gestión de Alquileres es una aplicación desarrollada para administrar de manera centralizada la información relacionada con inmuebles, clientes, propietarios, alquileres y pagos.

El sistema permite organizar y consultar la información, registrar operaciones y controlar el acceso de los usuarios según sus roles y permisos.

Está pensado para ser utilizado internamente por personal autorizado de la empresa.

## Tecnologías utilizadas

- **Node.js:** entorno de ejecución de JavaScript.
- **Express.js:** framework utilizado para desarrollar la API REST.
- **MySQL:** sistema de gestión de bases de datos relacionales.
- **MySQL Workbench:** herramienta para administrar la base de datos.
- **Prisma ORM:** herramienta para interactuar con la base de datos desde JavaScript.
- **JWT (JSON Web Token):** mecanismo utilizado para la autenticación.
- **bcrypt:** biblioteca utilizada para proteger las contraseñas mediante hash.
- **Express Validator:** herramienta para validar los datos recibidos.
- **CORS:** mecanismo para controlar las solicitudes entre diferentes orígenes.
- **dotenv:** herramienta para administrar variables de entorno.

## Funcionalidades principales

### Gestión de usuarios

- Registro de usuarios.
- Consulta de usuarios.
- Modificación de datos.
- Baja lógica de usuarios.
- Autenticación mediante nombre de usuario y contraseña.

### Gestión de roles y permisos

El sistema utiliza un control de acceso basado en roles y permisos.

Los roles principales son:

- **Superadmin:** cuenta con acceso completo a las funcionalidades administrativas y de seguridad.
- **Gerente:** puede gestionar clientes, propietarios, inmuebles, alquileres, pagos y domicilios, además de consultar reportes.
- **Empleado:** puede consultar inmuebles y trabajar con clientes, alquileres y pagos, según los permisos asignados.

La administración de usuarios, roles y permisos está restringida al Superadmin.

### Gestión de inmuebles

- Registrar inmuebles.
- Consultar inmuebles.
- Modificar información.
- Realizar bajas lógicas.
- Relacionar inmuebles con propietarios y domicilios.

### Gestión de clientes y propietarios

- Registrar clientes y propietarios.
- Consultar información.
- Modificar datos.
- Realizar bajas lógicas respetando las relaciones existentes.

### Gestión de alquileres

- Registrar alquileres.
- Consultar alquileres.
- Modificar información.
- Administrar estados del alquiler.
- Anular alquileres según los permisos correspondientes.

### Gestión de pagos

- Registrar pagos.
- Consultar pagos.
- Administrar detalles y métodos de pago.
- Controlar estados de los pagos.

## Base de datos

La aplicación utiliza MySQL y cuenta con las siguientes tablas principales:

- PERSONA
- DOMICILIO
- CLIENTE
- PROPIETARIO
- INMUEBLE
- ALQUILER
- PAGO
- DETALLE_PAGO
- METODO_PAGO
- USUARIO
- USUARIO_ROL
- ROL
- ROL_PERMISO
- PERMISO

La estructura de la base de datos se administra mediante Prisma ORM.

## Requisitos previos

Para ejecutar el proyecto se necesita:

- Node.js y npm.
- MySQL Server.
- MySQL Workbench (opcional, para administrar la base de datos).
- Git.

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/basualdoSeb16/Backend-Inmuebles.git
```

Ingresar a la carpeta:

```bash
cd Backend-Inmuebles
```

### 2. Instalar las dependencias

```bash
npm install
```

### 3. Configurar las variables de entorno

Crear un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`.

Completar las variables con los datos de conexión de MySQL y configurar una clave secreta propia para JWT.

No compartir ni subir el archivo `.env` al repositorio.

### 4. Configurar la base de datos

Crear una base de datos llamada `alquileres_db` en MySQL.

Para crear la estructura desde cero, ejecutar:

```bash
npx prisma migrate deploy
```

Este comando aplica las migraciones disponibles en el proyecto.

Si se trabaja con una base de datos que ya contiene las tablas y fue registrada mediante el baseline inicial, no se debe volver a ejecutar la migración inicial sobre ella.

### 5. Generar Prisma Client

```bash
npx prisma generate
```

### 6. Iniciar el servidor

```bash
npm run dev
```

El servidor se ejecuta utilizando el puerto configurado en el archivo `.env` (por defecto, 3000).

## Estructura del proyecto

```text
Backend-Inmuebles/
│
├── prisma/
│   ├── migrations/
│   │   └── 0_init/
│   │       └── migration.sql
│   └── schema.prisma
│
├── src/
│   ├── controllers/
│   ├── db.js
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── validators/
│   └── index.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── prisma.config.ts
```

## Migraciones

Las migraciones permiten mantener sincronizada la estructura de la base de datos con el esquema definido en Prisma.

Para consultar su estado:

```bash
npx prisma migrate status
```

Para aplicar migraciones pendientes:

```bash
npx prisma migrate deploy
```

## Autoría

Proyecto académico desarrollado para la gestión de alquileres.