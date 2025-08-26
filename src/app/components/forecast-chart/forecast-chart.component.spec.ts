import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ForecastChartComponent } from './forecast-chart.component';
import { ForecastData } from '../../models/weather.models';
import { CommonModule } from '@angular/common';

describe('ForecastChartComponent', () => {
  let component: ForecastChartComponent;
  let fixture: ComponentFixture<ForecastChartComponent>;

  // A reusable mock for valid forecast data
  const mockForecastData: ForecastData = {
    list: [
      {
        dt: 1678886400, // A specific timestamp for predictable time formatting
        main: { temp: 15.4, feels_like: 14, temp_min: 10, temp_max: 20, pressure: 1012, humidity: 50 },
        weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
        dt_txt: '2023-03-15 12:00:00',
        clouds: { all: 0 }, 
        wind: { speed: 5, deg: 180 }, 
        visibility: 10000, 
        pop: 0
      },
      {
        dt: 1678897200,
        main: { temp: 18.9, feels_like: 18, temp_min: 15, temp_max: 22, pressure: 1013, humidity: 55 },
        weather: [{ id: 801, main: 'Clouds', description: 'few clouds', icon: '02d' }],
        dt_txt: '2023-03-15 15:00:00',
        clouds: { all: 20 }, 
        wind: { speed: 6, deg: 190 }, 
        visibility: 10000, 
        pop: 0
      }
    ],
    city: { id: 1, name: 'Test City', coord: { lat: 0, lon: 0 }, country: 'TC', population: 1, timezone: 0, sunrise: 0, sunset: 0 },
    cod: '200', message: 0, cnt: 2
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastChartComponent, CommonModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('When no forecast data is available', () => {
    it('should display "No forecast data available" when forecastData is null', () => {
      component.forecastData = null;
      fixture.detectChanges();
      const noDataElement = fixture.debugElement.query(By.css('.no-data'));
      expect(noDataElement.nativeElement.textContent).toContain('No forecast data available');
    });

    it('should display "No forecast data available" when forecastData.list is empty', () => {
      component.forecastData = { ...mockForecastData, list: [] };
      fixture.detectChanges();
      const noDataElement = fixture.debugElement.query(By.css('.no-data'));
      expect(noDataElement.nativeElement.textContent).toContain('No forecast data available');
    });
  });

  describe('When forecast data is available', () => {
    beforeEach(() => {
      component.forecastData = mockForecastData;
      fixture.detectChanges();
    });

    it('should display forecast items and hide the no-data message', () => {
      const forecastItemsContainer = fixture.debugElement.query(By.css('.forecast-items'));
      const noDataElement = fixture.debugElement.query(By.css('.no-data'));
      
      expect(forecastItemsContainer).toBeTruthy();
      expect(noDataElement).toBeNull();
    });

    it('should render the correct number of forecast items', () => {
      const forecastItems = fixture.debugElement.queryAll(By.css('.forecast-item'));
      expect(forecastItems.length).toBe(2);
    });

    it('should display the correct data in a forecast item', () => {
      const firstItem = fixture.debugElement.query(By.css('.forecast-item'));
      
      const time = firstItem.query(By.css('.time')).nativeElement.textContent;
      const temp = firstItem.query(By.css('.temp')).nativeElement.textContent;
      const desc = firstItem.query(By.css('.description')).nativeElement.textContent;
      const icon = firstItem.query(By.css('img')).nativeElement;

      expect(time).toContain('AM');
      expect(temp).toContain('15°');
      expect(desc).toContain('clear sky');
      expect(icon.src).toContain('01d@2x.png');
    });
  });

  describe('Helper Methods', () => {
    it('formatTime should format a timestamp correctly', () => {
      // Test a specific PM timestamp
      const timestamp = 1678908000; // 2023-03-15 19:00:00 UTC
      const formattedTime = component.formatTime(timestamp);
      expect(formattedTime).toContain('7 PM');
    });
  });
});