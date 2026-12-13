import { getWeatherErrorMessage, isAbortError, WeatherApiError } from './errorUtil';

describe('weather error utilities', () => {
  it.each([
    ['city-not-found', 'City not found. Check the spelling and try again.'],
    ['invalid-request', 'The weather request was invalid. Please try again.'],
    [
      'invalid-response',
      'The weather service returned an unexpected response. Please try again later.',
    ],
    [
      'network',
      'Unable to connect to the weather service. Check your internet connection and try again.',
    ],
    ['rate-limit', 'The weather service is receiving too many requests. Please try again shortly.'],
    ['server', 'The weather service is temporarily unavailable. Please try again later.'],
    ['unknown', 'Unable to load weather data. Please try again.'],
  ] as const)('maps %s errors to a user-facing message', (type, message) => {
    expect(getWeatherErrorMessage(new WeatherApiError(type))).toBe(message);
  });

  it('uses a fallback for other errors and identifies abort errors safely', () => {
    expect(getWeatherErrorMessage(new Error('private detail'))).toBe(
      'Unable to load weather data. Please try again.',
    );
    expect(isAbortError(new DOMException('cancelled', 'AbortError'))).toBe(true);
    expect(isAbortError({ name: 'AbortError' })).toBe(true);
    expect(isAbortError(null)).toBe(false);
    expect(isAbortError('AbortError')).toBe(false);
  });
});
