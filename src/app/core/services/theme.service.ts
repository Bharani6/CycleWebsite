import { DOCUMENT } from '@angular/common';
import { Injectable, RendererFactory2, computed, effect, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'sathya-cycle-theme-mode';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly renderer = inject(RendererFactory2).createRenderer(null, null);

  private readonly modeSignal = signal<ThemeMode>(this.resolveInitialTheme());

  readonly mode = this.modeSignal.asReadonly();
  readonly isDark = computed(() => this.modeSignal() === 'dark');

  constructor() {
    effect(() => {
      const currentMode = this.modeSignal();
      const root = this.document.documentElement;

      if (currentMode === 'dark') {
        this.renderer.addClass(root, 'dark-theme');
      } else {
        this.renderer.removeClass(root, 'dark-theme');
      }

      this.persistTheme(currentMode);
    });
  }

  toggleTheme(): void {
    this.modeSignal.update((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  setTheme(mode: ThemeMode): void {
    this.modeSignal.set(mode);
  }

  private resolveInitialTheme(): ThemeMode {
    const stored = this.readStoredTheme();
    if (stored) {
      return stored;
    }

    const prefersDark =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;

    return prefersDark ? 'dark' : 'light';
  }

  private readStoredTheme(): ThemeMode | null {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
    }
  }

  private persistTheme(mode: ThemeMode): void {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage quota or privacy-mode restrictions.
    }
  }
}
