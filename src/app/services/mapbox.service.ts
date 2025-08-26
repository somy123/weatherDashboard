import { Injectable } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MapboxService {
  private map: mapboxgl.Map | null = null;
  private marker: mapboxgl.Marker | null = null;

  constructor() {
    (mapboxgl as any).accessToken = environment.mapboxAccessToken;
  }

  initializeMap(container: string | HTMLElement): mapboxgl.Map {
    this.map = new mapboxgl.Map({
      container,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [0, 0],
      zoom: 2
    });

    return this.map;
  }

  addMarker(lng: number, lat: number, popup?: string): mapboxgl.Marker {
    if (!this.map) return new mapboxgl.Marker();

    // Remove existing marker
    if (this.marker) {
      this.marker.remove();
    }

    this.marker = new mapboxgl.Marker()
      .setLngLat([lng, lat])
      .addTo(this.map);

    if (popup) {
      const popupElement = new mapboxgl.Popup()
        .setHTML(popup);
      this.marker.setPopup(popupElement);
    }

    return this.marker;
  }

  flyTo(lng: number, lat: number, zoom: number = 10): void {
    if (!this.map) return;

    this.map.flyTo({
      center: [lng, lat],
      zoom,
      essential: true
    });
  }

  onMapClick(callback: (coords: { lng: number; lat: number }) => void): void {
    if (!this.map) return;

    this.map.on('click', (e) => {
      callback({
        lng: e.lngLat.lng,
        lat: e.lngLat.lat
      });
    });
  }

  getMap(): mapboxgl.Map | null {
    return this.map;
  }
}