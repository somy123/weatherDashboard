import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import { HighchartsChartModule } from 'highcharts-angular';
import * as Highcharts from 'highcharts';
import { WeatherForecastChartComponent } from '../weather-forecast-chart.component';
import { ForecastData } from '../../models/weather.models';
import { selectWeatherForecast } from '../../store/weather.selectors';

describe('WeatherForecastChartComponent', () => {
  let component: WeatherForecastChartComponent;
  let fixture: ComponentFixture<WeatherForecastChartComponent>;
  let mockStore: MockStore;

  // Mock forecast data with a complete structure to satisfy the component's logic
  const mockForecastData: ForecastData = {
    cod: '200',
    message: 0,
    cnt: 40,
    city: { id: 123, name: 'London', coord: { lat: 0, lon: 0 }, country: 'GB', population: 0, timezone: 0, sunrise: 0, sunset: 0 },
    list: Array.from({ length: 25 }, (_, i) => ({
      dt: i,
      main: { temp: 20 + i, feels_like: 0, temp_min: 0, temp_max: 0, pressure: 0, humidity: 0 },
      weather: [{ id: 0, main: 'Clouds', description: 'cloudy', icon: '04d' }],
      clouds: { all: 0 },
      wind: { speed: 0, deg: 0 },
      visibility: 0,
      pop: 0,
      sys: { pod: 'd' },
      dt_txt: `2024-01-01 0${i}:00:00`
    }))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeatherForecastChartComponent, HighchartsChartModule],
      providers: [
        provideMockStore({ initialState: {} }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherForecastChartComponent);
    component = fixture.componentInstance;
    mockStore = TestBed.inject(MockStore);
  });

  // Test case 1: Component should be created successfully.
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Test case 2: Chart should not be rendered when forecast data is null
  it('should not render the chart when forecast data is null', fakeAsync(() => {
    // Override the selector to return null
    mockStore.overrideSelector(selectWeatherForecast, null);
    mockStore.refreshState();
    tick(); // Wait for the observable to emit

    // Expect the chartOptions signal to be null
    expect(component.chartOptions()).toBeNull();
    // Expect the chart wrapper div to be absent
    const chartWrapper = fixture.debugElement.query(By.css('.chart-wrapper'));
    expect(chartWrapper).toBeFalsy();
  }));
  
  // Test case 3: Chart should not be rendered when forecast data list is empty
  it('should not render the chart when forecast data list is empty', fakeAsync(() => {
    const emptyForecast: ForecastData = { ...mockForecastData, list: [] };
    mockStore.overrideSelector(selectWeatherForecast, emptyForecast);
    mockStore.refreshState();
    tick();

    // Expect the chartOptions signal to be null
    expect(component.chartOptions()).toBeNull();
    // Expect the chart wrapper div to be absent
    const chartWrapper = fixture.debugElement.query(By.css('.chart-wrapper'));
    expect(chartWrapper).toBeFalsy();
  }));

  // Test case 4: Chart should be rendered with correct options when data is available
  it('should render the chart with correct options when data is available', fakeAsync(() => {
    // Override the selector to return the mock data
    mockStore.overrideSelector(selectWeatherForecast, mockForecastData);
    mockStore.refreshState();
    tick();

    // Expect the chartOptions signal to be a valid object
    expect(component.chartOptions()).not.toBeNull();
    expect(component.chartOptions()).toBeDefined();

    // Verify the title of the chart options
    expect(component.chartOptions().title.text).toBe('Forecast for London');

    // Verify the xAxis categories are correctly mapped
    const expectedCategories = mockForecastData.list.slice(0, 24).map(f => f.dt_txt.split(' ')[0]);
    expect(component.chartOptions().xAxis.categories).toEqual(expectedCategories);

    // Verify the series data is correctly mapped
    const expectedSeriesData = mockForecastData.list.slice(0, 24).map(f => f.main.temp);
    expect(component.chartOptions().series[0].data).toEqual(expectedSeriesData);

    // Trigger change detection to render the chart
    fixture.detectChanges();
    const chartWrapper = fixture.debugElement.query(By.css('.chart-wrapper'));
    expect(chartWrapper).toBeTruthy();
  }));
});