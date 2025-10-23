import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service'; 
import { menus as Menu } from '@prisma/client';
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
        Imagen: true, 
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

public async getMasVendidos(): Promise<Menu[]> {
    // Obtener los IDs de menú más vendidos (basado en detallespedidos)
    const topMenuIds = await this.prisma.detallespedidos.groupBy({
      by: ['MenuID'], 
      _sum: { Cantidad: true },
      orderBy: { _sum: { Cantidad: 'desc' } },
      take: 5,
      where: { MenuID: { not: null } },
    });

    // Extraer los IDs filtrando nulos
    const ids = topMenuIds
      .map((item) => item.MenuID)
      .filter((id): id is number => id !== null);

    if (ids.length === 0) {
      return this.convertirImagenes([]);
    }

    // Buscar los objetos Menu completos usando solo los select necesarios para el frontend
    const menus = await this.prisma.menus.findMany({
      where: {
        MenuID: { in: ids },
        Activo: true, 
      },
      select: {
        MenuID: true,
Precio: true,
 Descripcion: true,
 Imagen: true,
 productos: { select: { NombreProducto: true } },
      },
    });

    // Reordenar la lista final de menús para que coincida con el ranking de venta
    // Se usa un casteo más ligero 'as any' aquí para evitar el error de TS
    const sortedMenus = ids
      .map((id) => menus.find((menu) => menu.MenuID === id))
      .filter(menu => menu !== undefined) as any[]; 
    return this.convertirImagenes(sortedMenus);
  }
  /**
   * Obtiene los menús con un descuento activo.
   */
  public async getDescuentosActivos() {
    const menus = await this.prisma.menus.findMany({
      where: { 
        Activo: true, 
        TieneDescuento: true, // Filtra si tiene el descuento activo
        PorcentajeDescuento: { gt: 0 } // Asegura que el porcentaje sea mayor a 0
      },
      select: {
        MenuID: true,
        Precio: true,
        Descripcion: true,
        Imagen: true,
        PorcentajeDescuento: true, //este campo para mostrar el descuento
        productos: { select: { NombreProducto: true } },
      },
      // Limita la cantidad para el scroll de promociones
      take: 5, 
      orderBy: { PorcentajeDescuento: 'desc' } 
    });

    // NOTA: Para Angular, el frontend usará 'Descripcion' como título y 'PorcentajeDescuento'
    // para generar el texto  "30% OFF" 
    return this.convertirImagenes(menus);
  }

  /**
   * Obtiene los menús marcados como Recomendados.
   */
  public async getRecomendaciones() {
    const menus = await this.prisma.menus.findMany({
      where: { 
        Activo: true, 
        EsRecomendado: true // Filtra por el campo booleano
      },
      select: {
        MenuID: true,
        Precio: true,
        Descripcion: true,
        Imagen: true,
        productos: { select: { NombreProducto: true } },
      },
      // Limita la cantidad para el grid de recomendaciones
      take: 6, 
      orderBy: { MenuID: 'desc' }
    });

    return this.convertirImagenes(menus);
  }

public async searchMenus(query: string) {
    // Limpia el query
    const searchString = query.trim(); 

    if (!searchString || searchString.length < 2) {
      return []; 
    }

    const menus = await this.prisma.menus.findMany({
      where: { 
        Activo: true, 
        Descripcion: { 
          //  Se mantiene solo 'contains'. Esto se traduce a SQL como LIKE '%query%'
          // y funcionará como case-insensitive si la collation de la columna es ci (case-insensitive).
          contains: searchString, 
        },
      },
      select: {
        MenuID: true,
        Precio: true,
        Descripcion: true,
        Imagen: true,
        productos: { select: { NombreProducto: true } },
      },
      take: 10, 
      orderBy: { Descripcion: 'asc' }
    });

    return this.convertirImagenes(menus);
}

public async getMenuById(menuId: number) {
const menu = await this.prisma.menus.findUnique({
where: { 
 MenuID: menuId, 
 Activo: true 
},
 select: {
 MenuID: true,
Precio: true,
 Descripcion: true,
 Imagen: true,
productos: { select: { NombreProducto: true } }, 
ubicaciones: { select: { Municipio: true } }
}
});

if (!menu) {
 throw new NotFoundException(`El Menú con ID ${menuId} no existe o no está activo.`); 
}

const processedMenu = this.convertirImagenes([menu])[0]; 
 return processedMenu;
}

  
}
