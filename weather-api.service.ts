import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class WeatherApiService {
  constructor(private http: HttpClient) {}

  getWeather(city: string, unit: string) {
    // Use OpenWeatherMap or other API
    return this.http.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${unit}&appid=API_KEY`);
  }

  getForecast(lat: number, lon: number, unit: string) {
    return this.http.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${unit}&appid=API_KEY`);
  }
}