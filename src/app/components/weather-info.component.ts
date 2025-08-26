import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { Store } from '@ngrx/store';
import { selectWeatherCurrent } from '../store/weather.selectors';

@Component({
  selector: 'app-weather-info',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  template: `
    <mat-card *ngIf="weather() as w">
      <mat-card-title>Current Weather</mat-card-title>
      <div>Temperature: {{ w.main.temp }}°</div>
      <div>Humidity: {{ w.main.humidity }}%</div>
      <div>Wind: {{ w.wind.speed }} m/s</div>
      <div>Condition: {{ w.weather[0]?.main }}</div>
    </mat-card>
  `
})
export class WeatherInfoComponent {
  weather = signal<any>(null);
  constructor(store: Store) {
    store.select(selectWeatherCurrent).subscribe(this.weather.set);
  }
}