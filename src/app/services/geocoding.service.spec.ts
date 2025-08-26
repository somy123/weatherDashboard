import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { GeocodingService } from './geocoding.service';
import { environment } from '../../environments/environment';
import { GeocodingResult } from '../models/location.models';

describe('GeocodingService', () => {
  let service: GeocodingService;
  let httpMock: HttpTestingController;
  const apiKey = environment.openWeatherApiKey;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [GeocodingService],
    });

    service = TestBed.inject(GeocodingService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  // Verify that there are no outstanding HTTP requests after each test
  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('searchCities', () => {
    it('should return geocoding results for a valid city', () => {
      const dummyResult: GeocodingResult[] = [{ name: 'Paris', lat: 48.8566, lon: 2.3522, country: 'FR' }];
      const testQuery = 'Paris';

      service.searchCities(testQuery).subscribe((res) => {
        expect(res).toEqual(dummyResult);
      });

      const req = httpMock.expectOne(
        `https://api.openweathermap.org/geo/1.0/direct?q=${testQuery}&limit=5&appid=${apiKey}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(dummyResult);
    });

    it('should handle API returning an empty array', () => {
        const testQuery = 'UnknownCity';
        service.searchCities(testQuery).subscribe((res) => {
            expect(res).toEqual([]);
        });

        const req = httpMock.expectOne(
            `https://api.openweathermap.org/geo/1.0/direct?q=${testQuery}&limit=5&appid=${apiKey}`
        );
        req.flush([]); // Flush with an empty array
    });

    it('should handle HTTP errors', () => {
      const testQuery = 'ErrorCity';
      const errorMessage = '404 Not Found';

      service.searchCities(testQuery).subscribe({
        next: () => fail('should have failed with a 404 error'),
        error: (error) => {
          expect(error.status).toBe(404);
          expect(error.statusText).toBe('Not Found');
        },
      });

      const req = httpMock.expectOne(
        `https://api.openweathermap.org/geo/1.0/direct?q=${testQuery}&limit=5&appid=${apiKey}`
      );
      // Respond with a mock error
      req.flush(errorMessage, { status: 404, statusText: 'Not Found' });
    });
  });

  describe('reverseGeocode', () => {
    it('should return a city name for valid coordinates', () => {
      const dummyResult: GeocodingResult[] = [{ name: 'Paris', lat: 48.8566, lon: 2.3522, country: 'FR' }];
      const lat = 48.8566;
      const lon = 2.3522;

      service.reverseGeocode(lat, lon).subscribe((res) => {
        expect(res).toEqual(dummyResult);
      });

      const req = httpMock.expectOne(
        `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(dummyResult);
    });
    
    it('should handle API returning an empty array for unknown coordinates', () => {
        const lat = 0;
        const lon = 0;
        service.reverseGeocode(lat, lon).subscribe((res) => {
            expect(res).toEqual([]);
        });

        const req = httpMock.expectOne(
            `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`
        );
        req.flush([]);
    });

    it('should handle HTTP errors during reverse geocoding', () => {
      const lat = -999;
      const lon = -999;
      const errorMessage = '500 Server Error';

      service.reverseGeocode(lat, lon).subscribe({
        next: () => fail('should have failed with a 500 error'),
        error: (error) => {
          expect(error.status).toBe(500);
          expect(error.statusText).toBe('Server Error');
        },
      });

      const req = httpMock.expectOne(
        `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`
      );
      req.flush(errorMessage, { status: 500, statusText: 'Server Error' });
    });
  });
});