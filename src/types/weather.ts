export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherDataRequest {
  id: string;
  city: string | null;
  units: Units;
}

export interface WeatherDataResponse {
  current_units: {
    temperature_2m: string;
    wind_speed_10m: string;
  };
  current: {
    temperature_2m: number;
    wind_speed_10m: number;
  };
}

export interface GeocodingResult {
  name?: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface FullWeatherDataResponse extends WeatherDataResponse, GeocodingResult {}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units; // per-location, chosen at search time
  weather?: { tempC: number; code: number; fetchedAt: number }; // cached result
  status: Status; // per-item fetch lifecycle
  error?: string;
}

export type SavedLocationsAction =
  | { type: 'REFETCH'; id: SavedLocation['id'] }
  | { type: 'REMOVE'; id: SavedLocation['id'] }
  | { type: 'ADD', location: SavedLocation };
