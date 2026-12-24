import { useCallback, useSyncExternalStore } from 'react';
import type { EventEmitter } from 'events';
import { throttle } from './throttle';

export function useEmitterValue<T extends string | number | boolean>(emitter: EventEmitter, event: string, read: () => T, delay: number) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const { call, cancel } = throttle(onChange, delay);
      emitter.on(event, call);
      return () => {
        emitter.off(event, call);
        cancel();
      };
    },
    [emitter, event, delay]
  );
  return useSyncExternalStore(subscribe, read);
}
