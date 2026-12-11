import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): readonly [T, Dispatch<SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;

    try {
      const item = window.localStorage.getItem(key);
      return item === null ? initialValue : (JSON.parse(item) as T);
    } catch (error) {
      console.error(`Unable to read localStorage key "${key}".`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`Unable to write localStorage key "${key}".`, error);
    }
  }, [key, storedValue]);

  const setValue = useCallback<Dispatch<SetStateAction<T>>>((value) => {
    setStoredValue(value);
  }, []);

  return [storedValue, setValue] as const;
}
