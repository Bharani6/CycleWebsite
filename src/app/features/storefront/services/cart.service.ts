import { Injectable, computed, effect, signal } from '@angular/core';
import { CartItem, Cycle } from '../models/cycle.model';

const CART_STORAGE_KEY = 'sathya-cycle-cart';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly itemsSignal = signal<readonly CartItem[]>(this.readInitialCart());

  readonly items = this.itemsSignal.asReadonly();
  readonly itemCount = computed(() =>
    this.itemsSignal().reduce((sum, item) => sum + item.quantity, 0)
  );
  readonly subtotalInr = computed(() =>
    this.itemsSignal().reduce((sum, item) => sum + item.unitPriceInr * item.quantity, 0)
  );
  readonly mrpTotalInr = computed(() =>
    this.itemsSignal().reduce((sum, item) => sum + item.mrpInr * item.quantity, 0)
  );
  readonly totalSavingsInr = computed(() =>
    Math.max(0, this.mrpTotalInr() - this.subtotalInr())
  );
  readonly isEmpty = computed(() => this.itemsSignal().length === 0);

  constructor() {
    effect(() => {
      this.persistCart(this.itemsSignal());
    });
  }

  addItem(
    cycle: Cycle,
    frameSize: string,
    colorName: string,
    colorHex: string,
    quantity = 1
  ): void {
    const key = `${cycle.id}::${frameSize}::${colorName}`;
    const safeQuantity = Math.max(1, quantity);

    this.itemsSignal.update((current) => {
      const existingIndex = current.findIndex((item) => item.key === key);
      if (existingIndex === -1) {
        const added: CartItem = {
          key,
          cycleId: cycle.id,
          slug: cycle.slug,
          name: cycle.name,
          brand: cycle.brand,
          category: cycle.category,
          imageUrl: cycle.imageUrl,
          unitPriceInr: cycle.priceInr,
          mrpInr: cycle.mrpInr,
          frameSize,
          colorName,
          colorHex,
          quantity: Math.min(safeQuantity, Math.max(1, cycle.stock)),
          maxStock: Math.max(1, cycle.stock),
        };
        return [...current, added];
      }

      return current.map((item, idx) =>
        idx === existingIndex
          ? {
              ...item,
              quantity: Math.min(item.quantity + safeQuantity, item.maxStock),
            }
          : item
      );
    });
  }

  updateQuantity(key: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(key);
      return;
    }

    this.itemsSignal.update((current) =>
      current.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(quantity, item.maxStock) }
          : item
      )
    );
  }

  removeItem(key: string): void {
    this.itemsSignal.update((current) => current.filter((item) => item.key !== key));
  }

  clear(): void {
    this.itemsSignal.set([]);
  }

  private readInitialCart(): readonly CartItem[] {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private persistCart(items: readonly CartItem[]): void {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or privacy-mode restrictions.
    }
  }
}
