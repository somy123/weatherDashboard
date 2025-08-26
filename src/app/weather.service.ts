import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WeatherService {
  apiKey = environment.openWeatherApiKey;
  baseUrl = 'https://api.openweathermap.org/data/2.5';
  constructor(private http: HttpClient) {}

  getCurrentWeather(city: string, unit: string) {
    return this.http.get(`${this.baseUrl}/weather?q=${city}&units=${unit}&appid=${this.apiKey}`);
  }

  getCurrentWeatherByCoords(lat: number, lon: number, unit: string) {
    return this.http.get(`${this.baseUrl}/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${this.apiKey}`);
  }

  getForecast(lat: number, lon: number, unit: string) {
    return this.http.get(`${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&units=${unit}&appid=${this.apiKey}`);
  }
}