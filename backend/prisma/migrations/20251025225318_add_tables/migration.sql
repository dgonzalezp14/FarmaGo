/*
  Warnings:

  - The primary key for the `usuarios` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `apellido` on the `usuarios` table. All the data in the column will be lost.
  - You are about to drop the column `correo` on the `usuarios` table. All the data in the column will be lost.
  - You are about to drop the column `idUsuarios` on the `usuarios` table. All the data in the column will be lost.
  - You are about to drop the column `nombre` on the `usuarios` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[CorreoUsuario]` on the table `usuarios` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `Contrasena` to the `usuarios` table without a default value. This is not possible if the table is not empty.
  - Added the required column `CorreoUsuario` to the `usuarios` table without a default value. This is not possible if the table is not empty.
  - Added the required column `UsuarioID` to the `usuarios` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `usuarios` DROP PRIMARY KEY,
    DROP COLUMN `apellido`,
    DROP COLUMN `correo`,
    DROP COLUMN `idUsuarios`,
    DROP COLUMN `nombre`,
    ADD COLUMN `Activo` BOOLEAN NULL,
    ADD COLUMN `Contrasena` VARCHAR(500) NOT NULL,
    ADD COLUMN `CorreoUsuario` VARCHAR(45) NOT NULL,
    ADD COLUMN `FechaCreacion` DATETIME(0) NULL,
    ADD COLUMN `TipoUsuarioID` INTEGER NULL,
    ADD COLUMN `UltimoLogin` DATETIME(0) NULL,
    ADD COLUMN `UsuarioID` INTEGER NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (`UsuarioID`);

-- CreateTable
CREATE TABLE `categorias` (
    `CategoriaID` INTEGER NOT NULL,
    `NombreCategoria` VARCHAR(50) NULL,
    `Imagen` MEDIUMBLOB NULL,
    `Activo` BOOLEAN NULL,

    PRIMARY KEY (`CategoriaID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `clientes` (
    `ClienteID` INTEGER NOT NULL AUTO_INCREMENT,
    `Nombres` VARCHAR(50) NULL,
    `Apellidos` VARCHAR(50) NULL,
    `Celular` VARCHAR(50) NULL,
    `Correo` VARCHAR(50) NULL,
    `Contraseña` LONGTEXT NULL,
    `LatitudDireccion_Default` DECIMAL(10, 7) NULL,
    `LongitudDireccion_Default` DECIMAL(10, 7) NULL,
    `LatitudDireccion_Actual` DECIMAL(10, 7) NULL,
    `LongitudDireccion_Actual` DECIMAL(10, 7) NULL,
    `FechaCreacion` DATETIME(0) NULL,
    `Activo` BOOLEAN NULL,
    `calle` VARCHAR(45) NULL,
    `colonia` VARCHAR(60) NULL,
    `avenida` VARCHAR(45) NULL,
    `numero_casa` VARCHAR(45) NULL,
    `departamento` VARCHAR(45) NULL,
    `zona` VARCHAR(45) NULL,
    `municipio` VARCHAR(45) NULL,

    UNIQUE INDEX `Correo_UNIQUE`(`Correo`),
    PRIMARY KEY (`ClienteID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `detallespedidos` (
    `DetallePedidoID` INTEGER NOT NULL AUTO_INCREMENT,
    `Cantidad` INTEGER NULL,
    `SubTotal` DECIMAL(6, 2) NULL,
    `CostoEnvio` DECIMAL(6, 2) NULL,
    `PedidoID` INTEGER NULL,
    `MenuID` INTEGER NULL,

    INDEX `MenuID`(`MenuID`),
    INDEX `pedidos_fk_idx`(`PedidoID`),
    PRIMARY KEY (`DetallePedidoID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `facturas` (
    `FacturaID` INTEGER NOT NULL,
    `Total` DECIMAL(6, 2) NULL,
    `FechaEmision` DATETIME(0) NULL,
    `DetallePedidoID` INTEGER NULL,
    `MetodoDePagoID` INTEGER NULL,

    INDEX `MetodoDePagoID`(`MetodoDePagoID`),
    INDEX `detallePedido_fk_idx`(`DetallePedidoID`),
    PRIMARY KEY (`FacturaID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menus` (
    `MenuID` INTEGER NOT NULL,
    `Precio` DECIMAL(6, 2) NULL,
    `Descripcion` VARCHAR(200) NULL,
    `Imagen` MEDIUMBLOB NULL,
    `Activo` BOOLEAN NULL,
    `ProductoID` INTEGER NULL,
    `CategoriaID` INTEGER NULL,
    `UbicacionID` INTEGER NULL,
    `MasVendido` BOOLEAN NULL,
    `TieneDescuento` BOOLEAN NULL,
    `PorcentajeDescuento` DECIMAL(4, 2) NULL,
    `EsRecomendado` BOOLEAN NULL,

    INDEX `CategoriaID`(`CategoriaID`),
    INDEX `ProductoID`(`ProductoID`),
    INDEX `UbicacionID`(`UbicacionID`),
    PRIMARY KEY (`MenuID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `metodosdepago` (
    `MetodoDePagoID` INTEGER NOT NULL,
    `Descripcion` VARCHAR(50) NULL,

    PRIMARY KEY (`MetodoDePagoID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pedidos` (
    `PedidoID` INTEGER NOT NULL AUTO_INCREMENT,
    `FechaCreacion` DATETIME(0) NULL,
    `EstadoPedido` VARCHAR(50) NULL,
    `TiempoEstimadoEntrega` VARCHAR(50) NULL,
    `TiempoRealEntrega` VARCHAR(50) NULL,
    `ClienteID` INTEGER NULL,
    `RepartidorID` INTEGER NULL,
    `costoEnvio` DECIMAL(6, 2) NULL,
    `total` DECIMAL(6, 2) NULL,
    `direcionEntrega` VARCHAR(300) NULL,

    INDEX `RepartidorID`(`RepartidorID`),
    INDEX `clientes_fk_idx`(`ClienteID`),
    PRIMARY KEY (`PedidoID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `productos` (
    `ProductoID` INTEGER NOT NULL,
    `NombreProducto` VARCHAR(100) NULL,
    `Activo` BOOLEAN NULL,

    PRIMARY KEY (`ProductoID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `repartidor` (
    `RepartidorID` INTEGER NOT NULL,
    `NombresRepartidor` VARCHAR(50) NULL,
    `ApellidosRepartidor` VARCHAR(50) NULL,
    `DPI` VARCHAR(15) NULL,
    `Telefono` VARCHAR(15) NULL,
    `FechaNacimiento` DATE NULL,
    `FechaIngreso` DATETIME(0) NULL,
    `LatitudDireccion_Ultima` DECIMAL(10, 7) NULL,
    `LongitudDireccion_Ultima` DECIMAL(10, 7) NULL,
    `LatitudDireccion_Actual` DECIMAL(10, 7) NULL,
    `LongitudDireccion_Actual` DECIMAL(10, 7) NULL,
    `Activo` BOOLEAN NULL,
    `VehiculoID` INTEGER NULL,

    INDEX `VehiculoID`(`VehiculoID`),
    PRIMARY KEY (`RepartidorID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tiposusuario` (
    `TipoUsuarioID` INTEGER NOT NULL,
    `Descripcion` VARCHAR(50) NULL,

    PRIMARY KEY (`TipoUsuarioID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tiposvehiculos` (
    `TipoVehiculoID` INTEGER NOT NULL,
    `Descripcion` VARCHAR(50) NULL,
    `LicenciaRequerida` CHAR(1) NULL,

    PRIMARY KEY (`TipoVehiculoID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ubicaciones` (
    `UbicacionID` INTEGER NOT NULL,
    `Departamento` VARCHAR(50) NULL,
    `Municipio` VARCHAR(50) NULL,
    `Direccion` VARCHAR(65) NULL,
    `CodigoPostal` CHAR(5) NULL,
    `Latitud_Direccion` DECIMAL(10, 7) NULL,
    `Longitud_Direccion` DECIMAL(10, 7) NULL,
    `Activo` BOOLEAN NULL,

    PRIMARY KEY (`UbicacionID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vehiculos` (
    `VehiculoID` INTEGER NOT NULL,
    `Placa` VARCHAR(20) NULL,
    `VIN` VARCHAR(50) NULL,
    `Modelo` VARCHAR(50) NULL,
    `Activo` BOOLEAN NULL,
    `TipoVehiculoID` INTEGER NULL,

    INDEX `TipoVehiculoID`(`TipoVehiculoID`),
    PRIMARY KEY (`VehiculoID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `carritoitem` (
    `CarritoItemID` INTEGER NOT NULL AUTO_INCREMENT,
    `ClienteID` INTEGER NOT NULL,
    `MenuID` INTEGER NOT NULL,
    `Cantidad` INTEGER NOT NULL DEFAULT 1,
    `PrecioUnitarioEnCarrito` DECIMAL(6, 2) NOT NULL,
    `Notas` VARCHAR(255) NULL,
    `FechaAdicion` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `Descripcion` VARCHAR(600) NULL,

    INDEX `fk_carrito_cliente`(`ClienteID`),
    INDEX `fk_carrito_menu`(`MenuID`),
    PRIMARY KEY (`CarritoItemID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `CorreoUsuario_UNIQUE` ON `usuarios`(`CorreoUsuario`);

-- CreateIndex
CREATE INDEX `TipoUsuarioID` ON `usuarios`(`TipoUsuarioID`);

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`TipoUsuarioID`) REFERENCES `tiposusuario`(`TipoUsuarioID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `detallespedidos` ADD CONSTRAINT `detallespedidos_ibfk_2` FOREIGN KEY (`MenuID`) REFERENCES `menus`(`MenuID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `detallespedidos` ADD CONSTRAINT `detallespedidos_ibfk_1` FOREIGN KEY (`PedidoID`) REFERENCES `pedidos`(`PedidoID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `facturas` ADD CONSTRAINT `facturas_ibfk_1` FOREIGN KEY (`DetallePedidoID`) REFERENCES `detallespedidos`(`DetallePedidoID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `facturas` ADD CONSTRAINT `facturas_ibfk_2` FOREIGN KEY (`MetodoDePagoID`) REFERENCES `metodosdepago`(`MetodoDePagoID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `menus` ADD CONSTRAINT `menus_ibfk_1` FOREIGN KEY (`CategoriaID`) REFERENCES `categorias`(`CategoriaID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `menus` ADD CONSTRAINT `menus_ibfk_2` FOREIGN KEY (`ProductoID`) REFERENCES `productos`(`ProductoID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `menus` ADD CONSTRAINT `menus_ibfk_3` FOREIGN KEY (`UbicacionID`) REFERENCES `ubicaciones`(`UbicacionID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `pedidos` ADD CONSTRAINT `clientes_fk` FOREIGN KEY (`ClienteID`) REFERENCES `clientes`(`ClienteID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `pedidos` ADD CONSTRAINT `pedidos_ibfk_2` FOREIGN KEY (`RepartidorID`) REFERENCES `repartidor`(`RepartidorID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `repartidor` ADD CONSTRAINT `repartidor_ibfk_1` FOREIGN KEY (`VehiculoID`) REFERENCES `vehiculos`(`VehiculoID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `vehiculos` ADD CONSTRAINT `vehiculos_ibfk_1` FOREIGN KEY (`TipoVehiculoID`) REFERENCES `tiposvehiculos`(`TipoVehiculoID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `carritoitem` ADD CONSTRAINT `fk_carrito_cliente` FOREIGN KEY (`ClienteID`) REFERENCES `clientes`(`ClienteID`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `carritoitem` ADD CONSTRAINT `fk_carrito_menu` FOREIGN KEY (`MenuID`) REFERENCES `menus`(`MenuID`) ON DELETE CASCADE ON UPDATE NO ACTION;
