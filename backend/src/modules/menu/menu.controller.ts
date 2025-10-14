import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { MenusService } from './menu.service'
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('menus')
@UseGuards(JwtAuthGuard)
export class MenusController {
  
  constructor(private readonly menusService: MenusService) {}

  @Get('categoria/:id')
  public async findByCategoria(@Param('id', ParseIntPipe) id: number) { 
    const menus = await this.menusService.getMenusByCategoria(id);
    return menus; 
  }

  @Get('todo')
  public async findAll() {
    const menus = await this.menusService.getAllMenus();
    return menus;
  }
}