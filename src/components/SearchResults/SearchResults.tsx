import { useEffect, useRef } from 'react';
import { useWeather } from '../../hooks/useWeather';
import type { SavedLocation, WeatherDataRequest } from '../../types/weather';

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
    if (
      status !== 'success' ||
      !weather ||
      !searchRequest ||
      savedRequestId.current === searchRequest.id
    )
      return;

    savedRequestId.current = searchRequest.id;
    addLocation({
      id: searchRequest?.id ?? '',
      name: searchRequest?.city ?? '',
      latitude:
        searchRequest && 'latitude' in searchRequest && typeof searchRequest.latitude === 'number'
          ? searchRequest.latitude
          : 0,
      longitude:
        searchRequest && 'longitude' in searchRequest && typeof searchRequest.longitude === 'number'
          ? searchRequest.longitude
          : 0,
      units: searchRequest?.units ?? 'metric',
      status: 'success',
    });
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
