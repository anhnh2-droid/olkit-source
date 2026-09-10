import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ol-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  readonly collapsed = model<boolean>(false);
  readonly width = input<string>('260px');
  readonly collapsedWidth = input<string>('72px');
  readonly collapsible = input<boolean>(true);
  readonly bordered = input<boolean>(true);

  readonly currentWidth = computed(() => {
    return this.collapsed() ? this.collapsedWidth() : this.width();
  });

  readonly sidebarClasses = computed(() => {
    const classes = [
      'flex flex-col h-full bg-neutral-primary transition-all duration-300 ease-in-out select-none',
    ];
    if (this.bordered()) {
      classes.push('border-r border-default');
    }
    return classes.join(' ');
  });

  toggle(): void {
    if (!this.collapsible()) return;
    this.collapsed.update((v) => !v);
  }
}
