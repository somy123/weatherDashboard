import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-weather-dashboard',
  standalone: true,
  template: `
    <app-weather-form />
    <app-weather-map />
    <app-weather-info />
    <app-weather-forecast-chart />
    <app-chatbot />
  `,
  imports: [
    WeatherFormComponent,
    WeatherMapComponent,
    WeatherInfoComponent,
    WeatherForecastChartComponent,
    ChatbotComponent,
  ],
})
export class WeatherDashboardComponent {}