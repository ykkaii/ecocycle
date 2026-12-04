/** Демо-остатки: itemId → оставшееся количество (тонны или штуки) */
const KEY = 'ecocycle_inventory_overrides';

function read(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

function write(map: Record<string, number>) {
  localStorage.setItem(KEY, JSON.stringify(map));
}

/** Текущий остаток: override или исходное значение */
export function getRemaining(itemId: string, original: number): number {
  const map = read();
  if (map[itemId] != null) return Math.max(0, map[itemId]);
  return original;
}

/**
 * Уменьшить остаток после покупки.
 * @returns новый остаток
 */
export function decreaseStock(itemId: string, originalVolume: number, qty: number): number {
  const current = getRemaining(itemId, originalVolume);
  const next = Math.max(0, current - qty);
  const map = read();
  map[itemId] = next;
  write(map);
  window.dispatchEvent(
    new CustomEvent('ecocycle-inventory', { detail: { itemId, remaining: next } })
  );
  return next;
}

export function getOverride(itemId: string): number | null {
  const map = read();
  return map[itemId] != null ? map[itemId] : null;
}
