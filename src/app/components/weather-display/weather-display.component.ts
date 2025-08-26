import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-weather-display',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <mat-card class="weather-card">
      <mat-card-header>
        <mat-card-title>Current Weather</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <div *ngIf="weatherData" class="weather-info">
          <div class="temperature">{{ weatherData.main?.temp | number:'1.0-0' }}°</div>
          <div class="description">{{ weatherData.weather?.[0]?.description }}</div>
          <div class="details">
            <div>Feels like: {{ weatherData.main?.feels_like | number:'1.0-0' }}°</div>
            <div>Humidity: {{ weatherData.main?.humidity }}%</div>
            <div>Wind: {{ weatherData.wind?.speed }} m/s</div>
          </div>
        </div>
        <div *ngIf="!weatherData" class="no-data">
          No weather data available
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .weather-card { margin: 16px; }
    .weather-info { text-align: center; }
    .temperature { font-size: 3.25rem; font-weight: 700; color: #2a3a5e; }
    .description { font-size: 1.1rem; text-transform: capitalize; color: #4a5a7e; }
    .details { margin-top: 16px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .details div { background: #f7fafd; padding: 8px 10px; border-radius: 8px; font-size: 0.95rem; color: #334; }
    .no-data { text-align: center; color: #666; }
    @media (max-width: 900px) {
      .weather-card { margin: 8px; }
      .temperature { font-size: 2.75rem; }
      .details { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 600px) {
      .weather-card { margin: 6px; }
      .temperature { font-size: 2.25rem; }
      .details { grid-template-columns: 1fr; gap: 8px; }
    }
  `]
})
export class WeatherDisplayComponent {
  @Input() weatherData: any;
}
