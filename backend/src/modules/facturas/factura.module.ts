import { Module } from '@nestjs/common';
import { FacturasService } from './factura.service';
import { FacturasController } from './factura.controller';
import { PrismaService } from '../../../prisma/prisma.service';

@Module({
  controllers: [FacturasController],
  providers: [FacturasService, PrismaService],
})
export class FacturasModule {}
