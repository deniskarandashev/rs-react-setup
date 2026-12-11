import { useEffect } from 'react';
import type { Dispatch } from 'react';
import { getWeatherErrorMessage, isAbortError } from '../../services/errorUtil';
import { fetchWeather } from '../../services/weatherApi';
import type { SavedLocation, SavedLocationsAction } from '../../types/weather';

async function refetchSavedLocation(
  location: SavedLocation,
  dispatch: Dispatch<SavedLocationsAction>,
  signal: AbortSignal,
) {
  try {
    const weather = await fetchWeather(
      location.latitude,
      location.longitude,
      location.units,
      signal,
    );
    if (signal.aborted) return;

    dispatch({
      type: 'REFETCH_SUCCESS',
      id: location.id,
      weather: {
        tempC: weather.current.temperature_2m,
        code: weather.current.weather_code,
        fetchedAt: Date.now(),
      },
    });
  } catch (error: unknown) {
    if (signal.aborted || isAbortError(error)) return;
    dispatch({
      type: 'REFETCH_ERROR',
      id: location.id,
      error: getWeatherErrorMessage(error),
    });
  }
}

const SavedLocationItem = ({
  location,
  dispatch,
}: {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}) => {
  useEffect(() => {
    if (location.status !== 'loading') return;

    const controller = new AbortController();
    void refetchSavedLocation(location, dispatch, controller.signal);
    return () => controller.abort();
  }, [dispatch, location]);

  return (
    <li>
      <strong>{location.name}</strong>
      {location.status === 'loading' && <span> Loading...</span>}
      {location.status === 'error' && <span> Error: {location.error}</span>}
      {location.status === 'success' && location.weather && (
        <span>
          {' '}
          {location.weather.tempC}°{location.units === 'metric' ? 'C' : 'F'}
        </span>
      )}
      <button
        disabled={location.status === 'loading'}
        onClick={() => dispatch({ type: 'REFETCH', id: location.id })}
      >
        Refetch
      </button>
      <button onClick={() => dispatch({ type: 'REMOVE', id: location.id })}>Remove</button>
    </li>
  );
};

const SavedLocations = ({
  savedLocations,
  dispatch,
}: {
  savedLocations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}) => {
  return (
    <section aria-label="Saved locations">
      <h2>Saved Locations</h2>
      {savedLocations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul>
          {savedLocations.map((location) => (
            <SavedLocationItem key={location.id} location={location} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
};

export default SavedLocations;
