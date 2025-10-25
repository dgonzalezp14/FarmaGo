import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';

import { SidebarComponent } from "../../shared/sidebar/sidebar.component";
import { BottomNavComponent } from '../../shared/bottomnav/bottom-nav.component';
import { AppHeaderComponent } from '../../shared/header/header.component';
import { PerfilService, Cliente } from '../auth/services/perfil.service';
import { CambiarContrasenaComponent } from '../cambiocontrasena/contrasena.component';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatButtonModule,
    MatSidenavModule,
    MatProgressSpinnerModule,
    SidebarComponent,
    BottomNavComponent,
    AppHeaderComponent
  ]
})
export class PerfilComponent implements OnInit {
  @ViewChild('drawer') drawer!: MatSidenav;

  perfilForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private perfilService: PerfilService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.perfilForm = this.fb.group({
      Nombres: ['', Validators.required],
      Apellidos: ['', Validators.required],
      Correo: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
      Celular: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.cargarPerfil();
  }

cargarPerfil() {
  this.isLoading = true;
  this.perfilService.obtenerPerfil().subscribe({
    next: (res) => {
      console.log('Datos recibidos del backend:', res);
      // Aquí se toma res.cliente y se parchea el formulario
      this.perfilForm.patchValue({
        Nombres: res.cliente.Nombres,
        Apellidos: res.cliente.Apellidos,
        Correo: res.cliente.Correo,
        Celular: res.cliente.Celular
      });
      this.isLoading = false;
    },
    error: (err) => {
      this.errorMessage = err.error?.mensaje || 'Error al cargar perfil';
      this.isLoading = false;
    }
  });
}


  actualizarPerfil() {
    if (this.perfilForm.invalid) return;
    this.isLoading = true;
    this.perfilService.actualizarPerfil(this.perfilForm.getRawValue()).subscribe({
      next: () => {
        this.isLoading = false;
        this.snackBar.open('Perfil actualizado correctamente', 'Cerrar', { duration: 3000 });
      },
      error: (err) => {
        this.errorMessage = err.error?.mensaje || 'Error al actualizar perfil';
        this.isLoading = false;
      }
    });
  }

abrirModalContrasena() {
  const dialogRef = this.dialog.open(CambiarContrasenaComponent, {
    width: '400px'
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      // result = { actual: string, nueva: string }
      const body = { actual: result.actual, nueva: result.nueva, repetir: result.nueva };
      this.isLoading = true;

      this.perfilService.cambiarContrasena(body).subscribe({
        next: (res) => {
          this.isLoading = false;
          this.snackBar.open('Contraseña actualizada correctamente', 'Cerrar', { duration: 3000 });
          console.log(res);
        },
        error: (err) => {
          this.isLoading = false;
          const mensaje = err.error?.mensaje || 'Error al actualizar contraseña';
          this.snackBar.open(mensaje, 'Cerrar', { duration: 4000 });
          console.log(err);
        }
      });
    }
  });
}

}
