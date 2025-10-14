import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { materialModules } from './material/material-imports';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ...materialModules,],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  protected readonly title = signal('Dropit - Entrega en minutos');
}
