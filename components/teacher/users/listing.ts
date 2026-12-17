import { useEffect, useState } from "react";

export const PAGE_SIZE = 15;

export const useDebounced = (value: string) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [value]);
  return debounced;
};
