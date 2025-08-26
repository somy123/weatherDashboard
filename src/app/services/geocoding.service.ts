import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { GeocodingResult } from '../models/location.models';

@Injectable({
  providedIn: 'root'
})
export class GeocodingService {
  private http = inject(HttpClient);
  private readonly apiKey = environment.openWeatherApiKey;

  searchCities(query: string): Observable<GeocodingResult[]> {
    return this.http.get<GeocodingResult[]>(
      `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${this.apiKey}`
    );
  }

  reverseGeocode(lat: number, lon: number): Observable<GeocodingResult[]> {
    return this.http.get<GeocodingResult[]>(
      `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${this.apiKey}`
    );
  }
}