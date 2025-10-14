-- CreateTable
CREATE TABLE `usuarios` (
    `idUsuarios` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(45) NULL,
    `apellido` VARCHAR(45) NULL,
    `correo` VARCHAR(45) NULL,

    PRIMARY KEY (`idUsuarios`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
