import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('loads a stored value and persists state updates', () => {
    window.localStorage.setItem('saved', JSON.stringify(['Paris']));
    const { result } = renderHook(() => useLocalStorage<string[]>('saved', []));

    expect(result.current[0]).toEqual(['Paris']);
    act(() => result.current[1]((items) => [...items, 'Berlin']));

    expect(result.current[0]).toEqual(['Paris', 'Berlin']);
    expect(window.localStorage.getItem('saved')).toBe('["Paris","Berlin"]');
  });

  it('uses the initial value for a missing or invalid stored entry', () => {
    const { result } = renderHook(({ key }) => useLocalStorage(key, 7), {
      initialProps: { key: 'missing' },
    });
    expect(result.current[0]).toBe(7);

    window.localStorage.setItem('broken', '{');
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const invalidEntry = renderHook(() => useLocalStorage('broken', 7));

    expect(invalidEntry.result.current[0]).toBe(7);
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('logs storage write failures without crashing the hook', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage unavailable');
    });

    const { result } = renderHook(() => useLocalStorage('saved', ['Berlin']));

    expect(result.current[0]).toEqual(['Berlin']);
    expect(consoleError).toHaveBeenCalledWith(
      'Unable to write localStorage key "saved".',
      expect.any(Error),
    );

    setItem.mockRestore();
    consoleError.mockRestore();
  });
});
