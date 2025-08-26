import { Component } from '@angular/core';
import { WeatherMapComponent } from './weather-map.component';

@Component({
  selector: 'app-weather-dashboard',
  standalone: true,
  imports: [WeatherMapComponent],
  template: `
    <h2>Weather Dashboard</h2>
    <app-weather-map></app-weather-map>
  `
})
export class WeatherDashboardComponent {}