import { useState } from 'react';
import SearchBar from './components/SearchBar/SearchBar';
import type { SavedLocation, WeatherDataRequest } from './types/weather';
import { useReducer } from 'react';
import SearchResults from './components/SearchResults/SearchResults';
import SavedLocations from './components/SavedLocations/SavedLocations';
import { savedLocationsReducer } from './services/locationUtil';

export function App() {
  const [searchRequest, setSearchRequest] = useState<WeatherDataRequest | null>(null);
  const [savedLocations, dispatchSavedLocations] = useReducer(savedLocationsReducer, []);

  const addLocation = (location: SavedLocation) => {
    if (savedLocations.some((loc) => loc.id === location.id)) return;
    dispatchSavedLocations({ type: 'ADD', location });
  };

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={setSearchRequest} />
      <SearchResults searchRequest={searchRequest} addLocation={addLocation} />
      <SavedLocations savedLocations={savedLocations} dispatch={dispatchSavedLocations} />
    </main>
  );
}
