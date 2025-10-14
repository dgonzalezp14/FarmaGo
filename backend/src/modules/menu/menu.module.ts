import { Module } from '@nestjs/common';
import { MenusController } from './menu.controller';
import { MenusService } from './menu.service';
import { PrismaModule } from '../../../prisma/prisma.module'; 

@Module({
  imports: [PrismaModule],
  controllers: [MenusController],
  providers: [MenusService],
})
export class MenusModule { 
}