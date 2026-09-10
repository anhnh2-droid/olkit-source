import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OlToastContainerComponent } from '@edmicro/olkit';

@Component({
  imports: [RouterOutlet, OlToastContainerComponent],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('olkit-source');

  constructor() {
    console.log('Hello Kit!');
  }
}
