import { fetchWeather, searchCity } from './weatherApi';

const signal = new AbortController().signal;
const geocoding = { results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.405 }] };
const weatherPayload = {
  current_units: { temperature_2m: '°C', wind_speed_10m: 'km/h' },
  current: { temperature_2m: 18, weather_code: 3, wind_speed_10m: 12 },
};

function mockResponse(
  body: unknown,
  options: { ok?: boolean; status?: number; jsonRejects?: boolean } = {},
): Response {
  return {
    ok: options.ok ?? true,
    status: options.status ?? 200,
    json: options.jsonRejects
      ? vi.fn().mockRejectedValue(new SyntaxError('invalid JSON'))
      : vi.fn().mockResolvedValue(body),
  } as unknown as Response;
}

describe('weather API service', () => {
  const mockedFetch = vi.fn<typeof fetch>();

  beforeEach(() => {
    mockedFetch.mockReset();
    vi.stubGlobal('fetch', mockedFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('searches for a city and validates the first result', async () => {
    mockedFetch.mockResolvedValue(mockResponse(geocoding));

    await expect(searchCity('Berlin', signal)).resolves.toEqual(geocoding.results[0]);
    expect(mockedFetch).toHaveBeenCalledWith(
      expect.stringContaining('geocoding-api.open-meteo.com/v1/search?name=Berlin'),
      { signal },
    );
  });

  it.each([
    [{}, 'city-not-found'],
    [{ results: null }, 'city-not-found'],
    [{ results: [] }, 'city-not-found'],
    [{ results: 'Berlin' }, 'invalid-response'],
    [{ results: [{ name: 'Berlin', latitude: Infinity, longitude: 1 }] }, 'invalid-response'],
  ] as const)('rejects invalid geocoding response %j', async (body, type) => {
    mockedFetch.mockResolvedValue(mockResponse(body));
    await expect(searchCity('Berlin', signal)).rejects.toMatchObject({ type });
  });

  it('returns weather data with coordinates and the requested unit parameters', async () => {
    mockedFetch.mockResolvedValue(mockResponse(weatherPayload));

    await expect(fetchWeather(52.52, 13.405, 'metric', signal)).resolves.toEqual({
      ...weatherPayload,
      latitude: 52.52,
      longitude: 13.405,
    });
    expect(mockedFetch).toHaveBeenCalledWith(expect.stringContaining('temperature_unit=celsius'), {
      signal,
    });
  });

  it('uses imperial unit parameters and rejects malformed weather payloads', async () => {
    mockedFetch.mockResolvedValueOnce(mockResponse(weatherPayload));
    await fetchWeather(1, 2, 'imperial', signal);
    expect(mockedFetch).toHaveBeenCalledWith(expect.stringContaining('wind_speed_unit=mph'), {
      signal,
    });

    mockedFetch.mockResolvedValueOnce(mockResponse({ ...weatherPayload, current: {} }));
    await expect(fetchWeather(1, 2, 'metric', signal)).rejects.toMatchObject({
      type: 'invalid-response',
    });
  });

  it.each([
    [400, 'invalid-request'],
    [429, 'rate-limit'],
    [503, 'server'],
  ] as const)('maps HTTP %s to a service error', async (status, type) => {
    mockedFetch.mockResolvedValue(mockResponse({}, { ok: false, status }));
    await expect(searchCity('Berlin', signal)).rejects.toMatchObject({ type });
  });

  it('maps network and JSON failures, while preserving aborts', async () => {
    mockedFetch.mockRejectedValueOnce(new TypeError('offline'));
    await expect(searchCity('Berlin', signal)).rejects.toMatchObject({ type: 'network' });

    mockedFetch.mockResolvedValueOnce(mockResponse({}, { jsonRejects: true }));
    await expect(searchCity('Berlin', signal)).rejects.toMatchObject({
      type: 'invalid-response',
    });

    const abort = new DOMException('cancelled', 'AbortError');
    mockedFetch.mockRejectedValueOnce(abort);
    await expect(searchCity('Berlin', signal)).rejects.toBe(abort);
  });
});
