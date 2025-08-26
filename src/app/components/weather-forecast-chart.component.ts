import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { selectWeatherForecast } from '../store/weather.selectors';
import { ForecastData } from '../models/weather.models';
import { HighchartsChartModule } from 'highcharts-angular';
import * as Highcharts from 'highcharts';

@Component({
  selector: 'app-weather-forecast-chart',
  standalone: true,
  imports: [CommonModule, HighchartsChartModule],
  template: `
    <div *ngIf="chartOptions()" class="chart-wrapper">
      <highcharts-chart
        class="chart"
        [Highcharts]="Highcharts"
        [options]="chartOptions()"
      ></highcharts-chart>
    </div>
  `
  ,
  styles: [`
    .chart { display: block; width: 100%; height: 340px; }
    @media (max-width: 900px) { .chart { height: 300px; } }
    @media (max-width: 600px) { .chart { height: 240px; } }
  `]
})
export class WeatherForecastChartComponent {
  Highcharts: typeof Highcharts = Highcharts;
  chartOptions = signal<any>(null);

  constructor(store: Store) {
    store.select(selectWeatherForecast).subscribe((forecast: ForecastData | null) => {
      if (!forecast?.list?.length) {
        this.chartOptions.set(null);
        return;
      }
      const points = forecast.list.slice(0, 24); // next 24 intervals (~3 days if 3-hourly)
      this.chartOptions.set({
        title: { text: `Forecast for ${forecast.city?.name ?? ''}`.trim() },
        xAxis: { categories: points.map(f => f.dt_txt.split(' ')[0]) },
        series: [{
          type: 'line',
          name: 'Temp',
          data: points.map(f => f.main.temp)
        }]
      });
    });
  }
}