import { useRef } from 'react';

export default function useAsyncLock() {
  const locked = useRef(false);

  async function run(action) {
    if (locked.current) return;
    locked.current = true;
    try {
      return await action();
    } finally {
      locked.current = false;
    }
  }

  return { run, isLocked: () => locked.current };
}
