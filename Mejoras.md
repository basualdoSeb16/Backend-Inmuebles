# Backend – Sistema de Gestión de Alquileres

## Descripción general

Este proyecto corresponde al backend de un Sistema de Gestión de Alquileres de Inmuebles, desarrollado como parte del proyecto académico de la Tecnicatura en Programación de la UTN FRT.

Su objetivo es proporcionar una API REST que permita administrar inmuebles, clientes, propietarios, domicilios, alquileres, pagos y usuarios, garantizando la integridad de los datos y el acceso a las operaciones según los permisos de cada usuario.

El backend centraliza las reglas de negocio, la autenticación, la autorización y la comunicación con la base de datos.

## Tecnologías utilizadas

- **Node.js:** entorno de ejecución de JavaScript.
- **Express:** framework para desarrollar la API REST.
- **Prisma ORM:** herramienta para interactuar con la base de datos.
- **MySQL:** sistema de gestión de base de datos.
- **JWT (JSON Web Token):** autenticación mediante tokens.
- **bcrypt:** protección de contraseñas mediante hashing.
- **dotenv:** administración de variables de entorno.
- **Nodemon:** reinicio automático del servidor durante el desarrollo.
- **JavaScript ES Modules:** organización del código mediante módulos.

## Arquitectura del proyecto

Se implementó una separación de responsabilidades mediante una arquitectura basada en controladores, servicios y repositorios.

### Capas de la aplicación

- **Routes:** definen los endpoints y los middlewares correspondientes.
- **Controllers:** reciben las solicitudes HTTP, procesan los parámetros y devuelven las respuestas.
- **Services:** contienen las reglas de negocio y validaciones propias de cada operación.
- **Repositories:** centralizan las consultas y operaciones sobre la base de datos mediante Prisma.
- **Middleware:** controla la autenticación, autorización y validación de datos.
- **Validators:** contienen validaciones específicas para las entidades.
- **Utils:** agrupan funciones auxiliares y herramientas reutilizables.
- **Prisma:** contiene el esquema de datos y las migraciones.

Esta organización permite mantener el código más ordenado, reutilizable y fácil de mantener.

## Módulos del sistema

La API cuenta con los siguientes módulos:

### 1. Usuarios y autenticación

- Inicio de sesión mediante usuario o correo electrónico.
- Autenticación utilizando JWT.
- Contraseñas almacenadas mediante hashing.
- Actualización de la fecha y hora del último acceso.
- Consulta y administración de usuarios.
- Activación e inactivación de cuentas.
- Control de estados de usuario: ACTIVO, INACTIVO y BLOQUEADO.

### 2. Roles y permisos

Se implementó un sistema de autorización basado en permisos específicos.

El sistema utiliza las entidades:

- Usuario.
- Usuario_Rol.
- Rol.
- Rol_Permiso.
- Permiso.

Esto permite asignar roles a los usuarios y relacionar cada rol con los permisos correspondientes.

Los permisos se identifican mediante códigos específicos, por ejemplo:

- `USUARIOS_GESTIONAR`
- `SEGURIDAD_GESTIONAR`
- `INMUEBLES_CONSULTAR`
- `INMUEBLES_CREAR`
- `INMUEBLES_EDITAR`
- `INMUEBLES_ELIMINAR`
- `DOMICILIOS_CONSULTAR`
- `DOMICILIOS_CREAR`
- `DOMICILIOS_EDITAR`
- `DOMICILIOS_ELIMINAR`

Se utilizan middlewares para verificar que el usuario autenticado tenga autorización para ejecutar cada operación.

### 3. Personas, clientes y propietarios

Se implementó la gestión de personas físicas y jurídicas.

El sistema permite:

- Registrar personas.
- Administrar datos personales y de contacto.
- Gestionar documentos de identidad.
- Asociar domicilios.
- Registrar clientes.
- Registrar propietarios.
- Consultar y modificar información.
- Realizar bajas lógicas cuando corresponde.

### 4. Domicilios

Permite administrar los domicilios asociados a las personas y los inmuebles.

Incluye:

- Alta de domicilios.
- Consulta de registros.
- Modificación de información.
- Baja lógica.
- Reactivación de domicilios inactivos.
- Validación de domicilios activos antes de utilizarlos en operaciones que lo requieren.

### 5. Inmuebles

Permite administrar los inmuebles disponibles para alquiler.

