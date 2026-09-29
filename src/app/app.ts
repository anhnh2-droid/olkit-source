import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OlToastContainer } from '@edmicro/olkit';
import { QrFloatingButtonComponent } from './components/qr-floating-button/qr-floating-button.component';

@Component({
  imports: [RouterOutlet, OlToastContainer, QrFloatingButtonComponent],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('olkit-source');
}
