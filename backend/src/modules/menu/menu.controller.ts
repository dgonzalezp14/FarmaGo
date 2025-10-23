import { Controller, Get, Param, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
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

  // los nuevos endpoints van aqui
@Get('mas-vendidos')
  public async findMasVendidos() {
    return this.menusService.getMasVendidos();
  }

  /**
   * Endpoint para obtener los descuentos/promociones activos.
   * Ruta: GET /menus/descuentos
   */
  @Get('descuentos')
  public async findDescuentos() {
    return this.menusService.getDescuentosActivos();
  }

  /**
   * Endpoint para obtener los productos recomendados.
   * Ruta: GET /menus/recomendaciones
   */
  @Get('recomendaciones')
  public async findRecomendaciones() {
    return this.menusService.getRecomendaciones();
  }

  @Get('search')
 public async searchMenus(@Query('q') query: string) {
return this.menusService.searchMenus(query);
 }

@Get('busqueda/:id') 
    public async findById(@Param('id', ParseIntPipe) id: number) { 
        return this.menusService.getMenuById(id);
    }
  
}