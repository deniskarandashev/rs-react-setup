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
    weather_code: number;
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
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: Status;
  error?: string;
}

export type SavedLocationsAction =
  | { type: 'REFETCH'; id: SavedLocation['id'] }
  | {
      type: 'REFETCH_SUCCESS';
      id: SavedLocation['id'];
      weather: NonNullable<SavedLocation['weather']>;
    }
  | { type: 'REFETCH_ERROR'; id: SavedLocation['id']; error: string }
  | { type: 'REMOVE'; id: SavedLocation['id'] }
  | { type: 'ADD'; location: SavedLocation };
