import { Injectable } from '@angular/core';

export type Theme = 'color' | 'bw';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private _current: Theme = 'color';

  constructor() {
    const saved = localStorage.getItem('theme') as Theme;
    if (saved === 'color' || saved === 'bw') {
      this._current = saved;
    }
    document.body.setAttribute('data-theme', this._current);
  }

  get current(): Theme { return this._current; }

  toggle(): void {
    this._current = this._current === 'color' ? 'bw' : 'color';
    localStorage.setItem('theme', this._current);
    document.body.setAttribute('data-theme', this._current);
  }
}
