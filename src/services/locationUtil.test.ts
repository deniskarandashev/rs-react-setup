import { savedLocationsReducer } from './locationUtil';
import type { SavedLocation } from '../types/weather';

const first: SavedLocation = {
  id: 'one',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.405,
  units: 'metric',
  status: 'error',
  error: 'Old error',
};
const second: SavedLocation = {
  id: 'two',
  name: 'Paris',
  latitude: 48.8566,
  longitude: 2.3522,
  units: 'imperial',
  status: 'success',
};

describe('savedLocationsReducer', () => {
  it('adds a new location but keeps state unchanged for a duplicate name', () => {
    const state = [first];
    const duplicateName = { ...second, id: 'three', name: first.name };
    expect(savedLocationsReducer([first], { type: 'ADD', location: second })).toEqual([
      first,
      second,
    ]);
    expect(savedLocationsReducer(state, { type: 'ADD', location: duplicateName })).toBe(state);
  });

  it('updates refetch state, success data, and error state only for the matching id', () => {
    const refetch = savedLocationsReducer([first, second], { type: 'REFETCH', id: 'one' });
    expect(refetch[0]).toMatchObject({ status: 'loading', error: undefined });
    expect(refetch[1]).toBe(second);

    const updated = savedLocationsReducer(refetch, {
      type: 'REFETCH_SUCCESS',
      id: 'one',
      weather: { temp: 21, code: 1, fetchedAt: 100 },
    });
    expect(updated[0]).toMatchObject({
      status: 'success',
      weather: { temp: 21, code: 1, fetchedAt: 100 },
      error: undefined,
    });

    expect(
      savedLocationsReducer(updated, {
        type: 'REFETCH_ERROR',
        id: 'one',
        error: 'Unavailable',
      })[0],
    ).toMatchObject({ status: 'error', error: 'Unavailable' });
  });

  it('removes only the requested location', () => {
    expect(savedLocationsReducer([first, second], { type: 'REMOVE', id: 'one' })).toEqual([second]);
    expect(savedLocationsReducer([first, second], { type: 'REMOVE', id: 'missing' })).toEqual([
      first,
      second,
    ]);
  });
});
