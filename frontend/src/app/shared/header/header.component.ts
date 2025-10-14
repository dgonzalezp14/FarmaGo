// src/app/shared/header/header.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSidenav } from '@angular/material/sidenav';
import { Router } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatIconModule, MatButtonModule, MatInputModule],
  template: `
    <mat-toolbar color="primary" class="header">
      <div class="toolbar-content">
        <div class="top-row">
          <div class="search-bar">
            <input matInput placeholder="Buscar" class="no-border" />
          </div>

          <div class="header-icons">
            <div class="icon-serch" (click)="goToCart()">
              <mat-icon>shopping_cart</mat-icon>
            </div>
            <div class="icon-serch">
              <a routerLink="/notifications"><mat-icon>notifications</mat-icon></a>
            </div>
            <div class="icon-serch">
              <button mat-icon-button (click)="drawer?.open()">
                <mat-icon>account_circle</mat-icon>
              </button>
            </div>
          </div>
        </div>
        <div class="welcome-section">
          <h2>Bienvenido</h2>
          <p>Seleciona tu platillo favorito</p>
        </div>
      </div>
    </mat-toolbar>
  `,
  styleUrls: ['./header.component.css']
})
export class AppHeaderComponent {
  @Input() drawer?: MatSidenav;
  @Input() welcomeTitle: string = 'Bienvenido';
  @Input() welcomeSubtitle: string = 'Selecciona Tu Platillo Favorito Y Disfruta La Experiencia';

  constructor(private router: Router) {}

  goToCart() {
    this.router.navigate(['/carrito/ver']);
  }
}
