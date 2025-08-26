import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { Observable, debounceTime, distinctUntilChanged, switchMap, startWith, take } from 'rxjs';

import { AppState } from '../../store/app.state';
import { loadWeather, loadForecast, toggleUnit } from '../../store/actions/weather.actions';
import { setSearchLocation } from '../../store/actions/location.actions';
import { GeocodingService } from '../../services/geocoding.service';
import { GeocodingResult } from '../../models/location.models';
import { TemperatureUnit } from '../../models/weather.models';

@Component({
  selector: 'app-weather-search',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSlideToggleModule,
    MatIconModule,
    MatAutocompleteModule
  ],
  templateUrl: './weather-search.component.html',
  styleUrls: ['./weather-search.component.scss']
})
export class WeatherSearchComponent {
  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);
  private geocodingService = inject(GeocodingService);

  searchForm: FormGroup;
  isCelsius = signal(true);
  filteredCities$: Observable<GeocodingResult[]>;

  constructor() {
    this.searchForm = this.fb.group({
      city: ['', [Validators.required, Validators.minLength(2)]]
    });

    this.filteredCities$ = this.searchForm.get('city')!.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(value => {
        if (typeof value === 'string' && value.length >= 2) {
          return this.geocodingService.searchCities(value);
        }
        return [];
      })
    );
  }

  onSubmit(): void {
    if (this.searchForm.valid) {
      let city = this.searchForm.get('city')?.value;
      if (typeof city === 'object' && city !== null && 'name' in city) {
        city = city.name as string;
      }
      if (typeof city === 'string') {
        city = city.split(',')[0].trim();
      }
      console.log('Searching for city:', city);
      const cityName = city as string;
      // Kick off weather/forecast loads immediately
      this.searchWeather(cityName);
      // Also geocode to get coordinates so the map can zoom immediately
      this.geocodingService.searchCities(cityName).pipe(take(1)).subscribe(results => {
        const first = results && results.length ? results[0] : null;
        if (first) {
          this.store.dispatch(setSearchLocation({
            location: {
              lat: first.lat,
              lng: first.lon,
              city: first.name,
              country: first.country
            }
          }));
        }
      });
    }
  }

  onUnitToggle(): void {
    this.isCelsius.update(value => !value);
    const unit: TemperatureUnit = this.isCelsius() ? 'celsius' : 'fahrenheit';
    this.store.dispatch(toggleUnit({ unit }));
    // Refetch with new unit if a city is present
    const cityCtrl = this.searchForm.get('city');
    let city = cityCtrl?.value;
    if (typeof city === 'object' && city !== null && 'name' in city) {
      city = city.name as string;
    }
    if (typeof city === 'string' && city.trim().length > 0) {
      city = city.split(',')[0].trim();
      this.store.dispatch(loadWeather({ city }));
      this.store.dispatch(loadForecast({ city }));
    }
  }

  onCitySelect(city: GeocodingResult): void {
    this.searchForm.patchValue({ city: city.name });
    this.searchWeather(city.name);
    // Update location in store
    this.store.dispatch(setSearchLocation({
      location: {
        lat: city.lat,
        lng: city.lon,
        city: city.name,
        country: city.country
      }
    }));
  }

    displayFn(city: GeocodingResult | string): string {
    if (!city) return '';
    if (typeof city === 'string') return city;
    return `${city.name}, ${city.country}${city.state ? ', ' + city.state : ''}`;
  }

  private searchWeather(city: string): void {
    this.store.dispatch(loadWeather({ city }));
    this.store.dispatch(loadForecast({ city }));
  }
}