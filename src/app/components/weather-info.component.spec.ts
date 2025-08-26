import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { WeatherInfoComponent } from './weather-info.component';
import { selectWeatherCurrent } from '../store/weather.selectors';
import { MatCardModule } from '@angular/material/card';
// Correctly import the model from the central models file
import { CurrentWeather } from '../models/weather.models'; 

describe('WeatherInfoComponent', () => {
  let component: WeatherInfoComponent;
  let fixture: ComponentFixture<WeatherInfoComponent>;
  let store: MockStore;

  const initialState = {
    weather: {
      currentWeather: null,
    },
  };

  // Mock data that now fully matches the CurrentWeather model
  const mockWeatherData: CurrentWeather = {
    main: { temp: 25, feels_like: 24, humidity: 70, temp_min: 20, temp_max: 30, pressure: 1012 },
    weather: [
      { 
        id: 802, 
        main: 'Clouds', 
        description: 'scattered clouds', 
        icon: '03d' 
      }
    ],
    wind: { speed: 5, deg: 180 },
    name: 'London',
    coord: { lat: 51.5074, lon: -0.1278 },
    dt: 1620000000,
    // FIX: Added the required 'type' and 'id' properties to the sys object
    sys: { 
        type: 1,
        id: 1234,
        country: 'GB', 
        sunrise: 1620000000, 
        sunset: 1620000000 
    },
    timezone: 3600,
    id: 2643743,
    cod: 200,
    base: 'stations'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WeatherInfoComponent,
        MatCardModule,
      ],
      providers: [
        provideMockStore({ initialState }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    fixture = TestBed.createComponent(WeatherInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not display the weather card when weather data is null', () => {
    const card = fixture.debugElement.query(By.css('mat-card'));
    expect(card).toBeNull();
  });

  it('should display the weather card when weather data is available', () => {
    store.overrideSelector(selectWeatherCurrent, mockWeatherData);
    store.refreshState();
    fixture.detectChanges();

    const card = fixture.debugElement.query(By.css('mat-card'));
    expect(card).not.toBeNull();
  });

  it('should render the correct weather information in the card', () => {
    store.overrideSelector(selectWeatherCurrent, mockWeatherData);
    store.refreshState();
    fixture.detectChanges();

    const cardElement = fixture.debugElement.nativeElement;
    
    const tempDiv = cardElement.querySelector('div:nth-child(2)');
    const humidityDiv = cardElement.querySelector('div:nth-child(3)');
    const windDiv = cardElement.querySelector('div:nth-child(4)');
    const conditionDiv = cardElement.querySelector('div:nth-child(5)');

    expect(tempDiv.textContent).toContain('Temperature: 25°');
    expect(humidityDiv.textContent).toContain('Humidity: 70%');
    expect(windDiv.textContent).toContain('Wind: 5 m/s');
    expect(conditionDiv.textContent).toContain('Condition: Clouds');
  });

  it('should handle cases where the weather condition array is empty', () => {
    const weatherDataNoCondition: CurrentWeather = {
      ...mockWeatherData,
      weather: [],
    };

    store.overrideSelector(selectWeatherCurrent, weatherDataNoCondition);
    store.refreshState();
    fixture.detectChanges();

    const cardElement = fixture.debugElement.nativeElement;
    const conditionDiv = cardElement.querySelector('div:nth-child(5)');

    expect(conditionDiv.textContent).toBe('Condition: ');
  });

  it('should update the view when the store emits new data after initialization', () => {
    let card = fixture.debugElement.query(By.css('mat-card'));
    expect(card).toBeNull();

    store.overrideSelector(selectWeatherCurrent, mockWeatherData);
    store.refreshState();
    fixture.detectChanges();

    card = fixture.debugElement.query(By.css('mat-card'));
    expect(card).not.toBeNull();
    const tempDiv = fixture.debugElement.nativeElement.querySelector('div:nth-child(2)');
    expect(tempDiv.textContent).toContain('Temperature: 25°');
  });
});