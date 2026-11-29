-- CreateTable
CREATE TABLE `alquiler` (
    `id_alquiler` INTEGER NOT NULL AUTO_INCREMENT,
    `id_inmueble` INTEGER NOT NULL,
    `id_cliente` INTEGER NOT NULL,
    `id_usuario` INTEGER NOT NULL,
    `fecha_registro` DATE NOT NULL,
    `fecha_inicio` DATE NOT NULL,
    `fecha_fin` DATE NULL,
    `fecha_reserva` DATE NULL,
    `fecha_cancelacion` DATE NULL,
    `monto_acordado` DECIMAL(12, 2) NOT NULL,
    `moneda` ENUM('ARS', 'USD') NOT NULL DEFAULT 'ARS',
    `frecuencia_pago` ENUM('MENSUAL', 'QUINCENAL', 'SEMANAL', 'DIARIA') NOT NULL DEFAULT 'MENSUAL',
    `estado_alquiler` ENUM('PENDIENTE', 'VIGENTE', 'FINALIZADO', 'CANCELADO') NOT NULL DEFAULT 'PENDIENTE',
    `observaciones` VARCHAR(500) NULL,

    INDEX `fk_alquiler_usuario`(`id_usuario`),
    INDEX `idx_alquiler_cliente`(`id_cliente`),
    INDEX `idx_alquiler_estado`(`estado_alquiler`),
    INDEX `idx_alquiler_inmueble`(`id_inmueble`),
    PRIMARY KEY (`id_alquiler`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cliente` (
    `id_cliente` INTEGER NOT NULL AUTO_INCREMENT,
    `id_persona` INTEGER NOT NULL,
    `fecha_alta` DATE NOT NULL,
    `fecha_baja` DATE NULL,
    `estado_cliente` ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO',

    UNIQUE INDEX `uq_cliente_persona`(`id_persona`),
    PRIMARY KEY (`id_cliente`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `detalle_pago` (
    `id_detalle_pago` INTEGER NOT NULL AUTO_INCREMENT,
    `id_pago` INTEGER NOT NULL,
    `id_metodo_pago` INTEGER NOT NULL,
    `monto` DECIMAL(12, 2) NOT NULL,
    `descripcion` VARCHAR(255) NULL,
    `referencia_operacion` VARCHAR(100) NULL,

    INDEX `fk_detalle_pago_metodo`(`id_metodo_pago`),
    INDEX `idx_detalle_pago_pago`(`id_pago`),
    PRIMARY KEY (`id_detalle_pago`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `domicilio` (
    `id_domicilio` INTEGER NOT NULL AUTO_INCREMENT,
    `id_persona` INTEGER NOT NULL,
    `tipo_domicilio` ENUM('PARTICULAR', 'LEGAL', 'COMERCIAL', 'OTRO') NOT NULL,
    `calle` VARCHAR(120) NOT NULL,
    `numero` VARCHAR(20) NULL,
    `piso` VARCHAR(10) NULL,
    `departamento` VARCHAR(10) NULL,
    `localidad` VARCHAR(100) NOT NULL,
    `provincia` VARCHAR(100) NOT NULL,
    `codigo_postal` VARCHAR(15) NULL,
    `referencia` VARCHAR(255) NULL,
    `fecha_desde` DATE NULL,
    `fecha_hasta` DATE NULL,
    `fecha_alta` DATE NOT NULL,
    `fecha_baja` DATE NULL,
    `estado_domicilio` ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO',

    INDEX `idx_domicilio_persona`(`id_persona`),
    PRIMARY KEY (`id_domicilio`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inmueble` (
    `id_inmueble` INTEGER NOT NULL AUTO_INCREMENT,
    `id_domicilio` INTEGER NOT NULL,
    `id_propietario` INTEGER NOT NULL,
    `tipo_inmueble` ENUM('CASA', 'DEPARTAMENTO', 'LOCAL', 'OFICINA', 'TERRENO', 'OTRO') NOT NULL,
    `descripcion` TEXT NULL,
    `superficie` DECIMAL(10, 2) NULL,
    `cantidad_ambientes` INTEGER NULL,
    `cantidad_dormitorios` INTEGER NULL,
    `cantidad_banios` INTEGER NULL,
    `precio` DECIMAL(12, 2) NOT NULL,
    `moneda` ENUM('ARS', 'USD') NOT NULL DEFAULT 'ARS',
    `fecha_ingreso` DATE NOT NULL,
    `fecha_baja` DATE NULL,
    `estado_inmueble` ENUM('DISPONIBLE', 'ALQUILADO', 'RESERVADO', 'INACTIVO') NOT NULL DEFAULT 'DISPONIBLE',

    INDEX `fk_inmueble_domicilio`(`id_domicilio`),
    INDEX `idx_inmueble_estado`(`estado_inmueble`),
    INDEX `idx_inmueble_propietario`(`id_propietario`),
    PRIMARY KEY (`id_inmueble`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `metodo_pago` (
    `id_metodo_pago` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_metodo` VARCHAR(80) NOT NULL,
    `descripcion` VARCHAR(255) NULL,
    `estado_metodo` ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO',

    UNIQUE INDEX `uq_metodo_pago_nombre`(`nombre_metodo`),
    PRIMARY KEY (`id_metodo_pago`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pago` (
    `id_pago` INTEGER NOT NULL AUTO_INCREMENT,
    `id_alquiler` INTEGER NOT NULL,
    `monto_total` DECIMAL(12, 2) NOT NULL,
    `fecha_pago` DATE NULL,
    `fecha_vencimiento` DATE NULL,
    `estado_pago` ENUM('PENDIENTE', 'PAGADO', 'PARCIAL', 'VENCIDO', 'ANULADO') NOT NULL DEFAULT 'PENDIENTE',
    `observaciones` VARCHAR(500) NULL,

    INDEX `idx_pago_alquiler`(`id_alquiler`),
    INDEX `idx_pago_estado`(`estado_pago`),
    PRIMARY KEY (`id_pago`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `permiso` (
    `id_permiso` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_permiso` VARCHAR(80) NOT NULL,
    `descripcion` VARCHAR(255) NULL,
    `modulo` VARCHAR(80) NULL,
    `accion` VARCHAR(80) NULL,
    `fecha_alta` DATE NOT NULL,
    `fecha_baja` DATE NULL,
    `estado_permiso` ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO',

    UNIQUE INDEX `uq_permiso_nombre`(`nombre_permiso`),
    PRIMARY KEY (`id_permiso`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `persona` (
    `id_persona` INTEGER NOT NULL AUTO_INCREMENT,
    `tipo_persona` ENUM('FISICA', 'JURIDICA') NOT NULL,
    `tipo_documento` ENUM('DNI', 'CUIT', 'CUIL', 'PASAPORTE', 'OTRO') NOT NULL,
    `nro_documento` VARCHAR(20) NOT NULL,
    `nombres` VARCHAR(100) NULL,
    `apellidos` VARCHAR(100) NULL,
    `razon_social` VARCHAR(150) NULL,
    `fecha_nacimiento` DATE NULL,
    `telefono` VARCHAR(30) NULL,
    `email` VARCHAR(150) NULL,
    `fecha_alta` DATE NOT NULL,
    `fecha_baja` DATE NULL,
    `fecha_actualizacion` DATE NULL,
    `estado_persona` ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO',

    UNIQUE INDEX `uq_persona_documento`(`nro_documento`),
    UNIQUE INDEX `uq_persona_email`(`email`),
    PRIMARY KEY (`id_persona`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `propietario` (
    `id_propietario` INTEGER NOT NULL AUTO_INCREMENT,
    `id_persona` INTEGER NOT NULL,
    `fecha_alta` DATE NOT NULL,
    `fecha_baja` DATE NULL,
    `observaciones` VARCHAR(500) NULL,
    `estado_propietario` ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO',

    UNIQUE INDEX `uq_propietario_persona`(`id_persona`),
    PRIMARY KEY (`id_propietario`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rol` (
    `id_rol` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_rol` VARCHAR(60) NOT NULL,
    `descripcion` VARCHAR(255) NULL,
    `fecha_alta` DATE NOT NULL,
    `fecha_baja` DATE NULL,
    `estado_rol` ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO',

    UNIQUE INDEX `uq_rol_nombre`(`nombre_rol`),
    PRIMARY KEY (`id_rol`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rol_permiso` (
    `id_rol` INTEGER NOT NULL,
    `id_permiso` INTEGER NOT NULL,
    `fecha_alta` DATE NOT NULL,
    `fecha_baja` DATE NULL,

    INDEX `fk_rol_permiso_permiso`(`id_permiso`),
    PRIMARY KEY (`id_rol`, `id_permiso`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuario` (
    `id_usuario` INTEGER NOT NULL AUTO_INCREMENT,
    `id_persona` INTEGER NOT NULL,
    `nombre_usuario` VARCHAR(60) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `fecha_alta` DATE NOT NULL,
    `fecha_baja` DATE NULL,
    `ultimo_acceso` DATETIME(0) NULL,
    `estado_usuario` ENUM('ACTIVO', 'INACTIVO', 'BLOQUEADO') NOT NULL DEFAULT 'ACTIVO',

    UNIQUE INDEX `uq_usuario_persona`(`id_persona`),
    UNIQUE INDEX `uq_usuario_nombre`(`nombre_usuario`),
    PRIMARY KEY (`id_usuario`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuario_rol` (
    `id_usuario` INTEGER NOT NULL,
    `id_rol` INTEGER NOT NULL,
    `fecha_alta` DATE NOT NULL,
    `fecha_baja` DATE NULL,

    INDEX `fk_usuario_rol_rol`(`id_rol`),
    PRIMARY KEY (`id_usuario`, `id_rol`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `alquiler` ADD CONSTRAINT `fk_alquiler_cliente` FOREIGN KEY (`id_cliente`) REFERENCES `cliente`(`id_cliente`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alquiler` ADD CONSTRAINT `fk_alquiler_inmueble` FOREIGN KEY (`id_inmueble`) REFERENCES `inmueble`(`id_inmueble`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alquiler` ADD CONSTRAINT `fk_alquiler_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cliente` ADD CONSTRAINT `fk_cliente_persona` FOREIGN KEY (`id_persona`) REFERENCES `persona`(`id_persona`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detalle_pago` ADD CONSTRAINT `fk_detalle_pago_metodo` FOREIGN KEY (`id_metodo_pago`) REFERENCES `metodo_pago`(`id_metodo_pago`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detalle_pago` ADD CONSTRAINT `fk_detalle_pago_pago` FOREIGN KEY (`id_pago`) REFERENCES `pago`(`id_pago`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `domicilio` ADD CONSTRAINT `fk_domicilio_persona` FOREIGN KEY (`id_persona`) REFERENCES `persona`(`id_persona`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inmueble` ADD CONSTRAINT `fk_inmueble_domicilio` FOREIGN KEY (`id_domicilio`) REFERENCES `domicilio`(`id_domicilio`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inmueble` ADD CONSTRAINT `fk_inmueble_propietario` FOREIGN KEY (`id_propietario`) REFERENCES `propietario`(`id_propietario`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pago` ADD CONSTRAINT `fk_pago_alquiler` FOREIGN KEY (`id_alquiler`) REFERENCES `alquiler`(`id_alquiler`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `propietario` ADD CONSTRAINT `fk_propietario_persona` FOREIGN KEY (`id_persona`) REFERENCES `persona`(`id_persona`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rol_permiso` ADD CONSTRAINT `fk_rol_permiso_permiso` FOREIGN KEY (`id_permiso`) REFERENCES `permiso`(`id_permiso`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rol_permiso` ADD CONSTRAINT `fk_rol_permiso_rol` FOREIGN KEY (`id_rol`) REFERENCES `rol`(`id_rol`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuario` ADD CONSTRAINT `fk_usuario_persona` FOREIGN KEY (`id_persona`) REFERENCES `persona`(`id_persona`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuario_rol` ADD CONSTRAINT `fk_usuario_rol_rol` FOREIGN KEY (`id_rol`) REFERENCES `rol`(`id_rol`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuario_rol` ADD CONSTRAINT `fk_usuario_rol_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE;
