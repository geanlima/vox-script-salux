import { Injectable } from '@angular/core';
import { ScriptFormData } from '../models/script-form.model';

@Injectable({ providedIn: 'root' })
export class ScriptRequestSessionService {
  private pending: ScriptFormData | null = null;

  setPending(form: ScriptFormData): void {
    this.pending = form;
  }

  consumePending(): ScriptFormData | null {
    const data = this.pending;
    this.pending = null;
    return data;
  }
}
