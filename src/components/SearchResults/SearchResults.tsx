import { useWeather } from '../../hooks/useWeather';
import type { WeatherDataRequest } from '../../types/weather';

const SearchResults = ({ searchRequest }: { searchRequest: WeatherDataRequest | null }) => {
  const { weather, status, error } = useWeather(searchRequest);

  return (
    <section aria-label="Search results">
      {status === 'loading' && <p>Loading weather data...</p>}
      {status === 'error' && <p>Error: {error}</p>}
      {status === 'success' && weather && (
        <div>
          <h2>Weather for {searchRequest?.city}</h2>
          <p>
            Temperature: {weather.current.temperature_2m} {weather.current_units.temperature_2m}
          </p>
          <p>
            Wind Speed: {weather.current.wind_speed_10m} {weather.current_units.wind_speed_10m}
          </p>
        </div>
      )}
    </section>
  );
};

export default SearchResults;