Incluye:

- Registro de inmuebles.
- Asociación con propietarios y domicilios.
- Consulta de inmuebles.
- Modificación de información.
- Baja lógica.
- Reactivación de inmuebles.
- Control de disponibilidad.
- Validación de relaciones con propietarios y domicilios activos.

Los estados contemplados incluyen:

- DISPONIBLE.
- ALQUILADO.
- RESERVADO.
- INACTIVO.

El estado del inmueble se administra desde las reglas de negocio del backend, evitando que se modifique libremente desde los datos enviados por el cliente.

### 6. Alquileres

Permite gestionar los contratos y operaciones de alquiler.

Incluye:

- Registro de alquileres.
- Asociación con inmuebles y clientes.
- Definición de fechas de inicio y finalización.
- Registro del monto acordado.
- Selección de moneda y frecuencia de pago.
- Consulta y modificación de alquileres.
- Control de estados.
- Validación de alquileres duplicados activos.

Los estados contemplados son:

- PENDIENTE.
- VIGENTE.
- FINALIZADO.
- CANCELADO.

También se implementó la actualización automática del estado del inmueble según el estado del alquiler:

| Estado del alquiler | Estado del inmueble |
|---|---|
| PENDIENTE | RESERVADO |
| VIGENTE | ALQUILADO |
| FINALIZADO | DISPONIBLE |
| CANCELADO | DISPONIBLE |

El sistema impide registrar alquileres activos duplicados para un mismo inmueble.

### 7. Pagos y detalles de pago

Se mejoró la gestión de pagos para permitir registrar múltiples abonos asociados a un mismo pago.

El sistema contempla:

- Registro de pagos asociados a alquileres.
- Asociación de métodos de pago.
- Registro de importes.
- Registro de fechas de vencimiento.
- Consulta de pagos.
- Modificación de información permitida.
- Registro de múltiples detalles de pago.
- Control de saldos pendientes.
- Actualización del estado del pago según los importes abonados.

Los estados contemplados incluyen:

- PARCIAL.
- PAGADO.
- ANULADO.

#### Funcionamiento de los pagos parciales

Un alquiler puede tener un pago asociado y ese pago puede recibir múltiples abonos mediante la entidad `detalle_pago`.

Cada detalle permite registrar:

- Método de pago.
- Importe abonado.
- Descripción.
- Referencia de operación.

Se incorporaron controles para:

- Evitar abonos con importes inválidos.
- Impedir que los abonos superen el saldo pendiente.
- Evitar agregar detalles a pagos anulados.
- Actualizar el estado del pago según el monto acumulado.
- Mantener la integridad de las operaciones mediante transacciones.

### 8. Métodos de pago

Se incorporó la administración y consulta de métodos de pago para que puedan utilizarse al registrar pagos y sus respectivos abonos.

Los métodos se consultan desde el endpoint correspondiente y se contemplan sus estados de actividad.

## Seguridad y autorización

Se implementó un esquema de seguridad compuesto por autenticación y autorización.

### Autenticación

- Inicio de sesión mediante credenciales.
- Generación de tokens JWT.
- Verificación del token en rutas protegidas.
- Exclusión de los hashes de contraseña de las respuestas destinadas al cliente.
- Control del estado de las cuentas.

### Autorización

Se utiliza un middleware de permisos para verificar las operaciones habilitadas para cada usuario.

Los roles principales son:

| Rol | Acceso |
|---|---|
| Superadmin | Acceso completo a todos los módulos y a la administración de seguridad. |
| Gerente | Gestión de los módulos operativos, sin administración de usuarios, roles ni permisos. |
| Empleado | Acceso operativo limitado a clientes, alquileres, pagos y consulta de inmuebles. |

Los permisos se verifican en el backend, por lo que las restricciones no dependen únicamente de los elementos visibles en el frontend.

## Reglas de negocio y validaciones

Se incorporaron controles para preservar la integridad de la información y evitar operaciones inconsistentes.

Entre ellos:

- Validación de campos obligatorios.
- Validación de identificadores.
- Verificación de relaciones entre entidades.
- Control de registros activos e inactivos.
- Restricción de operaciones según permisos.
- Prevención de alquileres duplicados activos.
- Control de disponibilidad de inmuebles.
- Prevención de eliminación lógica de inmuebles con alquileres pendientes o vigentes.
- Control de pagos parciales y saldos pendientes.
- Uso de transacciones para operaciones relacionadas que deben mantenerse consistentes.

