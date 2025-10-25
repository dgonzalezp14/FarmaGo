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

        // Inicializa el mapa asegurando que el div exista
        window.requestAnimationFrame(() => this.initMap(lat, lng));
      },
      (error) => {
        this.isLoading = false;
        this.errorMessage = 'No se pudo obtener la ubicación. Por favor, habilite el GPS.';
        console.error('Error al obtener la ubicación:', error);
      },
      { enableHighAccuracy: true }
    );
  }

  private initMap(lat: number, lng: number) {
    const coords: L.LatLngExpression = [lat, lng];
    const mapElement = document.getElementById('map');
    if (!mapElement) return;

    // Destruye mapa anterior si existe
    if (this.map) {
      this.map.remove();
    }

    // Inicializa el mapa según tu documentación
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
      .bindPopup('Arrastra para ajustar tu ubicación')
      .openPopup();

    this.marker.on('dragend', () => {
      const pos = this.marker.getLatLng();
      this.registerForm.patchValue({
        LatitudDireccion_Actual: pos.lat,
        LongitudDireccion_Actual: pos.lng
      });
    });

    // Evita que el scroll del mapa rompa el layout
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

      this.http.post('https://dropit-production-3fe9.up.railway.app/auth/register', formValue)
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
