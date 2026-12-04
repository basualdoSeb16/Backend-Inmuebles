-- CreateTable
CREATE TABLE `password_reset_token` (
    `id_password_reset_token` INTEGER NOT NULL AUTO_INCREMENT,
    `id_usuario` INTEGER NOT NULL,
    `token_hash` CHAR(64) NOT NULL,
    `fecha_creacion` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `fecha_expiracion` DATETIME(0) NOT NULL,
    `fecha_uso` DATETIME(0) NULL,

    UNIQUE INDEX `uq_password_reset_token_hash`(`token_hash`),
    INDEX `idx_password_reset_token_usuario`(`id_usuario`),
    INDEX `idx_password_reset_token_expiracion`(`fecha_expiracion`),
    PRIMARY KEY (`id_password_reset_token`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `password_reset_token` ADD CONSTRAINT `fk_password_reset_token_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;