## Bajas lógicas y reactivación

Se implementó la baja lógica en las entidades correspondientes para conservar los registros históricos y evitar eliminaciones físicas innecesarias.

En los módulos que cuentan con esta funcionalidad, los registros pueden pasar a estado INACTIVO y, cuando está permitido, pueden reactivarse.

Para inmuebles y domicilios se incorporaron endpoints específicos de reactivación:

- `POST /api/inmuebles/:id/reactivar`
- `POST /api/domicilios/:id/reactivar`

La posibilidad de realizar estas operaciones depende de los permisos asignados al usuario.

## Migraciones y base de datos

La aplicación utiliza Prisma para definir el modelo de datos y administrar la estructura de la base de datos.

La base de datos de desarrollo se denomina `alquileres_db`.

Las migraciones permiten mantener un historial de los cambios estructurales y facilitar la sincronización del esquema.

La configuración de conexión se realiza mediante variables de entorno.

## Estructura general del proyecto

```text
Backend-Parcial/
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── src/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── routes/
│   ├── middleware/
│   ├── validators/
│   ├── utils/
│   ├── db.js
│   └── index.js
│
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Configuración e instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/basualdoSeb16/Backend-Inmuebles.git
```

### 2. Ingresar a la carpeta

```bash
cd Backend-Parcial
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar las variables de entorno

Crear un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`.

Las variables necesarias incluyen:

```env
DATABASE_HOST=127.0.0.1
DATABASE_PORT=3306
DATABASE_USER=tu_usuario
DATABASE_PASSWORD=tu_contraseña
DATABASE_NAME=alquileres_db

JWT_SECRET=tu_clave_secreta

PORT=3000
NODE_ENV=development
```

**Importante:** el archivo `.env` contiene información privada y no debe subirse al repositorio.

### 5. Preparar la base de datos

Verificar que MySQL esté iniciado y que la base de datos esté creada.

Aplicar las migraciones correspondientes:

```bash
npx prisma migrate deploy
```

### 6. Iniciar el servidor

```bash
npm run dev
```

El servidor se ejecuta en el puerto 3000, salvo que se configure otro mediante la variable `PORT`.

## Endpoints principales

La API utiliza el prefijo `/api`.

| Módulo | Endpoint |
|---|---|
| Autenticación | `/api/auth/login` |
| Usuarios | `/api/user` |
| Inmuebles | `/api/inmuebles` |
| Clientes | `/api/clientes` |
| Propietarios | `/api/propietarios` |
| Domicilios | `/api/domicilios` |
| Alquileres | `/api/alquileres` |
| Pagos | `/api/pagos` |
| Métodos de pago | `/api/metodos-pago` |
| Roles | `/api/roles` |
| Permisos | `/api/permisos` |

Los endpoints específicos pueden requerir autenticación y permisos según la operación.

## Pruebas de la API

Las pruebas de los endpoints se realizan utilizando archivos `.http` desde la extensión REST Client de Visual Studio Code.

Este método permite probar:

- Inicio de sesión.
- Consultas de registros.
- Altas y modificaciones.
- Bajas lógicas y reactivaciones.
- Restricciones por roles y permisos.
- Registro de alquileres.
- Registro de pagos y múltiples abonos.
- Validaciones de reglas de negocio.

También se verifican las respuestas de acceso permitido y acceso denegado para los diferentes roles.

## Objetivo de las mejoras

Las mejoras realizadas tienen como finalidad lograr un backend más organizado, seguro y consistente.

Se trabajó especialmente en:

- Refactorización progresiva hacia una arquitectura de controladores, servicios y repositorios.
- Centralización de las reglas de negocio.
- Implementación de permisos específicos por operación.
- Fortalecimiento de la autenticación y autorización.
- Validación de relaciones entre entidades.
- Gestión de bajas lógicas y reactivaciones.
- Control de estados de inmuebles y alquileres.
- Implementación de pagos parciales mediante múltiples detalles de pago.
- Uso de transacciones para proteger la integridad de las operaciones.

El resultado es una API REST organizada por módulos, con responsabilidades separadas y reglas de negocio centralizadas, preparada para trabajar en conjunto con el frontend del Sistema de Gestión de Alquileres.
