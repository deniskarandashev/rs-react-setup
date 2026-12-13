import { useState, type SyntheticEvent } from 'react';
import type { Units, WeatherDataRequest } from '../../types/weather';

interface SearchBarProps {
  onSearch: (request: WeatherDataRequest) => void;
}

const SearchBar = ({ onSearch }: SearchBarProps) => {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleSearch();
  };

  const handleSearch = () => {
    const trimmedCity = city.trim();
    if (!trimmedCity) return;
    onSearch({ city: trimmedCity, units, id: crypto.randomUUID() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="city">City:</label>
      <input
        required
        id="city"
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Enter city"
      />
      <label htmlFor="units">Units:</label>
      <select id="units" value={units} onChange={(e) => setUnits(e.target.value as Units)}>
        <option value="metric">Metric</option>
        <option value="imperial">Imperial</option>
      </select>
      <button type="submit">Search</button>
    </form>
  );
};

export default SearchBar;
