import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** File Figma của Ôn Luyện Design System — nguồn chuẩn của toàn thư viện. */
const FILE_KEY = 'lip4g3PkcupVurtCxXCkEz';

/**
 * Nhãn dẫn tới đúng trang/component trên Figma.
 *
 * Thay cho thẻ `<span>Figma 3283:24168</span>` tĩnh trước đây: nay bấm được,
 * và dùng token semantic nên tự đổi theo chế độ sáng/tối, không cần `dark:`
 * viết tay.
 */
@Component({
  selector: 'app-figma-link',
  standalone: true,
  template: `
    <a
      [href]="url()"
      target="_blank"
      rel="noopener noreferrer"
      class="inline-flex items-center gap-1.5 bg-brand-softer text-fg-brand-strong border border-brand-subtle text-xs font-semibold px-2.5 py-0.5 rounded-full transition-colors hover:bg-brand-soft focus:outline-hidden focus:ring-2 focus:ring-brand-subtle"
      [attr.title]="'Mở ' + (label() || 'thiết kế') + ' trên Figma'"
    >
      <svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path
          d="M8.5 2A3.5 3.5 0 0 0 5 5.5 3.5 3.5 0 0 0 8.5 9H12V2H8.5Zm7 0H12v7h3.5A3.5 3.5 0 0 0 19 5.5 3.5 3.5 0 0 0 15.5 2ZM8.5 9A3.5 3.5 0 0 0 5 12.5 3.5 3.5 0 0 0 8.5 16H12V9H8.5Zm7 0a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm-7 7A3.5 3.5 0 0 0 5 19.5 3.5 3.5 0 0 0 8.5 23a3.5 3.5 0 0 0 3.5-3.5V16H8.5Z"
        />
      </svg>
      Figma {{ nodeId() }}
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FigmaLinkComponent {
  /** Node ID dạng `3283:24168` — trang hoặc component đều được. */
  readonly nodeId = input.required<string>();

  /** Tên hiển thị trong tooltip, ví dụ "Nhãn (Badges)". */
  readonly label = input<string>('');

  /** URL Figma dùng dấu `-` thay cho `:` trong node-id. */
  readonly url = computed(
    () => `https://www.figma.com/design/${FILE_KEY}/?node-id=${this.nodeId().replace(':', '-')}`,
  );
}
