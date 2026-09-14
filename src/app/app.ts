import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OlToastContainer } from '@edmicro/olkit';

@Component({
  imports: [RouterOutlet, OlToastContainer],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('olkit-source');

  constructor() {
    console.log('Hello Kit!');
  }
}
