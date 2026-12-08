import { useState } from 'react';
import SearchBar from './components/SearchBar/SearchBar';
import type { Units } from './types/weather';
import SearchResults from './components/SearchResults/SearchResults';

export interface SearchRequest {
  city: string;
  units: Units;
}

export function App() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);

  const handleSearch = (city: string, units: Units) => {
    setSearchRequest({ city, units });
  };

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={handleSearch} />
      <SearchResults searchRequest={searchRequest} />
    </main>
  );
}
