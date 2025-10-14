import { Injectable } from '@nestjs/common';

@Injectable()
export class GeolocationService {
  

  public degToRad(deg: number): number { 
    return deg * (Math.PI / 180); 
  }

  public distanciaHaversine(lat1: number, lon1: number, lat2: number, lon2: number): number { 
    const R = 6371; // Radio de la Tierra en kilómetros

    // Convertir grados a radianes
    const lat1Rad = this.degToRad(lat1);
    const lat2Rad = this.degToRad(lat2);
    const dLat = this.degToRad(lat2 - lat1);
    const dLon = this.degToRad(lon2 - lon1);

    // Fórmula de Haversine
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1Rad) * Math.cos(lat2Rad) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const distance = R * c; // Distancia en kilómetros
    return distance; 
  }
}