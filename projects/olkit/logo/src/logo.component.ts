import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import {
  OL_LOGO_FULL_COLOR,
  OL_LOGO_FULL_WHITE,
  OL_LOGO_MARK_COLOR,
  OL_LOGO_MARK_WHITE,
  type OlLogoArt,
} from './logo.art';

/** `full`: cú mèo + chữ "nluyện.vn" (tỉ lệ ~5:1). `mark`: chỉ cú mèo, vuông. */
export type LogoVariant = 'full' | 'mark';

/**
 * Bản màu nào. Chọn theo **màu NỀN** đặt logo, không theo chế độ sáng/tối:
 *
 * - `color` — nền sáng (trắng, xám nhạt).
 * - `white` — nền tối/brand (menu navy của `ol-app-nav`, banner brand). Menu
 *   navy ở CẢ hai chế độ nên luôn dùng bản trắng.
 * - `auto` — nền đổi theo chế độ (`bg-neutral-primary`…): sáng → màu,
 *   `.dark` → trắng. Vẽ cả hai bản, CSS ẩn một — không cần JS theo dõi chế độ.
 */
export type LogoTone = 'auto' | 'color' | 'white';

const ART: Record<LogoVariant, Record<'color' | 'white', OlLogoArt>> = {
  full: { color: OL_LOGO_FULL_COLOR, white: OL_LOGO_FULL_WHITE },
  mark: { color: OL_LOGO_MARK_COLOR, white: OL_LOGO_MARK_WHITE },
};

/** Đếm lần vẽ — id gradient riêng cho mỗi logo trên trang. */
let nextId = 0;

/**
 * Logo Ôn Luyện — Figma `Logo ol` (#6603:1269), 4 bản: dài/vuông × màu/trắng.
 *
 * SVG nhúng sẵn trong gói: nơi dùng không phải chép file ảnh vào `assets/`.
 * Cao theo `height` (px), rộng tự theo tỉ lệ.
 *
 * ```html
 * <ol-logo />                                   <!-- dài, tự đổi theo chế độ, cao 32px -->
 * <ol-logo variant="mark" tone="white" [height]="40" />
 * ```
 */
@Component({
  selector: 'ol-logo',
  standalone: true,
  templateUrl: './logo.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex shrink-0 align-middle',
    role: 'img',
    '[attr.aria-label]': 'alt()',
    '[style.height.px]': 'height()',
  },
})
export class OlLogo {

  constructor() {

    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build

    this.sanitizer = inject(DomSanitizer);

  }

  private readonly sanitizer: DomSanitizer;
  private readonly uid = `ol-logo-${nextId++}`;

  readonly variant = input<LogoVariant>('full');
  readonly tone = input<LogoTone>('auto');
  /** Chiều cao (px). Bản dài 32px rộng ~164px; bản vuông bằng cạnh. */
  readonly height = input<number>(32);
  /** Tên đọc cho trình đọc màn hình. */
  readonly alt = input<string>('Ôn Luyện');

  /** Bản màu — `null` khi `tone="white"`. */
  readonly colorSvg = computed(() =>
    this.tone() === 'white' ? null : this.render(ART[this.variant()].color, 'c'),
  );
  /** Bản trắng — `null` khi `tone="color"`. */
  readonly whiteSvg = computed(() =>
    this.tone() === 'color' ? null : this.render(ART[this.variant()].white, 'w'),
  );

  readonly colorClass = computed(() => (this.tone() === 'auto' ? 'h-full dark:hidden' : 'h-full'));
  readonly whiteClass = computed(() =>
    this.tone() === 'auto' ? 'hidden h-full dark:block' : 'h-full',
  );

  /**
   * SVG tĩnh từ `logo.art.ts` (chỉ `<path>`/`<linearGradient>`, không lấy từ
   * người dùng) nên đánh dấu tin cậy được — cùng cách `OlIconService` làm.
   */
  private render(art: OlLogoArt, suffix: string): SafeHtml {
    const body = art.body.replace(/__ID__/g, `${this.uid}-${suffix}`);
    return this.sanitizer.bypassSecurityTrustHtml(
      `<svg viewBox="${art.viewBox}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style="display:block;height:100%;width:auto">${body}</svg>`,
    );
  }
}
