import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service'; 

@Injectable()
export class MenusService {
  
  constructor(private prisma: PrismaService) {}

  // Obtener menús por categoría
  public async getMenusByCategoria(categoriaId: number) { 
    const categoria = await this.prisma.categorias.findUnique({
      where: { CategoriaID: categoriaId },
      select: { NombreCategoria: true, Imagen: true }
    });

    if (!categoria) {
      throw new NotFoundException(`La Categoría con ID ${categoriaId} no existe.`); 
    }

    const menus = await this.prisma.menus.findMany({
      where: { CategoriaID: categoriaId, Activo: true },
      select: {
        MenuID: true,
        Precio: true,
        Descripcion: true,
        Imagen: true, // mediumblob
        productos: { select: { NombreProducto: true } },
        ubicaciones: { select: { Municipio: true } }
      },
      orderBy: { MenuID: 'asc' }
    }); 

    return this.convertirImagenes(menus);
  }

  // Obtener todos los menús activos
  public async getAllMenus() {
    const menus = await this.prisma.menus.findMany({
      where: { Activo: true },
      select: {
        MenuID: true,
        Precio: true,
        Descripcion: true,
        Imagen: true,
        productos: { select: { NombreProducto: true } },
        ubicaciones: { select: { Municipio: true } }
      },
      orderBy: { MenuID: 'asc' }
    });

    return this.convertirImagenes(menus);
  }

  // Función auxiliar para convertir Buffer/Uint8Array a Base64
  private convertirImagenes(menus: any[]): any[] {
    return menus.map(menu => ({
      ...menu,
      Imagen: menu.Imagen ? `data:image/jpeg;base64,${Buffer.from(menu.Imagen as Uint8Array).toString('base64')}` : null
    }));
  }
}
