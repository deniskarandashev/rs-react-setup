import { useCallback, useState } from 'react';
import SearchBar from './components/SearchBar/SearchBar';
import type { SavedLocation, SavedLocationsAction, WeatherDataRequest } from './types/weather';
import SearchResults from './components/SearchResults/SearchResults';
import SavedLocations from './components/SavedLocations/SavedLocations';
import { savedLocationsReducer } from './services/locationUtil';
import { useLocalStorage } from './hooks/useLocalStorage';

export function App() {
  const [searchRequest, setSearchRequest] = useState<WeatherDataRequest | null>(null);
  const [storedLocations, setStoredLocations] = useLocalStorage<SavedLocation[]>(
    'savedLocations',
    [],
  );

  const dispatchSavedLocations = useCallback(
    (action: SavedLocationsAction) => {
      setStoredLocations((locations) => savedLocationsReducer(locations, action));
    },
    [setStoredLocations],
  );

  const addLocation = useCallback(
    (location: SavedLocation) => {
      if (storedLocations.some((savedLocation) => savedLocation.id === location.id)) return;
      dispatchSavedLocations({ type: 'ADD', location });
    },
    [dispatchSavedLocations, storedLocations],
  );

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={setSearchRequest} />
      <SearchResults searchRequest={searchRequest} addLocation={addLocation} />
      <SavedLocations savedLocations={storedLocations} dispatch={dispatchSavedLocations} />
    </main>
  );
}
