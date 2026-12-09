import { useState } from 'react';
import SearchBar from './components/SearchBar/SearchBar';
import type { WeatherDataRequest } from './types/weather';
import SearchResults from './components/SearchResults/SearchResults';

export function App() {
  const [searchRequest, setSearchRequest] = useState<WeatherDataRequest | null>(null);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={setSearchRequest} />
      <SearchResults searchRequest={searchRequest} />
    </main>
  );
}
