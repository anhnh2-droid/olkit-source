import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTreeNode } from './tree.types';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent } from '../badge/badge.component';
import { CheckboxComponent } from '../forms/checkbox/checkbox.component';

@Component({
  selector: 'ol-tree-node',
  standalone: true,
  imports: [CommonModule, IconComponent, BadgeComponent, CheckboxComponent],
  templateUrl: './tree-node.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeNodeComponent {
  readonly node = input.required<OlTreeNode>();
  readonly checkable = input<boolean>(false);
  readonly selectionMode = input<'single' | 'multiple'>('single');
  readonly toggleIcon = input<'chevron' | 'plus-minus'>('chevron');
  readonly level = input<number>(0);

  readonly nodeClick = output<OlTreeNode>();
  readonly nodeCheck = output<{ node: OlTreeNode; checked: boolean }>();
  readonly toggleExpand = output<OlTreeNode>();

  handleToggle(event: MouseEvent): void {
    event.stopPropagation();
    this.toggleExpand.emit(this.node());
  }

  handleClick(): void {
    if (!this.node().disabled) {
      this.nodeClick.emit(this.node());
    }
  }

  handleCheck(checked: boolean): void {
    this.nodeCheck.emit({ node: this.node(), checked });
  }
}
