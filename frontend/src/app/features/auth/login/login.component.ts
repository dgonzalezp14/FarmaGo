import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { AuthService } from '../services/auth.service';
import { ErrorDialogComponent } from '../../../shared/error-dialog.component';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDialogModule,
  ],
})
export class LoginComponent {
  form: FormGroup;
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private dialog: MatDialog,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      Correo: ['', [Validators.required, Validators.email]],
      Contrasena: ['', Validators.required],
    });
  }

loading = false;

onSubmit() {
  if (!this.form.valid) {
    this.form.markAllAsTouched();
    return;
  }
  
  this.loading = true;
  this.authService.login(this.form.value).subscribe({
    next: (res) => {
      this.authService.saveToken(res.access_token);
      this.router.navigate(['/dashboard']);
    },
    error: (err) => {
      console.error('Error de autenticación:', err);
  this.dialog.open(ErrorDialogComponent, {
    data: { message: 'Correo o contraseña incorrectos' + err }
  });
    },
    complete: () => this.loading = false
  });
}
}
