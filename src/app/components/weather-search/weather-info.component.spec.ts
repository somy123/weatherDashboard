import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { CurrentWeather } from '../../models/weather.models';
import { selectWeatherCurrent } from '../../store/weather.selectors';
import { AppState } from '../../store/app.state';
import { WeatherInfoComponent } from '../weather-info.component'; 

describe('WeatherInfoComponent', () => {
  let component: WeatherInfoComponent;
  let fixture: ComponentFixture<WeatherInfoComponent>;
  let mockStore: MockStore<AppState>;

  // Mock data that conforms to the CurrentWeather interface
 const mockWeather: CurrentWeather = {
    main: { temp: 25, feels_like: 24, humidity: 70, pressure: 1012, temp_min: 22, temp_max: 27 },
    wind: { speed: 10, deg: 180 },
    weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
    name: 'London',
    coord: { lon: -0.1, lat: 51.5 },
    // Corrected sys property with the missing type and id
    sys: { country: 'GB', sunrise: 1678875000, sunset: 1678918000, type: 1, id: 5091 },
    base: 'stations',
    visibility: 10000,
    clouds: { all: 0 },
    dt: 1678890000,
    id: 2643743,
    timezone: 0,
    cod: 200,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeatherInfoComponent, MatCardModule, CommonModule],
      providers: [
        provideMockStore({
          initialState: {
            weather: {
              currentWeather: null,
              unit: 'celsius'
            }
          } as AppState,
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherInfoComponent);
    component = fixture.componentInstance;
    mockStore = TestBed.inject(MockStore);
  });

  // Test case 1: Component should be created successfully.
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Test case 2: Should not display mat-card when weather data is null
  it('should not display weather info when weather data is null', fakeAsync(() => {
    mockStore.overrideSelector(selectWeatherCurrent, null);
    mockStore.refreshState();
    tick(); // Advance the fake timer for the store subscription

    fixture.detectChanges();

    const weatherCard = fixture.debugElement.query(By.css('mat-card'));
    expect(weatherCard).toBeFalsy();
    expect(component.weather()).toBeNull();
  }));

  // Test case 3: Should display mat-card and correct data when weather is present
  it('should display weather info when weather data is present', fakeAsync(() => {
    mockStore.overrideSelector(selectWeatherCurrent, mockWeather);
    mockStore.refreshState();
    tick(); // Advance the fake timer for the store subscription

    fixture.detectChanges();

    const weatherCard = fixture.debugElement.query(By.css('mat-card'));
    expect(weatherCard).toBeTruthy();
    expect(component.weather()).toEqual(mockWeather);

    // Verify the rendered content
    const cardContent = weatherCard.nativeElement.textContent;
    expect(cardContent).toContain(`Temperature: ${mockWeather.main.temp}°`);
    expect(cardContent).toContain(`Humidity: ${mockWeather.main.humidity}%`);
    expect(cardContent).toContain(`Wind: ${mockWeather.wind.speed} m/s`);
    expect(cardContent).toContain(`Condition: ${mockWeather.weather[0].main}`);
  }));
});