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
      <mat-icon (click)="navigate('/menus/todo')">fastfood</mat-icon>
      <mat-icon (click)="navigate('/menus/todo')">favorite_border</mat-icon>
      <mat-icon (click)="navigate('pedidos')">list_alt</mat-icon>
      <mat-icon (click)="navigate('/contacto')">headset_mic</mat-icon>
    </div>
  `,
  styleUrls: ['./bottom-nav.component.css']
})
export class BottomNavComponent {
  constructor(private router: Router) {}

  navigate(path: string) {
    this.router.navigate([path]);
  }
  
}
