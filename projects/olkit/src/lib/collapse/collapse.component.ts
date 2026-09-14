import { ChangeDetectionStrategy, Component, model } from '@angular/core';

@Component({
  selector: 'ol-collapse',
  standalone: true,
  templateUrl: './collapse.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollapseComponent {
  readonly collapsed = model<boolean>(true);

  toggle(): void {
    // Trước đây thân hàm rỗng nên gọi `toggle()` không gập được gì, dù
    // `collapsed` là `model()` và template đã bind `[class.hidden]`.
    // Cùng khuôn với `ol-accordion-item.toggle()`.
    this.collapsed.set(!this.collapsed());
  }
}
