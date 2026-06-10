import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "niche-shortlist-v1";

function loadFromStorage(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as number[];
  } catch {
    // ignore
  }
  return [];
}

export function useShortlist() {
  const [ids, setIds] = useState<number[]>(() => loadFromStorage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // ignore
    }
  }, [ids]);

  const toggle = useCallback((id: number) => {
    setIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  }, []);

  const isShortlisted = useCallback(
    (id: number) => ids.includes(id),
    [ids]
  );

  const clear = useCallback(() => setIds([]), []);

  return { ids, toggle, isShortlisted, clear, count: ids.length };
}
