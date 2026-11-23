import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ScriptRequestSessionService } from '../../services/script-request-session.service';
import { parseScriptRequest } from '../../utils/script-request-parser';

@Component({
  selector: 'app-script-request',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './script-request.component.html',
  styleUrl: './script-request.component.scss'
})
export class ScriptRequestComponent {
  requestText = '';
  requestError = signal('');

  constructor(
    private readonly requestSession: ScriptRequestSessionService,
    private readonly router: Router
  ) {}

  onRequestChange(): void {
    this.requestError.set('');
  }

  submit(): void {
    this.requestError.set('');
    const result = parseScriptRequest(this.requestText);
    if (!result.success) {
      this.requestError.set(result.error);
      return;
    }

    this.requestSession.setPending(result.form);
    void this.router.navigate(['/']);
  }
}
