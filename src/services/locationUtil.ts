import type { SavedLocation, SavedLocationsAction } from '../types/weather';

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'REFETCH':
      return state.map((location) =>
        location.id === action.id ? { ...location, status: 'loading', error: undefined } : location,
      );
    case 'REFETCH_SUCCESS':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'success', weather: action.weather, error: undefined }
          : location,
      );
    case 'REFETCH_ERROR':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'error', error: action.error }
          : location,
      );
    case 'REMOVE':
      return state.filter((location) => location.id !== action.id);
    case 'ADD':
      return state.some((location) => location.name === action.location.name)
        ? state
        : [...state, action.location];
    default:
      return state;
  }
}
