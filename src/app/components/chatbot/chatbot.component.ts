import { Component, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-weather-forecast-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (chartOptions()) {
      <div class="chart-container">
        <h3>Weather Forecast Chart</h3>
        <div class="chart-placeholder">
          Chart would be rendered here with data: {{ data?.name || 'No location' }}
        </div>
      </div>
    } @else {
      <div class="no-data">
        No chart data available
      </div>
    }
  `,
  styles: [`
    .chart-container {
      padding: 16px;
    }
    .chart-placeholder {
      height: 200px;
      border: 2px dashed #ccc;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #666;
    }
    .no-data {
      padding: 16px;
      text-align: center;
      color: #666;
    }
  `]
})
export class WeatherForecastChartComponent {
  @Input() data: any;
  
  chartOptions = computed(() => {
    return this.data ? { /* chart options based on data */ } : null;
  });
}