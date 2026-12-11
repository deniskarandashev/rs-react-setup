import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

import { fetchWeather, searchCity } from '../services/weatherApi';

import type { FullWeatherDataResponse, Status, Units, WeatherDataRequest } from '../types/weather';
import { getWeatherErrorMessage, isAbortError } from '../services/errorUtil';

interface WeatherState {
  weather: FullWeatherDataResponse | null;
  status: Status;
  error: string | null;
}

interface StoredWeatherState {
  requestKey: string;
  result: WeatherState;
}

const initialState: WeatherState = {
  weather: null,
  status: 'idle',
  error: null,
};

function createRequestKey(city: string, units: Units, requestId?: string): string {
  return JSON.stringify([city, units, requestId]);
}

async function loadWeather(
  city: string,
  units: Units,
  signal: AbortSignal,
): Promise<FullWeatherDataResponse> {
  const cityResult = await searchCity(city, signal);

  if (signal.aborted) {
    throw new DOMException('Request aborted', 'AbortError');
  }

  return fetchWeather(cityResult.latitude, cityResult.longitude, units, signal);
}

async function executeWeatherRequest(
  city: string,
  units: Units,
  requestKey: string,
  signal: AbortSignal,
  setStoredState: Dispatch<SetStateAction<StoredWeatherState | null>>,
): Promise<void> {
  try {
    const weather = await loadWeather(city, units, signal);

    if (signal.aborted) return;

    setStoredState({
      requestKey,
      result: {
        weather,
        status: 'success',
        error: null,
      },
    });
  } catch (error: unknown) {
    if (signal.aborted || isAbortError(error)) return;

    setStoredState({
      requestKey,
      result: {
        weather: null,
        status: 'error',
        error: getWeatherErrorMessage(error),
      },
    });
  }
}

export function useWeather(request: WeatherDataRequest | null) {
  const city = request?.city?.trim() ?? '';
  const units = request?.units;
  const requestId = request?.id;

  const requestKey = city && units ? createRequestKey(city, units, requestId) : null;

  const [storedState, setStoredState] = useState<StoredWeatherState | null>(null);

  useEffect(() => {
    if (!city || !units || !requestKey) return;

    const controller = new AbortController();

    void executeWeatherRequest(city, units, requestKey, controller.signal, setStoredState);

    return () => controller.abort();
  }, [city, units, requestKey]);

  if (!requestKey) return initialState;

  if (storedState?.requestKey !== requestKey) {
    return { ...initialState, status: 'loading' as const };
  }

  return storedState.result;
}
