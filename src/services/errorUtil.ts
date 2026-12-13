import type { WeatherErrorType } from '../types/error';

export class WeatherApiError extends Error {
  public readonly type: WeatherErrorType;

  constructor(type: WeatherErrorType) {
    super('Weather API request failed');
    this.name = 'WeatherApiError';
    this.type = type;
  }
}

export function getWeatherErrorMessage(error: unknown): string {
  if (error instanceof WeatherApiError) {
    switch (error.type) {
      case 'city-not-found':
        return 'City not found. Check the spelling and try again.';
      case 'invalid-request':
        return 'The weather request was invalid. Please try again.';
      case 'invalid-response':
        return 'The weather service returned an unexpected response. Please try again later.';
      case 'network':
        return 'Unable to connect to the weather service. Check your internet connection and try again.';
      case 'rate-limit':
        return 'The weather service is receiving too many requests. Please try again shortly.';
      case 'server':
        return 'The weather service is temporarily unavailable. Please try again later.';
      case 'unknown':
        break;
    }
  }

  return 'Unable to load weather data. Please try again.';
}

export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}
