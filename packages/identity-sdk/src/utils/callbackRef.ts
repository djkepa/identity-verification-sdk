import { useRef, useLayoutEffect } from 'react';

/**
 * Keeps a ref in sync with the latest callback without triggering re-renders.
 * Prevents stale-closure bugs when a parent re-renders with a new function reference.
 */
export function useCallbackRef<T extends ((...args: never[]) => unknown) | undefined>(cb: T) {
  const ref = useRef(cb);
  useLayoutEffect(() => {
    ref.current = cb;
  });
  return ref;
}
