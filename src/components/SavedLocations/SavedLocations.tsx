import type { SavedLocation, SavedLocationsAction } from '../../types/weather';
import React from 'react';

const SavedLocations = ({
  savedLocations,
  dispatch,
}: {
  savedLocations: SavedLocation[];
  dispatch: React.Dispatch<SavedLocationsAction>;
}) => {
  return (
    <section aria-label="Saved locations">
      <h2>Saved Locations</h2>
      {savedLocations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul>
          {savedLocations.map((location) => (
            <li key={location.id}>
              <strong>{location.name}</strong>
              {location.status === 'loading' && <span> Loading...</span>}
              {location.status === 'error' && <span> Error: {location.error}</span>}
              {location.status === 'success' && location.weather && (
                <span>
                  {' '}
                  {location.weather.tempC}°{location.units === 'metric' ? 'C' : 'F'}
                </span>
              )}
              <button onClick={() => dispatch({ type: 'REFETCH', id: location.id })}>
                Refetch
              </button>
              <button onClick={() => dispatch({ type: 'REMOVE', id: location.id })}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default SavedLocations;
