import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { fetchWeather, searchCity } from './services/weatherApi';
import { App } from './App';

vi.mock('./services/weatherApi', () => ({
  fetchWeather: vi.fn(),
  searchCity: vi.fn(),
}));

const mockedFetchWeather = vi.mocked(fetchWeather);
const mockedSearchCity = vi.mocked(searchCity);

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockedFetchWeather.mockReset();
    mockedSearchCity.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('searches and saves a city once, then allows it to be removed', async () => {
    vi.spyOn(crypto, 'randomUUID')
      .mockReturnValueOnce('request-1-1-1-1-1')
      .mockReturnValueOnce('request-2-2-2-2-2');
    mockedSearchCity.mockResolvedValue({ name: 'Berlin', latitude: 52.52, longitude: 13.405 });
    mockedFetchWeather.mockResolvedValue({
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.405,
      current: { temperature_2m: 18, weather_code: 3, wind_speed_10m: 12 },
      current_units: { temperature_2m: '°C', wind_speed_10m: 'km/h' },
    });
    render(<App />);

    fireEvent.change(screen.getByLabelText('City:'), { target: { value: 'Berlin' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() =>
      expect(
        within(screen.getByRole('region', { name: 'Saved locations' })).getByText('Berlin'),
      ).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() => expect(mockedSearchCity).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(mockedFetchWeather).toHaveBeenCalledTimes(2));
    expect(
      within(screen.getByRole('region', { name: 'Saved locations' })).getAllByText('Berlin'),
    ).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(screen.getByText('No saved locations yet.')).toBeInTheDocument());
    await waitFor(() => expect(window.localStorage.getItem('savedLocations')).toBe('[]'));
  });
});
