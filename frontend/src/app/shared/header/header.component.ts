import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSidenav } from '@angular/material/sidenav';
import { Router } from '@angular/router';

import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms'; 
import { Observable, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs'; 
import { MatAutocompleteModule } from '@angular/material/autocomplete'; 

import { MenuDashboardService, MenuItem } from '../../features/auth/services/menu.dashboard.service'; 

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule, 
    MatToolbarModule, 
    MatIconModule, 
    MatButtonModule, 
    MatInputModule,
    ReactiveFormsModule,
    FormsModule,
    MatAutocompleteModule
  ],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class AppHeaderComponent implements OnInit {
  @Input() drawer?: MatSidenav;
  @Input() welcomeTitle: string = 'Bienvenido';
  @Input() welcomeSubtitle: string = 'Selecciona Tu Platillo Favorito Y Disfruta La Experiencia';

  searchControl = new FormControl('');
  filteredMenus!: Observable<MenuItem[]>; 

  constructor(
    private router: Router,
    private menuService: MenuDashboardService
) {}

  ngOnInit() {
    this.filteredMenus = this.searchControl.valueChanges.pipe(
      debounceTime(300), 
      distinctUntilChanged(), 
      switchMap(value => {
                
          // 💡 CORRECCIÓN: Verifica si el valor emitido es un objeto.
          if (typeof value === 'object' && value !== null && 'MenuID' in value) {
              // Si es un objeto, significa que el usuario ha SELECCIONADO una opción.
              // Detenemos la búsqueda aquí, ya que la navegación se maneja con (optionSelected).
              return of([]);
          }
          
          // Si no es un objeto, lo tratamos como una cadena y limpiamos.
          const q = (value as string || '').trim();
          
          if (q.length < 2) { 
            // Si el query es muy corto, retorna un array vacío.
            return of([]); 
          }
          // Llama al servicio de backend
          return this.menuService.searchMenus(q);
      }),
    );
  }

  // 💡 Esta función es correcta y asegura que el input siempre muestre el string correcto.
  displayFn(menu: MenuItem | string): string {
    if (typeof menu === 'string') {
        return menu;
    }
    return menu ? menu.Descripcion : '';
  }

  goToCart() {
    this.router.navigate(['/carrito/ver']);
  }

goToDashboard() {
    this.

router.navigate(['/dashboard']);
  }

goToTodos() {
    this.router.navigate(['/menus/todo']);
  }


onMenuSelected(menu: MenuItem) {
        if (menu && menu.MenuID) {
            // 1. Limpia el input de búsqueda
            this.searchControl.setValue(''); 

            // 2. Navega a la ruta de detalles, usando el ID.
            // (Asumimos que tu ruta es '/detalles-menu/:id' y usa el MenuID)
            this.router.navigate(['menus/busqueda/', menu.MenuID]);
        }
    }
  
  // 💡 Asegúrate de mantener la función onMenuSelected para la navegación:
  // onMenuSelected(menu: MenuItem) {
  //   this.searchControl.setValue(''); 
  //   this.router.navigate(['/detalles-menu', menu.MenuID]);
  // }
}