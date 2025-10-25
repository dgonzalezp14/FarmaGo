import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-cambiar-contrasena',
  templateUrl: './contrasena.component.html',
  styleUrls: ['./contrasena.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ]
})
export class CambiarContrasenaComponent {
  contrasenaForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CambiarContrasenaComponent>,
    private snackBar: MatSnackBar
  ) {
    this.contrasenaForm = this.fb.group({
      actual: ['', Validators.required],
      nueva: ['', [Validators.required, Validators.minLength(6)]],
      repetir: ['', Validators.required]
    }, { validators: this.passwordsMatch });
  }

  // Validación para que la nueva contraseña y repetir coincidan
  private passwordsMatch(group: FormGroup) {
    const nueva = group.get('nueva')?.value;
    const repetir = group.get('repetir')?.value;
    return nueva === repetir ? null : { mismatch: true };
  }

  cancelar() {
    this.dialogRef.close();
  }

  confirmar() {
    if (this.contrasenaForm.invalid) {
      this.contrasenaForm.markAllAsTouched();
      this.snackBar.open('Corrija los errores antes de continuar', 'Cerrar', { duration: 3000 });
      return;
    }

    // Devuelve los datos al componente padre
    this.dialogRef.close({
      actual: this.contrasenaForm.value.actual,
      nueva: this.contrasenaForm.value.nueva
    });
  }
}
