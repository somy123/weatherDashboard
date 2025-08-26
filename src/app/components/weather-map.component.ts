import { Component, AfterViewInit, ElementRef, ViewChild, Output, EventEmitter } from '@angular/core';
import * as L from 'leaflet';

// Fix default marker icons so they load from CDN.
const iconRetinaUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png';
const iconUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
const shadowUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';
(L.Icon.Default as any).mergeOptions({ iconRetinaUrl, iconUrl, shadowUrl });

@Component({
  selector: 'app-weather-map',
  standalone: true,
  template: `<div #mapRef style="width:100%;height:420px;border:1px solid #ccc;border-radius:6px;overflow:hidden;"></div>`
})
export class WeatherMapComponent implements AfterViewInit {
  @ViewChild('mapRef', { static: true }) mapDiv!: ElementRef<HTMLDivElement>;
  @Output() coordsSelected = new EventEmitter<{ lat: number; lon: number }>();

  private map!: L.Map;
  private marker!: L.Marker;

  ngAfterViewInit(): void {
    // Start in Paris
    this.map = L.map(this.mapDiv.nativeElement, {
      zoomControl: true
    }).setView([48.8566, 2.3522], 11);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    this.marker = L.marker([48.8566, 2.3522], { draggable: true }).addTo(this.map);

    const emit = (lat: number, lon: number) => {
      this.coordsSelected.emit({ lat, lon });
    };

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.marker.setLatLng(e.latlng);
      emit(e.latlng.lat, e.latlng.lng);
    });

    this.marker.on('dragend', () => {
      const ll = this.marker.getLatLng();
      emit(ll.lat, ll.lng);
    });
  }
}