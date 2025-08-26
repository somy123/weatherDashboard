import { TestBed } from '@angular/core/testing';
import { WeatherApiService } from './weather-api.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('WeatherApiService', () => {
  let service: WeatherApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [WeatherApiService],
    });
    service = TestBed.inject(WeatherApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should fetch weather data', () => {
    service.getWeather('Paris', 'metric').subscribe(data => {
      expect(data).toBeTruthy();
    });

    const req = httpMock.expectOne(/weather\?q=Paris/);
    expect(req.request.method).toBe('GET');
    req.flush({}); // mock data
  });
});