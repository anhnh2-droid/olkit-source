import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BreadcrumbComponent, BreadcrumbSeparator } from './breadcrumb.component';
import { IconComponent } from '../icon/icon.component';

export type BreadcrumbItemStatus = 'initial' | 'hover' | 'active';

@Component({
  selector: 'ol-breadcrumb-item',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  templateUrl: './breadcrumb-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbItemComponent {
  readonly label = input<string>('');
  readonly routerLink = input<string | any[] | null>(null);
  readonly href = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly current = input<boolean>(false);
  readonly active = input<boolean>(false);
  readonly status = input<BreadcrumbItemStatus>('initial');
  readonly showSeparator = input<boolean>(true);
  readonly separator = input<BreadcrumbSeparator | null>(null);

  private readonly parentBreadcrumb = inject(
    forwardRef(() => BreadcrumbComponent),
    {
      optional: true,
    },
  );

  readonly isCurrent = computed(
    () => this.current() || this.active() || this.status() === 'active',
  );

  readonly effectiveSeparator = computed<BreadcrumbSeparator>(() => {
    return this.separator() || this.parentBreadcrumb?.separator() || 'chevron';
  });

  readonly isLink = computed(
    () => !this.isCurrent() && (this.routerLink() !== null || this.href() !== null),
  );
}
