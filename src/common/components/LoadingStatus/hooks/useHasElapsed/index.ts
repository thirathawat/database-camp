import { useEffect, useState } from 'react';

export default function useHasElapsed(delayMs: number): boolean {
  const [hasElapsed, setHasElapsed] = useState(false);

  useEffect(() => {
    const handleElapsed = () => setHasElapsed(true);
    const timer = setTimeout(handleElapsed, delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);

  return hasElapsed;
}
