import { Component, OnInit, AfterViewInit, OnDestroy, Input, Output, EventEmitter, ViewChild, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';
import { Store } from '@ngrx/store';
import { AppState } from '../../store/app.state';
import { selectWeatherCurrent, selectWeatherUnit } from '../../store/weather.selectors';
import { loadForecastByCoords, loadWeatherByCoords } from '../../store/actions/weather.actions';

@Component({
  selector: 'app-weather-map',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="map-container">
      <div #mapEl id="weather-map" class="map"></div>
    </div>
  `,
  styles: [`
    .map-container {
  padding: 16px;
  display: flex;
  flex-direction: column;
  height: 100%;
    }
    .map {
      height: 100%;
  min-height: 360px;
  width: 100%;
      border-radius: 4px;
    }
    :host ::ng-deep .custom-marker { background: none; border: none; }
    :host ::ng-deep .temp-marker { 
      display: flex; flex-direction: column; align-items: center;
      background-color: rgba(255,255,255,0.85); border-radius: 50%; padding: 4px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    }
    :host ::ng-deep .temp-marker img { width: 28px; height: 28px; }
    :host ::ng-deep .temp-marker span { font-weight: 700; font-size: 13px; margin-top: -4px; }
  @media (max-width: 900px) {
    .map-container { padding: 8px; }
    .map { min-height: 300px; }
  }
  @media (max-width: 600px) {
    .map-container { padding: 4px; }
    .map { min-height: 260px; border-radius: 8px; }
  }
  `]
})
export class WeatherMapComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() latitude: number = 51.505;
  @Input() longitude: number = -0.09;
  @Output() locationSelected = new EventEmitter<{ city: string; lat: number; lon: number }>();
  @ViewChild('mapEl', { static: false }) mapEl!: ElementRef<HTMLDivElement>;
  
  private map: L.Map | undefined;
  private marker: L.Marker | undefined;
  private store = inject(Store<AppState>);
  private resizeObserver?: ResizeObserver;
  private onWindowResize = () => this.map?.invalidateSize();
  private unitSuffix: '°C' | '°F' = '°C';

  ngOnInit(): void {
    // Fix for default markers in Leaflet
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'assets/marker-icon-2x.png',
  iconUrl: 'assets/marker-icon.png',
  shadowUrl: 'assets/marker-shadow.png',
    });
  }

  ngAfterViewInit(): void {
    this.initMap();

    // Track selected unit for popup rendering
    this.store.select(selectWeatherUnit).subscribe(unit => {
      this.unitSuffix = unit === 'fahrenheit' ? '°F' : '°C';
    });

    // Invalidate size after first paint to fix tile layout
    setTimeout(() => this.map?.invalidateSize(), 0);

    // Observe container resize
    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(() => this.map?.invalidateSize());
      if (this.mapEl?.nativeElement) {
        this.resizeObserver.observe(this.mapEl.nativeElement);
      }
    }

    // Also handle window resize
    window.addEventListener('resize', this.onWindowResize);
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.onWindowResize);
    this.resizeObserver?.disconnect();
  }

  private initMap(): void {
  this.map = L.map(this.mapEl.nativeElement, { zoomControl: true }).setView([this.latitude, this.longitude], 12);

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: ''
    }).addTo(this.map);
    // Invalidate when tiles load
    tileLayer.on('load', () => this.map?.invalidateSize());

    // Initialize a single marker instance
    this.marker = L.marker([this.latitude, this.longitude]).addTo(this.map);
    this.marker.bindPopup('Weather Location').openPopup();

    // Click-to-load weather by coordinates
    this.map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      console.debug('[WeatherMap] Map clicked at', lat, lng);
      if (this.marker) {
        this.marker.setLatLng([lat, lng]).bindPopup('Loading...').openPopup();
      }
      this.store.dispatch(loadWeatherByCoords({ lat, lon: lng }));
      this.store.dispatch(loadForecastByCoords({ lat, lon: lng }));
  // Emit to parent to allow patching the search form
  this.locationSelected.emit({ city: `${lat.toFixed(3)},${lng.toFixed(3)}`, lat, lon: lng });
    });

    // Center as soon as search location is set (from autocomplete/geocoding)
    this.store.select((s: AppState) => s.location.searchLocation).subscribe(loc => {
      if (!this.map || !loc) return;
      const { lat, lng } = loc;
      this.map.setView([lat, lng], 12);
      if (!this.marker) {
        this.marker = L.marker([lat, lng]).addTo(this.map);
      } else {
        this.marker.setLatLng([lat, lng]);
      }
      // Show interim popup while weather loads
      this.marker.bindPopup('Loading...').openPopup();
      setTimeout(() => this.map?.invalidateSize(), 0);
    });

    // Track current weather from store to update marker/popup
    this.store.select(selectWeatherCurrent).subscribe(current => {
      if (!this.map || !current?.coord) return;
      const { lat, lon } = current.coord;
      console.debug('[WeatherMap] Current weather update', current.name, lat, lon, current.main?.temp);
      this.map.setView([lat, lon], 13);
  // Ensure Leaflet recalculates size after animations/layout
  setTimeout(() => this.map?.invalidateSize(), 0);
      const temp = current.main?.temp;
      const iconCode = current.weather?.[0]?.icon || '';
      const desc = current.weather?.[0]?.description || '';
      const city = current.name || '';
      const customIcon = L.divIcon({
        html: `\n        <div class="temp-marker">\n          <img src="https://openweathermap.org/img/wn/${iconCode}.png" alt="">\n          <span>${Math.round(temp)}${this.unitSuffix}</span>\n        </div>\n      `,
        className: 'custom-marker',
        iconSize: [50, 50],
        iconAnchor: [25, 25]
      });
      if (!this.marker) {
        this.marker = L.marker([lat, lon], { icon: customIcon }).addTo(this.map);
      } else {
        this.marker.setLatLng([lat, lon]);
        this.marker.setIcon(customIcon);
      }
      this.marker.bindPopup(`<b>${city}</b><br>${Math.round(temp)}${this.unitSuffix} - ${desc}`).openPopup();
    });
  }
}
