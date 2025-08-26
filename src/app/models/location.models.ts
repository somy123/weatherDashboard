export interface Location {
  lat: number;
  lng: number;
  city: string;
  country: string;
}

export interface LocationState {
  currentLocation: Location | null;
  searchLocation: Location | null;
  loading: boolean;
  error: string | null;
}

export interface GeocodingResult {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}