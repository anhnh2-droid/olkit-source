import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface DocApiProperty {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface DocApiEvent {
  name: string;
  type: string;
  description: string;
}

export interface DocApiMethod {
  name: string;
  parameters?: string;
  returnType?: string;
  description: string;
}

@Component({
  selector: 'app-doc-api-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './doc-api-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full my-6',
  },
})
export class DocApiTableComponent {
  readonly componentName = input<string>();
  readonly title = input<string>('API Reference');
  readonly properties = input<DocApiProperty[]>([]);
  readonly events = input<DocApiEvent[]>([]);
  readonly methods = input<DocApiMethod[]>([]);
}
