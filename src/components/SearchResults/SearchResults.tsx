import { useEffect, useRef, type RefObject } from 'react';
import { useWeather } from '../../hooks/useWeather';
import type {
  SavedLocation,
  FullWeatherDataResponse,
  WeatherDataRequest,
} from '../../types/weather';

function handleAddLocation(
  status: string,
  weather: FullWeatherDataResponse | null,
  searchRequest: WeatherDataRequest | null,
  savedRequestId: RefObject<string | null>,
  addLocation: (location: SavedLocation) => void,
) {
  if (
    status !== 'success' ||
    !weather ||
    !searchRequest ||
    savedRequestId.current === searchRequest.id
  )
    return;

  savedRequestId.current = searchRequest.id;
  addLocation({
    id: searchRequest.id,
    name: searchRequest.city ?? '',
    latitude: weather.latitude,
    longitude: weather.longitude,
    units: searchRequest.units,
    status: 'success',
    weather: {
      tempC: weather.current.temperature_2m,
      code: weather.current.weather_code,
      fetchedAt: Date.now(),
    },
  });
}

const SearchResults = ({
  searchRequest,
  addLocation,
}: {
  searchRequest: WeatherDataRequest | null;
  addLocation: (location: SavedLocation) => void;
}) => {
  const { weather, status, error } = useWeather(searchRequest);
  const savedRequestId = useRef<string | null>(null);

  useEffect(() => {
    handleAddLocation(status, weather, searchRequest, savedRequestId, addLocation);
  }, [addLocation, searchRequest, status, weather]);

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
