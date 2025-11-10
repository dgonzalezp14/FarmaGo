// bottom-nav.component.ts
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="bottom-nav">
      <mat-icon (click)="navigate('dashboard')">home</mat-icon>
      <mat-icon (click)="navigate('/menus/todo')">medical_services</mat-icon>
      <mat-icon (click)="navigate('/menus/todo')">favorite_border</mat-icon>
      <mat-icon (click)="navigate('pedidos')">list_alt</mat-icon>
      <mat-icon (click)="navigateWhatsApp()">headset_mic</mat-icon>
    </div>
  `,
  styleUrls: ['./bottom-nav.component.css']
})
export class BottomNavComponent {
  constructor(private router: Router) {}

  navigate(path: string) {
    this.router.navigate([path]);
  }
  navigateWhatsApp() {
  const numero = '50259691444'; // número de destino
  const mensaje = 'Hola, necesito información sobe mi pedido'; // mensaje inicial
  const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, '_blank'); // abre WhatsApp en nueva pestaña o app
}
  
}
