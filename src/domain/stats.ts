/** Un producto marcado como comprado en una semana. */
export type Purchase = { productId: number; name: string; storeId: number | null; startsOn: string };

export type ProductStats = {
  productId: number;
  name: string;
  storeId: number | null;
  /** Semanas distintas en que se compró. */
  weeks: number;
  /** Cada cuántas semanas se suele comprar; null si solo se compró una vez. */
  interval: number | null;
  /** Semana de la última compra, contada desde el día 1 de 1970, para restar semanas. */
  lastWeek: number;
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Número de semana de un lunes como "2026-12-14". Dos lunes seguidos se diferencian en 1. */
export function weekNumber(startsOn: string): number {
  const [year, month, day] = startsOn.split('-').map(Number);
  return Math.round(Date.UTC(year, month - 1, day) / WEEK_MS);
}

/** Mediana de los huecos entre compras, redondeada. Necesita al menos dos semanas distintas. */
export function usualInterval(weeks: number[]): number | null {
  const sorted = [...new Set(weeks)].sort((a, b) => a - b);
  if (sorted.length < 2) return null;
  const gaps = sorted.slice(1).map((week, index) => week - sorted[index]).sort((a, b) => a - b);
  const middle = (gaps.length - 1) / 2;
  return Math.round((gaps[Math.floor(middle)] + gaps[Math.ceil(middle)]) / 2);
}

export function frequencyLabel(interval: number | null): string {
  if (interval === null) return 'Una vez';
  return interval === 1 ? 'Cada semana' : `Cada ${interval} semanas`;
}

/** Productos comprados, del más frecuente al menos. A igualdad, el comprado más recientemente. */
export function productStats(purchases: Purchase[]): ProductStats[] {
  const byProduct = new Map<number, Purchase[]>();
  for (const purchase of purchases) {
    byProduct.set(purchase.productId, [...(byProduct.get(purchase.productId) ?? []), purchase]);
  }
  return [...byProduct.values()]
    .map((list) => {
      const weeks = list.map((purchase) => weekNumber(purchase.startsOn));
      const { productId, name, storeId } = list[0];
      return {
        productId,
        name,
        storeId,
        weeks: new Set(weeks).size,
        interval: usualInterval(weeks),
        lastWeek: Math.max(...weeks),
      };
    })
    .sort((a, b) => b.weeks - a.weeks || b.lastWeek - a.lastWeek || a.name.localeCompare(b.name));
}

/**
 * "Sueles comprar X": lo comprado al menos dos semanas que ya toca volver a comprar, porque desde la
 * última vez han pasado tantas semanas como suele pasar. No incluye lo que ya está en la lista.
 */
export function suggestions(
  purchases: Purchase[],
  currentStartsOn: string,
  inList: Set<number>,
  limit = 8,
): ProductStats[] {
  const current = weekNumber(currentStartsOn);
  const past = purchases.filter((purchase) => weekNumber(purchase.startsOn) < current);
  return productStats(past)
    .filter(
      (product) =>
        product.interval !== null &&
        !inList.has(product.productId) &&
        current - product.lastWeek >= product.interval,
    )
    .slice(0, limit);
}
