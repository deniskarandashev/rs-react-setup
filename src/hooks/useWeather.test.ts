import { renderHook, waitFor } from '@testing-library/react';
import { fetchWeather, searchCity } from '../services/weatherApi';
import { useWeather } from './useWeather';

vi.mock('../services/weatherApi', () => ({
  fetchWeather: vi.fn(),
  searchCity: vi.fn(),
}));

const mockedFetchWeather = vi.mocked(fetchWeather);
const mockedSearchCity = vi.mocked(searchCity);

const weather = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.405,
  current: { temperature_2m: 18, weather_code: 3, wind_speed_10m: 12 },
  current_units: { temperature_2m: '°C', wind_speed_10m: 'km/h' },
};

describe('useWeather', () => {
  beforeEach(() => {
    mockedFetchWeather.mockReset();
    mockedSearchCity.mockReset();
  });

  it('returns idle when no valid request is provided', () => {
    const { result } = renderHook(() => useWeather(null));
    expect(result.current).toEqual({ weather: null, status: 'idle', error: null });

    const blankRequest = renderHook(() =>
      useWeather({ id: 'blank', city: '   ', units: 'metric' }),
    );
    expect(blankRequest.result.current.status).toBe('idle');
    expect(mockedSearchCity).not.toHaveBeenCalled();
  });

  it('loads city coordinates and weather for a request', async () => {
    mockedSearchCity.mockResolvedValue({ name: 'Berlin', latitude: 52.52, longitude: 13.405 });
    mockedFetchWeather.mockResolvedValue(weather);
    const { result } = renderHook(() =>
      useWeather({ id: 'request-1', city: ' Berlin ', units: 'metric' }),
    );

    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(mockedSearchCity).toHaveBeenCalledWith('Berlin', expect.any(AbortSignal));
    expect(mockedFetchWeather).toHaveBeenCalledWith(
      52.52,
      13.405,
      'metric',
      expect.any(AbortSignal),
    );
    expect(result.current.weather).toEqual(weather);
  });

  it('exposes a readable error when the city lookup fails', async () => {
    mockedSearchCity.mockRejectedValue(new Error('offline'));
    const { result } = renderHook(() =>
      useWeather({ id: 'request-2', city: 'Berlin', units: 'metric' }),
    );

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error).toBe('Unable to load weather data. Please try again.');
    expect(mockedFetchWeather).not.toHaveBeenCalled();
  });

  it('cancels the previous request when the request changes', async () => {
    let firstSignal: AbortSignal | undefined;
    mockedSearchCity
      .mockImplementationOnce((_city, signal) => {
        firstSignal = signal;
        return new Promise<{ name?: string; latitude: number; longitude: number }>(() => {});
      })
      .mockResolvedValueOnce({ name: 'Paris', latitude: 48.8566, longitude: 2.3522 });
    mockedFetchWeather.mockResolvedValue(weather);
    const { rerender } = renderHook(({ request }) => useWeather(request), {
      initialProps: { request: { id: 'one', city: 'Berlin', units: 'metric' as const } },
    });

    rerender({ request: { id: 'two', city: 'Paris', units: 'metric' } });

    expect(firstSignal?.aborted).toBe(true);
    await waitFor(() => expect(mockedFetchWeather).toHaveBeenCalledOnce());
  });
});
