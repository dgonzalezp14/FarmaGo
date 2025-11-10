import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http'; 
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common'; 
import * as L from 'leaflet'; 

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  imports: [
    MatDialogModule,
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    HttpClientModule, 
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ]
})
export class RegisterComponent implements OnInit {

  registerForm!: FormGroup;
  isLoading = false;
  errorMessage: string | null = null;
  mapVisible = false;
  private map!: L.Map;
  private marker!: L.Marker;

  constructor(
    private fb: FormBuilder, 
    private http: HttpClient, 
    private router: Router
  ) {} 

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      ClienteID: [0, Validators.required],
      Nombres: ['', Validators.required],
      Apellidos: ['', Validators.required],
      Celular: ['', Validators.required],
      Correo: ['', [Validators.required, Validators.email]],
      Contrasena: ['', [Validators.required, Validators.minLength(6)]],
      LatitudDireccion_Default: [null, Validators.required],
      LongitudDireccion_Default: [null, Validators.required],
      LatitudDireccion_Actual: [0], 
      LongitudDireccion_Actual: [0], 
    });
  }

  getGeolocation() {
  this.errorMessage = null;

  // Si el contexto no es seguro y no es localhost, no intentes geolocalizar
  const isLocalhost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!window.isSecureContext && !isLocalhost) {
    this.errorMessage = 'El navegador bloquea la geolocalización en HTTP. Abre el sitio por HTTPS o usa localhost para pruebas.';
    // Muestra el mapa con una ubicación por defecto (p.ej. Ciudad de Guatemala)
    //const defaultLat = 14.4778562, defaultLng = -90.6200516;
    const defaultLat = 14.483058, defaultLng = -90.627112;
    this.registerForm.patchValue({
      LatitudDireccion_Default: defaultLat,
      LongitudDireccion_Default: defaultLng,
      LatitudDireccion_Actual: defaultLat,
      LongitudDireccion_Actual: defaultLng,
    });
    this.mapVisible = true;
    window.requestAnimationFrame(() => this.initMap(defaultLat, defaultLng));
    return;
  }

  if (!('geolocation' in navigator)) {
    this.errorMessage = 'Geolocalización no soportada por su navegador.';
    return;
  }

  this.isLoading = true;

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      this.registerForm.patchValue({
        LatitudDireccion_Default: lat,
        LongitudDireccion_Default: lng,
        LatitudDireccion_Actual: lat,
        LongitudDireccion_Actual: lng,
      });

      this.isLoading = false;
      this.mapVisible = true;
      window.requestAnimationFrame(() => this.initMap(lat, lng));
    },
    (error) => {
      this.isLoading = false;

      let msg = 'No se pudo obtener la ubicación.';
      if (error.code === 1) msg = 'Permiso denegado para acceder a la ubicación.';
      if (error.code === 2) msg = 'Ubicación no disponible.';
      if (error.code === 3) msg = 'Tiempo de espera agotado al obtener la ubicación.';

      this.errorMessage = `${msg} Puedes ajustar el pin manualmente en el mapa.`;
      // Abre mapa con ubicación por defecto para permitir ajuste manual
      //const defaultLat = 14.4778562, defaultLng = -90.6200516;
      const defaultLat = 14.483058, defaultLng = -90.627112;
      this.registerForm.patchValue({
        LatitudDireccion_Default: defaultLat,
        LongitudDireccion_Default: defaultLng,
        LatitudDireccion_Actual: defaultLat,
        LongitudDireccion_Actual: defaultLng,
      });
      this.mapVisible = true;
      window.requestAnimationFrame(() => this.initMap(defaultLat, defaultLng));
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
}

private initMap(lat: number, lng: number) {
  const coords: L.LatLngExpression = [lat, lng];
  const mapElement = document.getElementById('map');
  if (!mapElement) return;

  if (this.map) this.map.remove();

  this.map = L.map('map', {
    center: coords,
    zoom: 15,
    scrollWheelZoom: false
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(this.map);

  // Marcador arrastrable
  this.marker = L.marker(coords, { draggable: true }).addTo(this.map)
    .bindPopup('Arrastra o haz clic en el mapa para ajustar tu ubicación')
    .openPopup();

  // Actualiza form al terminar drag
  this.marker.on('dragend', () => {
    const pos = this.marker.getLatLng();
    this.registerForm.patchValue({
      LatitudDireccion_Actual: pos.lat,
      LongitudDireccion_Actual: pos.lng
    });
  });

  // Permite fijar la ubicación con un clic
  this.map.on('click', (e: L.LeafletMouseEvent) => {
    const pos = e.latlng;
    this.marker.setLatLng(pos);
    this.registerForm.patchValue({
      LatitudDireccion_Actual: pos.lat,
      LongitudDireccion_Actual: pos.lng
    });
  });

  L.DomEvent.disableScrollPropagation(mapElement);
  L.DomEvent.disableClickPropagation(mapElement);
  this.map.invalidateSize();
}


  onSubmit() {
    this.errorMessage = null;
    this.registerForm.markAllAsTouched();

    if (this.registerForm.valid) {
      this.isLoading = true;

      const formValue = this.registerForm.value;

      //this.http.post('http://localhost:3000/auth/register', formValue)  
      this.http.post('http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009/auth/register', formValue)  
      .subscribe({
          next: () => {
            this.isLoading = false;
            this.registerForm.reset();
            this.router.navigate(['/login']);
          },
          error: (err) => {
            this.isLoading = false;
            this.errorMessage = err.error?.message || 'Fallo en el registro. Verifique sus datos.';
            console.error('Error en el registro:', err);
          }
        });
    } else {
      this.errorMessage = 'Por favor, complete todos los campos obligatorios y obtenga su ubicación.';
    }
  }
}
