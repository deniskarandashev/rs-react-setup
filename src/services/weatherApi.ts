import type {
  GeocodingResult,
  WeatherDataResponse,
  Units,
  FullWeatherDataResponse,
} from '../types/weather';
import { isAbortError, WeatherApiError } from './errorUtil';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isGeocodingResult(value: unknown): value is GeocodingResult {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    Number.isFinite(value.latitude) &&
    typeof value.longitude === 'number' &&
    Number.isFinite(value.longitude) &&
    (value.country === undefined || typeof value.country === 'string')
  );
}

function isWeatherDataResponse(value: unknown): value is WeatherDataResponse {
  if (!isRecord(value) || !isRecord(value.current) || !isRecord(value.current_units)) {
    return false;
  }

  const current = value.current;
  const currentUnits = value.current_units;

  return (
    typeof current.temperature_2m === 'number' &&
    Number.isFinite(current.temperature_2m) &&
    typeof current.weather_code === 'number' &&
    Number.isFinite(current.weather_code) &&
    typeof current.wind_speed_10m === 'number' &&
    Number.isFinite(current.wind_speed_10m) &&
    typeof currentUnits.temperature_2m === 'string' &&
    typeof currentUnits.wind_speed_10m === 'string'
  );
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(url, { signal });
  } catch (error: unknown) {
    if (signal.aborted || isAbortError(error)) {
      throw error;
    }

    if (error instanceof TypeError) {
      throw new WeatherApiError('network');
    }

    throw error;
  }

  if (!response.ok) {
    if (response.status === 400) {
      throw new WeatherApiError('invalid-request');
    }
    if (response.status === 429) {
      throw new WeatherApiError('rate-limit');
    }

    throw new WeatherApiError('server');
  }

  try {
    return await response.json();
  } catch (error: unknown) {
    if (signal.aborted || isAbortError(error)) {
      throw error;
    }

    throw new WeatherApiError('invalid-response');
  }
}

export async function searchCity(city: string, signal: AbortSignal): Promise<GeocodingResult> {
  const params = new URLSearchParams({
    name: city,
    count: '10',
    language: 'en',
    format: 'json',
  });

  const url = `https://geocoding-api.open-meteo.com/v1/search?${params}`;
  const data: unknown = await fetchJson(url, signal);

  if (!isRecord(data)) {
    throw new WeatherApiError('invalid-response');
  }

  const results = data.results;
  if (results === undefined || results === null) {
    throw new WeatherApiError('city-not-found');
  }
  if (!Array.isArray(results)) {
    throw new WeatherApiError('invalid-response');
  }
  if (results.length === 0) {
    throw new WeatherApiError('city-not-found');
  }

  const firstResult: unknown = results[0];
  if (!isGeocodingResult(firstResult)) {
    throw new WeatherApiError('invalid-response');
  }

  return firstResult;
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<FullWeatherDataResponse> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code,wind_speed_10m',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
    wind_speed_unit: units === 'metric' ? 'kmh' : 'mph',
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params}`;
  const data: unknown = await fetchJson(url, signal);

  if (!isWeatherDataResponse(data)) {
    throw new WeatherApiError('invalid-response');
  }
  return { ...data, latitude, longitude };
}
