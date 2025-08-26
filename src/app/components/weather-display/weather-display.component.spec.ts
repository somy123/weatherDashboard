import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WeatherDisplayComponent } from './weather-display.component';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('WeatherDisplayComponent', () => {
  let component: WeatherDisplayComponent;
  let fixture: ComponentFixture<WeatherDisplayComponent>;

  // A complete mock data object to be reused
  const mockWeatherData = {
    main: {
      temp: 25.5,
      feels_like: 24.8,
      humidity: 65
    },
    weather: [
      { description: 'scattered clouds' }
    ],
    wind: {
      speed: 5.2
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WeatherDisplayComponent,
        CommonModule,
        MatCardModule,
        MatIconModule,
        NoopAnimationsModule // Added for Angular Material components
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherDisplayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display "No weather data available" by default when weatherData is undefined', () => {
    const noDataElement = fixture.debugElement.query(By.css('.no-data'));
    const weatherInfoElement = fixture.debugElement.query(By.css('.weather-info'));

    expect(noDataElement).toBeTruthy();
    expect(noDataElement.nativeElement.textContent).toContain('No weather data available');
    expect(weatherInfoElement).toBeNull();
  });

  it('should display "No weather data available" when weatherData is explicitly set to null', () => {
    component.weatherData = null;
    fixture.detectChanges();

    const noDataElement = fixture.debugElement.query(By.css('.no-data'));
    expect(noDataElement).toBeTruthy();
  });

  it('should display the weather info card when valid weatherData is provided', () => {
    component.weatherData = mockWeatherData;
    fixture.detectChanges();

    const noDataElement = fixture.debugElement.query(By.css('.no-data'));
    const weatherInfoElement = fixture.debugElement.query(By.css('.weather-info'));

    expect(weatherInfoElement).toBeTruthy();
    expect(noDataElement).toBeNull();
  });

  it('should render all weather details correctly', () => {
    component.weatherData = mockWeatherData;
    fixture.detectChanges();

    const tempElement = fixture.debugElement.query(By.css('.temperature')).nativeElement;
    const descElement = fixture.debugElement.query(By.css('.description')).nativeElement;
    const detailsElements = fixture.debugElement.queryAll(By.css('.details div'));

    // The number pipe '1.0-0' rounds the number up
    expect(tempElement.textContent.trim()).toBe('26°');
    expect(descElement.textContent.trim()).toBe('scattered clouds');
    expect(detailsElements[0].nativeElement.textContent).toContain('Feels like: 25°');
    expect(detailsElements[1].nativeElement.textContent).toContain('Humidity: 65%');
    expect(detailsElements[2].nativeElement.textContent).toContain('Wind: 5.2 m/s');
  });

  it('should render gracefully if the weather array is empty', () => {
    component.weatherData = { ...mockWeatherData, weather: [] };
    fixture.detectChanges();

    const descElement = fixture.debugElement.query(By.css('.description')).nativeElement;
    // Optional chaining results in an empty string
    expect(descElement.textContent.trim()).toBe('');
  });

  it('should render gracefully if the main object is missing', () => {
    component.weatherData = { ...mockWeatherData, main: undefined };
    fixture.detectChanges();

    const tempElement = fixture.debugElement.query(By.css('.temperature')).nativeElement;
    const detailsElements = fixture.debugElement.queryAll(By.css('.details div'));

    expect(tempElement.textContent.trim()).toBe('°'); // Only the degree symbol remains
    expect(detailsElements[0].nativeElement.textContent).toContain('Feels like: °');
    expect(detailsElements[1].nativeElement.textContent).toContain('Humidity: %');
  });

  it('should render gracefully if the wind object is missing', () => {
    component.weatherData = { ...mockWeatherData, wind: undefined };
    fixture.detectChanges();

    const windElement = fixture.debugElement.queryAll(By.css('.details div'))[2].nativeElement;
    expect(windElement.textContent).toContain('Wind: m/s');
  });
});