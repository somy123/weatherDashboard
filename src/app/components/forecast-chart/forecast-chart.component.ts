import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ForecastData } from '../../models/weather.models';

@Component({
  selector: 'app-forecast-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="forecast-chart">
      <h3>Weather Forecast</h3>
      <div *ngIf="forecastData" class="forecast-items">
        <div *ngFor="let item of forecastData.list?.slice(0, 5)" class="forecast-item">
          <div class="time">{{ formatTime(item.dt) }}</div>
          <div class="temp">{{ item.main?.temp | number:'1.0-0' }}°</div>
          <div class="desc">{{ item.weather?.[0]?.description }}</div>
        </div>
      </div>
      <div *ngIf="!forecastData" class="no-data">
        No forecast data available
      </div>
    </div>
  `,
  styles: [`
    .forecast-chart {
      padding: 16px;
    }
    .forecast-items {
      display: flex;
      gap: 16px;
      overflow-x: auto;
    }
    .forecast-item {
      min-width: 120px;
      text-align: center;
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    .temp {
      font-weight: bold;
      font-size: 1.2em;
    }
    .desc {
      font-size: 0.8em;
      text-transform: capitalize;
    }
    .no-data {
      text-align: center;
      color: #666;
    }
  `]
})
export class ForecastChartComponent {
  @Input() forecastData: ForecastData | null = null;

  formatTime(timestamp: number): string {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: 'numeric',
      hour12: true
    });
  }
}
