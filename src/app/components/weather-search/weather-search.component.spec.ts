import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { WeatherSearchComponent } from './weather-search.component';
import { GeocodingService } from '../../services/geocoding.service';
import { loadWeather, loadForecast, toggleUnit } from '../../store/actions/weather.actions';
import { setSearchLocation } from '../../store/actions/location.actions';
import { GeocodingResult } from '../../models/location.models';

describe('WeatherSearchComponent', () => {
  let component: WeatherSearchComponent;
  let fixture: ComponentFixture<WeatherSearchComponent>;
  let mockStore: MockStore;
  let mockGeocodingService: jasmine.SpyObj<GeocodingService>;
  let dispatchSpy: jasmine.Spy;

  const mockCities: GeocodingResult[] = [
    { name: 'London', country: 'GB', lat: 51.5074, lon: -0.1278, state: 'England' },
    { name: 'Paris', country: 'FR', lat: 48.8566, lon: 2.3522 }
  ];

  beforeEach(async () => {
    mockGeocodingService = jasmine.createSpyObj('GeocodingService', ['searchCities']);
    mockGeocodingService.searchCities.and.returnValue(of(mockCities));

    await TestBed.configureTestingModule({
      imports: [
        WeatherSearchComponent,
        ReactiveFormsModule,
        NoopAnimationsModule,
        MatAutocompleteModule,
        MatFormFieldModule,
        MatInputModule,
        MatSlideToggleModule,
      ],
      providers: [
        provideMockStore({ initialState: {} }),
        { provide: GeocodingService, useValue: mockGeocodingService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherSearchComponent);
    component = fixture.componentInstance;
    mockStore = TestBed.inject(MockStore);
    dispatchSpy = spyOn(mockStore, 'dispatch');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Autocomplete Functionality', () => {
    it('should call searchCities when input value is valid', fakeAsync(() => {
      component.searchForm.get('city')?.setValue('London');
      tick(300); // Wait for debounceTime
      fixture.detectChanges();

      expect(mockGeocodingService.searchCities).toHaveBeenCalledWith('London');
      let cities: GeocodingResult[] = [];
      component.filteredCities$.subscribe(c => cities = c);
      expect(cities).toEqual(mockCities);
    }));

    it('should not call searchCities when input value is too short', fakeAsync(() => {
      component.searchForm.get('city')?.setValue('L');
      tick(300);
      fixture.detectChanges();
      expect(mockGeocodingService.searchCities).not.toHaveBeenCalled();
    }));

    it('should return an empty array if value is not a string', fakeAsync(() => {
        component.searchForm.get('city')?.setValue({ name: 'Object' });
        tick(300);
        fixture.detectChanges();
        let cities: GeocodingResult[] = [];
        component.filteredCities$.subscribe(c => cities = c);
        expect(cities).toEqual([]);
      }));
  });

  describe('Form Submission', () => {
    it('should dispatch actions for a valid city string on submit', () => {
      component.searchForm.get('city')?.setValue('Paris');
      component.onSubmit();

      expect(dispatchSpy).toHaveBeenCalledWith(loadWeather({ city: 'Paris' }));
      expect(dispatchSpy).toHaveBeenCalledWith(loadForecast({ city: 'Paris' }));
      expect(dispatchSpy).toHaveBeenCalledWith(setSearchLocation({ location: { lat: mockCities[1].lat, lng: mockCities[1].lon, city: 'Paris', country: 'FR' } }));
    });

    it('should dispatch actions for a GeocodingResult object on submit', () => {
        component.searchForm.get('city')?.setValue(mockCities[0]);
        component.onSubmit();
  
        expect(dispatchSpy).toHaveBeenCalledWith(loadWeather({ city: 'London' }));
        expect(dispatchSpy).toHaveBeenCalledWith(loadForecast({ city: 'London' }));
      });

    it('should not dispatch actions if form is invalid', () => {
      component.searchForm.get('city')?.setValue('');
      component.onSubmit();
      expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('should handle geocoding service returning no results on submit', () => {
        mockGeocodingService.searchCities.and.returnValue(of([]));
        component.searchForm.get('city')?.setValue('UnknownCity');
        component.onSubmit();
        
        // Should still dispatch weather/forecast, but not setSearchLocation
        expect(dispatchSpy).toHaveBeenCalledWith(loadWeather({ city: 'UnknownCity' }));
        expect(dispatchSpy).toHaveBeenCalledWith(loadForecast({ city: 'UnknownCity' }));
        expect(dispatchSpy).not.toHaveBeenCalledWith(jasmine.objectContaining({ type: setSearchLocation.type }));
    });
  });

  describe('Unit Toggle', () => {
    it('should toggle unit and dispatch toggleUnit action', () => {
      expect(component.isCelsius()).toBeTrue();
      component.onUnitToggle();
      expect(component.isCelsius()).toBeFalse();
      expect(dispatchSpy).toHaveBeenCalledWith(toggleUnit({ unit: 'fahrenheit' }));

      component.onUnitToggle();
      expect(component.isCelsius()).toBeTrue();
      expect(dispatchSpy).toHaveBeenCalledWith(toggleUnit({ unit: 'celsius' }));
    });

    it('should refetch weather if a city is present when toggling unit', () => {
      component.searchForm.get('city')?.setValue('London');
      component.onUnitToggle();

      expect(dispatchSpy).toHaveBeenCalledWith(loadWeather({ city: 'London' }));
      expect(dispatchSpy).toHaveBeenCalledWith(loadForecast({ city: 'London' }));
    });

    it('should not refetch weather if no city is present when toggling unit', () => {
        component.searchForm.get('city')?.setValue('');
        dispatchSpy.calls.reset(); // Reset spy after initial setup calls
        component.onUnitToggle();
  
        expect(dispatchSpy).toHaveBeenCalledWith(toggleUnit({ unit: 'fahrenheit' }));
        expect(dispatchSpy).toHaveBeenCalledTimes(1); // Only toggleUnit should be called
      });
  });

  describe('City Selection', () => {
    it('should dispatch actions when a city is selected from autocomplete', () => {
      component.onCitySelect(mockCities[0]);

      expect(component.searchForm.get('city')?.value).toBe('London');
      expect(dispatchSpy).toHaveBeenCalledWith(loadWeather({ city: 'London' }));
      expect(dispatchSpy).toHaveBeenCalledWith(loadForecast({ city: 'London' }));
      expect(dispatchSpy).toHaveBeenCalledWith(setSearchLocation({ location: { lat: mockCities[0].lat, lng: mockCities[0].lon, city: 'London', country: 'GB' } }));
    });
  });

  describe('Display Function', () => {
    it('should display city name and country correctly', () => {
      expect(component.displayFn(mockCities[1])).toBe('Paris, FR');
    });

    it('should include state if it exists', () => {
        expect(component.displayFn(mockCities[0])).toBe('London, GB, England');
    });

    it('should return the value if it is a string', () => {
      expect(component.displayFn('Manual Input')).toBe('Manual Input');
    });

    it('should return an empty string for null or undefined input', () => {
        expect(component.displayFn(null as any)).toBe('');
    });
  });
});