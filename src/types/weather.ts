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
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}
