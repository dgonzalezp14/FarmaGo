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
import * as L from 'leaflet';
import { SidebarComponent } from "../../shared/sidebar/sidebar.component";
import { BottomNavComponent } from '../../shared/bottomnav/bottom-nav.component';
import { AppHeaderComponent } from '../../shared/header/header.component';
import { PerfilService, Cliente } from '../auth/services/perfil.service';

@Component({
  selector: 'app-perfil',
  templateUrl: './direccion.component.html',
  styleUrls: ['./direccion.component.css'],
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
export class DireccionComponent implements OnInit {
  @ViewChild('drawer') drawer!: MatSidenav;

  perfilForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  mapVisible = false;
  private map!: L.Map;
  private marker!: L.Marker;

  constructor(
    private fb: FormBuilder,
    private perfilService: PerfilService,
    private snackBar: MatSnackBar
  ) {
    this.perfilForm = this.fb.group({
      Nombres: ['', Validators.required],
      Apellidos: ['', Validators.required],
      Correo: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
      Celular: ['', Validators.required],
      calle: [''],
      colonia: [''],
      avenida: [''],
      numero_casa: [''],
      departamento: [''],
      zona: [''],
      municipio: [''],
      LatitudDireccion_Default: [null, Validators.required],
      LongitudDireccion_Default: [null, Validators.required]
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
        this.perfilForm.patchValue(res.cliente); // parchea los datos del cliente
        this.isLoading = false;

        // Si hay ubicación registrada, mostrar mapa
        if (res.cliente.LatitudDireccion_Default && res.cliente.LongitudDireccion_Default) {
          this.mapVisible = true;
          this.initMap(res.cliente.LatitudDireccion_Default, res.cliente.LongitudDireccion_Default);
        }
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

  // Obtener geolocalización del usuario y mostrar en mapa
  obtenerGeolocalizacion() {
    this.isLoading = true;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          this.perfilForm.patchValue({
            LatitudDireccion_Default: lat,
            LongitudDireccion_Default: lng
          });

          this.isLoading = false;
          this.mapVisible = true;
          this.initMap(lat, lng);
        },
        (error) => {
          console.error('Error al obtener ubicación:', error);
          this.isLoading = false;
          this.snackBar.open('No se pudo obtener la ubicación', 'Cerrar', { duration: 3000 });
        }
      );
    } else {
      this.isLoading = false;
      this.snackBar.open('Geolocalización no soportada por el navegador', 'Cerrar', { duration: 3000 });
    }
  }

  private initMap(lat: number, lng: number) {
    const coords: L.LatLngExpression = [lat, lng];
    const mapElement = document.getElementById('map');
    if(!mapElement) return; 
    if (this.map) this.map.remove();


    this.map = L.map('map', { center: coords, zoom: 15, scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors', maxZoom: 19
    }).addTo(this.map);

    this.marker = L.marker(coords, { draggable: true }).addTo(this.map)
      .bindPopup('Arrastra para ajustar tu ubicación')
      .openPopup();

    this.marker.on('dragend', () => {
      const pos = this.marker.getLatLng();
      this.perfilForm.patchValue({
        LatitudDireccion_Default: pos.lat,
        LongitudDireccion_Default: pos.lng
      });
    });
  }

  
}
