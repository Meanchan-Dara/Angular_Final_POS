import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  text: string;
  type: 'success' | 'error';
}

/** Short messages at the top of the screen. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private nextId = 1;

  success(text: string): void {
    this.add(text, 'success', 3000);
  }

  error(text: string): void {
    this.add(text, 'error', 6000);
  }

  remove(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private add(text: string, type: Toast['type'], ms: number): void {
    const id = this.nextId++;
    // Scanning the same item twice should not fill the screen with the same message
    this.toasts.update((list) => [...list.filter((t) => t.text !== text), { id, text, type }]);
    setTimeout(() => this.remove(id), ms);
  }
}
