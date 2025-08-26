import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class MapboxService {
  mapboxgl = (window as any).mapboxgl;
  accessToken = environment.mapboxAccessToken;
}