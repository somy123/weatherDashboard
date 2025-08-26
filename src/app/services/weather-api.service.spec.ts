import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { WeatherApiService, CurrentWeather, ForecastData } from './weather-api.service';
import { environment } from '../../environments/environment';

describe('WeatherApiService', () => {
  let service: WeatherApiService;
  let httpMock: HttpTestingController;
  const apiKey = environment.openWeatherApiKey;
  const baseUrl = environment.apiBaseUrl || 'https://api.openweathermap.org/data/2.5';

  // Mock data for successful responses
  const mockWeatherData: CurrentWeather = {
    main: { temp: 20, feels_like: 18, humidity: 65 },
    weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
    wind: { speed: 3.5 },
    name: 'Paris',
    coord: { lat: 48.8566, lon: 2.3522 }
  };

  const mockForecastData: ForecastData = {
    list: [
      { dt: 1690000000, main: { temp: 22 }, weather: [{ description: 'clear sky' }], dt_txt: '2025-08-25 12:00:00' }
    ]
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [WeatherApiService]
    });

    service = TestBed.inject(WeatherApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Make sure that there are no outstanding requests
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCurrentWeather', () => {
    it('should fetch current weather by city using metric units by default', () => {
      service.getCurrentWeather('Paris').subscribe(data => {
        expect(data).toEqual(mockWeatherData);
      });

      const req = httpMock.expectOne(`${baseUrl}/weather?q=Paris&units=metric&appid=${apiKey}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockWeatherData);
    });

    it('should fetch current weather by city using imperial units', () => {
      service.getCurrentWeather('London', 'imperial').subscribe(data => {
        expect(data).toEqual(mockWeatherData);
      });

      const req = httpMock.expectOne(`${baseUrl}/weather?q=London&units=imperial&appid=${apiKey}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockWeatherData);
    });

    it('should handle city names with spaces correctly', () => {
        service.getCurrentWeather('New York').subscribe(data => {
            expect(data).toEqual(mockWeatherData);
        });
        
        const encodedCity = encodeURIComponent('New York');
        const req = httpMock.expectOne(`${baseUrl}/weather?q=${encodedCity}&units=metric&appid=${apiKey}`);
        req.flush(mockWeatherData);
    });

    it('should handle HTTP errors', () => {
      service.getCurrentWeather('UnknownCity').subscribe({
        next: () => fail('should have failed with a 404 error'),
        error: (error) => {
          expect(error.status).toBe(404);
        },
      });

      const req = httpMock.expectOne(`${baseUrl}/weather?q=UnknownCity&units=metric&appid=${apiKey}`);
      req.flush('City not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('getCurrentWeatherByCoords', () => {
    it('should fetch current weather by coordinates', () => {
      service.getCurrentWeatherByCoords(51.5074, -0.1278).subscribe(data => {
        expect(data).toEqual(mockWeatherData);
      });

      const req = httpMock.expectOne(`${baseUrl}/weather?lat=51.5074&lon=-0.1278&units=metric&appid=${apiKey}`);
      req.flush(mockWeatherData);
    });

    it('should handle HTTP errors for coordinates', () => {
        service.getCurrentWeatherByCoords(999, 999).subscribe({
          next: () => fail('should have failed with a 500 error'),
          error: (error) => {
            expect(error.status).toBe(500);
          },
        });
  
        const req = httpMock.expectOne(`${baseUrl}/weather?lat=999&lon=999&units=metric&appid=${apiKey}`);
        req.flush('Server error', { status: 500, statusText: 'Server Error' });
      });
  });

  describe('getForecast', () => {
    it('should fetch forecast by city', () => {
      service.getForecast('Paris').subscribe(data => {
        expect(data.list.length).toBe(1);
      });

      const req = httpMock.expectOne(`${baseUrl}/forecast?q=Paris&units=metric&appid=${apiKey}`);
      req.flush(mockForecastData);
    });

    it('should handle HTTP errors for forecast', () => {
        service.getForecast('ErrorCity').subscribe({
          next: () => fail('should have failed with a 404 error'),
          error: (error) => {
            expect(error.status).toBe(404);
          },
        });
  
        const req = httpMock.expectOne(`${baseUrl}/forecast?q=ErrorCity&units=metric&appid=${apiKey}`);
        req.flush('City not found', { status: 404, statusText: 'Not Found' });
      });
  });

  describe('getForecastByCoords', () => {
    it('should fetch forecast by coordinates', () => {
      service.getForecastByCoords(48.8566, 2.3522).subscribe(data => {
        expect(data.list[0].main.temp).toBe(22);
      });

      const req = httpMock.expectOne(`${baseUrl}/forecast?lat=48.8566&lon=2.3522&units=metric&appid=${apiKey}`);
      req.flush(mockForecastData);
    });
  });

  describe('Legacy Methods', () => {
    it('getWeather should call getCurrentWeather', () => {
      service.getWeather('Paris', 'metric').subscribe(data => {
        expect(data.name).toBe('Paris');
      });

      const req = httpMock.expectOne(`${baseUrl}/weather?q=Paris&units=metric&appid=${apiKey}`);
      req.flush(mockWeatherData);
    });

    it('getWeatherByCoords should call getCurrentWeatherByCoords', () => {
      service.getWeatherByCoords(52.52, 13.405, 'metric').subscribe(data => {
        expect(data).toEqual(mockWeatherData);
      });

      const req = httpMock.expectOne(`${baseUrl}/weather?lat=52.52&lon=13.405&units=metric&appid=${apiKey}`);
      req.flush(mockWeatherData);
    });
  });
});