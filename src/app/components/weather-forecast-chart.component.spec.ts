import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { WeatherForecastChartComponent } from './weather-forecast-chart.component';
import { selectWeatherForecast } from '../store/weather.selectors';
import { ForecastData } from '../models/weather.models';
import { Component, Input } from '@angular/core';

// --- Mock for the HighchartsChartComponent ---
@Component({
  selector: 'highcharts-chart',
  template: '',
  standalone: true,
})
class MockHighchartsChartComponent {
  @Input() Highcharts: any;
  @Input() options: any;
}

describe('WeatherForecastChartComponent', () => {
  let component: WeatherForecastChartComponent;
  let fixture: ComponentFixture<WeatherForecastChartComponent>;
  let store: MockStore;

  const initialState = {
    weather: {
      forecast: null,
    },
  };

  // Create mock forecast data for testing
  const mockForecast: ForecastData = {
    list: Array.from({ length: 30 }, (_, i) => ({
      dt: 1620000000 + i * 3600,
      // FIX: Added the missing 'feels_like' property to the main object
      main: { 
        temp: 20 + i, 
        feels_like: 19 + i, // Added missing property
        temp_min: 18, 
        temp_max: 22, 
        pressure: 1012, 
        humidity: 50, 
        sea_level: 1012, 
        grnd_level: 1012, 
        temp_kf: 0 
      },
      weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
      clouds: { all: 0 },
      wind: { speed: 5, deg: 180 },
      visibility: 10000,
      pop: 0,
      sys: { pod: 'd' },
      dt_txt: `2025-05-03 12:00:0${i}`,
    })),
    city: { id: 1, name: 'London', coord: { lat: 51.5074, lon: -0.1278 }, country: 'GB', population: 1000000, timezone: 3600, sunrise: 1620000000, sunset: 1620000000 },
    cod: '200',
    message: 0,
    cnt: 40,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WeatherForecastChartComponent,
        MockHighchartsChartComponent,
      ],
      providers: [
        provideMockStore({ initialState }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    fixture = TestBed.createComponent(WeatherForecastChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not display the chart when forecast data is null', () => {
    const chartWrapper = fixture.debugElement.query(By.css('.chart-wrapper'));
    expect(component.chartOptions()).toBeNull();
    expect(chartWrapper).toBeNull();
  });

  it('should not display the chart when forecast list is empty', () => {
    store.overrideSelector(selectWeatherForecast, { ...mockForecast, list: [] });
    store.refreshState();
    fixture.detectChanges();

    const chartWrapper = fixture.debugElement.query(By.css('.chart-wrapper'));
    expect(component.chartOptions()).toBeNull();
    expect(chartWrapper).toBeNull();
  });

  it('should display the chart and set chartOptions when valid forecast data is available', () => {
    store.overrideSelector(selectWeatherForecast, mockForecast);
    store.refreshState();
    fixture.detectChanges();

    const chartWrapper = fixture.debugElement.query(By.css('.chart-wrapper'));
    expect(chartWrapper).not.toBeNull();
    expect(component.chartOptions()).not.toBeNull();
  });

  it('should configure chartOptions correctly from forecast data', () => {
    store.overrideSelector(selectWeatherForecast, mockForecast);
    store.refreshState();
    fixture.detectChanges();

    const options = component.chartOptions();
    const expectedPoints = mockForecast.list.slice(0, 24);

    expect(options.title.text).toBe('Forecast for London');
    expect(options.xAxis.categories.length).toBe(24);
    expect(options.xAxis.categories[0]).toBe(expectedPoints[0].dt_txt.split(' ')[0]);
    expect(options.series.length).toBe(1);
    expect(options.series[0].type).toBe('line');
    expect(options.series[0].data.length).toBe(24);
    expect(options.series[0].data[0]).toBe(expectedPoints[0].main.temp);
  });

  it('should handle forecast data where city name is missing', () => {
    const forecastNoCityName = { ...mockForecast, city: { ...mockForecast.city, name: '' } };
    store.overrideSelector(selectWeatherForecast, forecastNoCityName);
    store.refreshState();
    fixture.detectChanges();

    const options = component.chartOptions();
    expect(options.title.text).toBe('Forecast for');
  });

  it('should update the chart when store data changes from null to valid', () => {
    expect(fixture.debugElement.query(By.css('.chart-wrapper'))).toBeNull();

    store.overrideSelector(selectWeatherForecast, mockForecast);
    store.refreshState();
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('.chart-wrapper'))).not.toBeNull();
  });

  it('should remove the chart when store data changes from valid to null', () => {
    store.overrideSelector(selectWeatherForecast, mockForecast);
    store.refreshState();
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.chart-wrapper'))).not.toBeNull();

    store.overrideSelector(selectWeatherForecast, null);
    store.refreshState();
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('.chart-wrapper'))).toBeNull();
  });
});