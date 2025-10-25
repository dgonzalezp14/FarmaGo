import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-confirmacion-pedido',
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  template: `
    <h2>Confirmar acción</h2>
    <p>¿Estás seguro de marcar este pedido como recibido?</p>
    <div class="buttons">
      <button mat-raised-button color="primary" (click)="confirmar()">Sí</button>
      <button mat-raised-button color="warn" (click)="cancelar()">No</button>
    </div>
  `,
  styles: [`
    h2 { margin-bottom: 10px; }
    p { margin-bottom: 20px; }
    .buttons { display: flex; justify-content: space-between; }
  `]
})
export class ConfirmacionPedidoComponent {
  constructor(
    private dialogRef: MatDialogRef<ConfirmacionPedidoComponent>
  ) {}

  confirmar() {
    this.dialogRef.close(true);
  }

  cancelar() {
    this.dialogRef.close(false);
  }
}
