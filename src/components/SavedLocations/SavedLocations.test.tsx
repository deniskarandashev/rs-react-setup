import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { fetchWeather } from '../../services/weatherApi';
import { WeatherApiError } from '../../services/errorUtil';
import type { SavedLocation, SavedLocationsAction } from '../../types/weather';
import SavedLocations from './SavedLocations';

vi.mock('../../services/weatherApi', () => ({
  fetchWeather: vi.fn(),
}));

const mockedFetchWeather = vi.mocked(fetchWeather);

const location: SavedLocation = {
  id: 'berlin-1',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.405,
  units: 'metric',
  status: 'success',
  weather: { temp: 18, code: 3, fetchedAt: 1 },
};

const currentWeather = {
  latitude: 52.52,
  longitude: 13.405,
  current: { temperature_2m: 20, weather_code: 1, wind_speed_10m: 8 },
  current_units: { temperature_2m: '°C', wind_speed_10m: 'km/h' },
};

describe('SavedLocations', () => {
  beforeEach(() => {
    mockedFetchWeather.mockReset();
  });

  it('shows the empty state', () => {
    render(<SavedLocations savedLocations={[]} dispatch={vi.fn()} />);
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('dispatches refetch and remove actions and shows saved weather', () => {
    const dispatch = vi.fn<(action: SavedLocationsAction) => void>();
    render(<SavedLocations savedLocations={[location]} dispatch={dispatch} />);

    expect(screen.getByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText('18°C')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Refetch' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(dispatch).toHaveBeenNthCalledWith(1, { type: 'REFETCH', id: 'berlin-1' });
    expect(dispatch).toHaveBeenNthCalledWith(2, { type: 'REMOVE', id: 'berlin-1' });
  });

  it('shows a saved location error and renders imperial temperatures', () => {
    render(
      <SavedLocations
        savedLocations={[
          { ...location, status: 'error', error: 'Service unavailable' },
          {
            ...location,
            id: 'paris-1',
            name: 'Paris',
            units: 'imperial',
            weather: { temp: 68, code: 1, fetchedAt: 1 },
          },
        ]}
        dispatch={vi.fn()}
      />,
    );

    expect(screen.getByText('Error: Service unavailable')).toBeInTheDocument();
    expect(screen.getByText('68°F')).toBeInTheDocument();
  });

  it('refetches loading locations and dispatches the returned weather', async () => {
    mockedFetchWeather.mockResolvedValue(currentWeather);
    const dispatch = vi.fn<(action: SavedLocationsAction) => void>();
    render(
      <SavedLocations savedLocations={[{ ...location, status: 'loading' }]} dispatch={dispatch} />,
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refetch' })).toBeDisabled();
    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'REFETCH_SUCCESS',
          id: 'berlin-1',
          weather: expect.objectContaining({ temp: 20, code: 1 }),
        }),
      );
    });
    expect(mockedFetchWeather).toHaveBeenCalledWith(
      52.52,
      13.405,
      'metric',
      expect.any(AbortSignal),
    );
  });

  it('converts refetch failures into an error action', async () => {
    mockedFetchWeather.mockRejectedValue(new WeatherApiError('network'));
    const dispatch = vi.fn<(action: SavedLocationsAction) => void>();
    render(
      <SavedLocations savedLocations={[{ ...location, status: 'loading' }]} dispatch={dispatch} />,
    );

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'REFETCH_ERROR',
        id: 'berlin-1',
        error:
          'Unable to connect to the weather service. Check your internet connection and try again.',
      });
    });
  });
});
