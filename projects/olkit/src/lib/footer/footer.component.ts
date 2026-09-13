import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'ol-footer',
  standalone: true,
  templateUrl: './footer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  /**
   * Giới hạn nội dung trong khung rộng tối đa và căn giữa. Tắt đi thì chân
   * trang trải hết bề ngang — dùng khi trang đã có khung bao ngoài.
   */
  readonly container = input<boolean>(true);

  readonly innerClasses = computed(
    () =>
      'w-full p-4 md:flex md:items-center md:justify-between' +
      (this.container() ? ' mx-auto max-w-screen-xl' : ''),
  );
}
