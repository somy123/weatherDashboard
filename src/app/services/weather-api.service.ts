import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CurrentWeather {
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  weather: Array<{
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
  name: string;
  coord: {
    lat: number;
    lon: number;
  };
}

export interface ForecastData {
  list: Array<{
    dt: number;
    main: {
      temp: number;
    };
    weather: Array<{
      description: string;
    }>;
    dt_txt: string;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class WeatherApiService {
  private readonly apiKey = environment.openWeatherApiKey;
  private readonly baseUrl = environment.apiBaseUrl || 'https://api.openweathermap.org/data/2.5';

  constructor(private http: HttpClient) { }

  getCurrentWeather(city: string, units: 'metric' | 'imperial' = 'metric'): Observable<CurrentWeather> {
    return this.http.get<CurrentWeather>(`${this.baseUrl}/weather?q=${encodeURIComponent(city)}&units=${units}&appid=${this.apiKey}`);
  }

  getCurrentWeatherByCoords(lat: number, lon: number, units: 'metric' | 'imperial' = 'metric'): Observable<CurrentWeather> {
    return this.http.get<CurrentWeather>(`${this.baseUrl}/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${this.apiKey}`);
  }

  getForecast(city: string, units: 'metric' | 'imperial' = 'metric'): Observable<ForecastData> {
    return this.http.get<ForecastData>(`${this.baseUrl}/forecast?q=${encodeURIComponent(city)}&units=${units}&appid=${this.apiKey}`);
  }

  getForecastByCoords(lat: number, lon: number, units: 'metric' | 'imperial' = 'metric'): Observable<ForecastData> {
    return this.http.get<ForecastData>(`${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&units=${units}&appid=${this.apiKey}`);
  }

  // Legacy methods for backward compatibility
  getWeather(city: string, units: string = 'metric'): Observable<CurrentWeather> {
    return this.getCurrentWeather(city, (units as any) as 'metric' | 'imperial');
  }

  getWeatherByCoords(lat: number, lon: number, units: string = 'metric'): Observable<CurrentWeather> {
    return this.getCurrentWeatherByCoords(lat, lon, (units as any) as 'metric' | 'imperial');
  }
}