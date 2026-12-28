import { Injectable, signal } from '@angular/core';

export interface ConfirmQuestion {
  title: string;
  message: string;
  confirmLabel: string;
}

/** Asks before something that cannot be undone: `if (await confirm.ask({...})) ...` */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly question = signal<ConfirmQuestion | null>(null);
  private resolve: ((yes: boolean) => void) | null = null;

  ask(question: ConfirmQuestion): Promise<boolean> {
    this.answer(false); // closes an older question, if there is one
    this.question.set(question);
    return new Promise((resolve) => (this.resolve = resolve));
  }

  answer(yes: boolean): void {
    this.question.set(null);
    this.resolve?.(yes);
    this.resolve = null;
  }
}
