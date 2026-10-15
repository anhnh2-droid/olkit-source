import { ChangeDetectionStrategy, Component, signal, DestroyRef, inject } from '@angular/core';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { lucide_check } from '@edmicro/olkit-icons/lucide';

interface ColorScale {
  step: string;
  varName: string;
}

interface ColorPalette {
  name: string;
  description: string;
  scale: ColorScale[];
}

@Component({
  selector: 'app-colors-doc',
  standalone: true,
  imports: [CommonModule, FigmaLinkComponent, OlIcon],
  templateUrl: './colors-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_check })],
})
export class ColorsDocComponent {
  private destroyRef = inject(DestroyRef);
  private timeoutId?: number;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.timeoutId) clearTimeout(this.timeoutId);
    });
  }

  readonly copiedColor = signal<string | null>(null);

  /**
   * Lấy giá trị màu từ CSS variable
   */
  getColorValue(varName: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  }

  /**
   * Định nghĩa color palettes - CHỈ CẦN varName, màu HEX được lấy tự động từ primitives.css
   * Single Source of Truth: src/styles/primitives.css
   */
  readonly palettes: ColorPalette[] = [
    {
      name: 'Brand (Primary)',
      description: 'Màu nhận diện thương hiệu chính của Ôn Luyện Design System',
      scale: [
        { step: '50', varName: '--color-brand-50' },
        { step: '100', varName: '--color-brand-100' },
        { step: '200', varName: '--color-brand-200' },
        { step: '300', varName: '--color-brand-300' },
        { step: '400', varName: '--color-brand-400' },
        { step: '500', varName: '--color-brand-500' },
        { step: '600', varName: '--color-brand-600' },
        { step: '700', varName: '--color-brand-700' },
        { step: '800', varName: '--color-brand-800' },
        { step: '850', varName: '--color-brand-850' },
        { step: '900', varName: '--color-brand-900' },
        { step: '950', varName: '--color-brand-950' },
      ],
    },
    {
      name: 'Gray',
      description: 'Dải màu trung tính xám chuẩn',
      scale: [
        { step: '50', varName: '--color-gray-50' },
        { step: '100', varName: '--color-gray-100' },
        { step: '200', varName: '--color-gray-200' },
        { step: '300', varName: '--color-gray-300' },
        { step: '400', varName: '--color-gray-400' },
        { step: '500', varName: '--color-gray-500' },
        { step: '600', varName: '--color-gray-600' },
        { step: '700', varName: '--color-gray-700' },
        { step: '800', varName: '--color-gray-800' },
        { step: '900', varName: '--color-gray-900' },
        { step: '950', varName: '--color-gray-950' },
      ],
    },
    {
      name: 'Slate',
      description: 'Dải màu xanh xám mát mẻ',
      scale: [
        { step: '50', varName: '--color-slate-50' },
        { step: '100', varName: '--color-slate-100' },
        { step: '200', varName: '--color-slate-200' },
        { step: '300', varName: '--color-slate-300' },
        { step: '400', varName: '--color-slate-400' },
        { step: '500', varName: '--color-slate-500' },
        { step: '600', varName: '--color-slate-600' },
        { step: '700', varName: '--color-slate-700' },
        { step: '800', varName: '--color-slate-800' },
        { step: '900', varName: '--color-slate-900' },
        { step: '950', varName: '--color-slate-950' },
      ],
    },
    {
      name: 'Zinc',
      description: 'Dải màu xám trung tính Zinc',
      scale: [
        { step: '50', varName: '--color-zinc-50' },
        { step: '100', varName: '--color-zinc-100' },
        { step: '200', varName: '--color-zinc-200' },
        { step: '300', varName: '--color-zinc-300' },
        { step: '400', varName: '--color-zinc-400' },
        { step: '500', varName: '--color-zinc-500' },
        { step: '600', varName: '--color-zinc-600' },
        { step: '700', varName: '--color-zinc-700' },
        { step: '800', varName: '--color-zinc-800' },
        { step: '900', varName: '--color-zinc-900' },
        { step: '950', varName: '--color-zinc-950' },
      ],
    },
    {
      name: 'Neutral',
      description: 'Dải màu trung tính Neutral',
      scale: [
        { step: '50', varName: '--color-neutral-50' },
        { step: '100', varName: '--color-neutral-100' },
        { step: '200', varName: '--color-neutral-200' },
        { step: '300', varName: '--color-neutral-300' },
        { step: '400', varName: '--color-neutral-400' },
        { step: '500', varName: '--color-neutral-500' },
        { step: '600', varName: '--color-neutral-600' },
        { step: '700', varName: '--color-neutral-700' },
        { step: '800', varName: '--color-neutral-800' },
        { step: '900', varName: '--color-neutral-900' },
        { step: '950', varName: '--color-neutral-950' },
      ],
    },
    {
      name: 'Stone',
      description: 'Dải màu xám ấm Stone',
      scale: [
        { step: '50', varName: '--color-stone-50' },
        { step: '100', varName: '--color-stone-100' },
        { step: '200', varName: '--color-stone-200' },
        { step: '300', varName: '--color-stone-300' },
        { step: '400', varName: '--color-stone-400' },
        { step: '500', varName: '--color-stone-500' },
        { step: '600', varName: '--color-stone-600' },
        { step: '700', varName: '--color-stone-700' },
        { step: '800', varName: '--color-stone-800' },
        { step: '900', varName: '--color-stone-900' },
        { step: '950', varName: '--color-stone-950' },
      ],
    },
    {
      name: 'Orange',
      description: 'Dải màu cam - Cảnh báo mức độ cao',
      scale: [
        { step: '50', varName: '--color-orange-50' },
        { step: '100', varName: '--color-orange-100' },
        { step: '200', varName: '--color-orange-200' },
        { step: '300', varName: '--color-orange-300' },
        { step: '400', varName: '--color-orange-400' },
        { step: '500', varName: '--color-orange-500' },
        { step: '600', varName: '--color-orange-600' },
        { step: '700', varName: '--color-orange-700' },
        { step: '800', varName: '--color-orange-800' },
        { step: '900', varName: '--color-orange-900' },
        { step: '950', varName: '--color-orange-950' },
      ],
    },
    {
      name: 'Yellow',
      description: 'Dải màu vàng - Cảnh báo nhẹ',
      scale: [
        { step: '50', varName: '--color-yellow-50' },
        { step: '100', varName: '--color-yellow-100' },
        { step: '200', varName: '--color-yellow-200' },
        { step: '300', varName: '--color-yellow-300' },
        { step: '400', varName: '--color-yellow-400' },
        { step: '500', varName: '--color-yellow-500' },
        { step: '600', varName: '--color-yellow-600' },
        { step: '700', varName: '--color-yellow-700' },
        { step: '800', varName: '--color-yellow-800' },
        { step: '900', varName: '--color-yellow-900' },
        { step: '950', varName: '--color-yellow-950' },
      ],
    },
    {
      name: 'Lime',
      description: 'Dải màu chanh - Tươi mới',
      scale: [
        { step: '50', varName: '--color-lime-50' },
        { step: '100', varName: '--color-lime-100' },
        { step: '200', varName: '--color-lime-200' },
        { step: '300', varName: '--color-lime-300' },
        { step: '400', varName: '--color-lime-400' },
        { step: '500', varName: '--color-lime-500' },
        { step: '600', varName: '--color-lime-600' },
        { step: '700', varName: '--color-lime-700' },
        { step: '800', varName: '--color-lime-800' },
        { step: '900', varName: '--color-lime-900' },
        { step: '950', varName: '--color-lime-950' },
      ],
    },
    {
      name: 'Emerald',
      description: 'Dải màu lục bảo - Thành công đậm',
      scale: [
        { step: '50', varName: '--color-emerald-50' },
        { step: '100', varName: '--color-emerald-100' },
        { step: '200', varName: '--color-emerald-200' },
        { step: '300', varName: '--color-emerald-300' },
        { step: '400', varName: '--color-emerald-400' },
        { step: '500', varName: '--color-emerald-500' },
        { step: '600', varName: '--color-emerald-600' },
        { step: '700', varName: '--color-emerald-700' },
        { step: '800', varName: '--color-emerald-800' },
        { step: '900', varName: '--color-emerald-900' },
        { step: '950', varName: '--color-emerald-950' },
      ],
    },
    {
      name: 'Teal',
      description: 'Dải màu xanh mòng két',
      scale: [
        { step: '50', varName: '--color-teal-50' },
        { step: '100', varName: '--color-teal-100' },
        { step: '200', varName: '--color-teal-200' },
        { step: '300', varName: '--color-teal-300' },
        { step: '400', varName: '--color-teal-400' },
        { step: '500', varName: '--color-teal-500' },
        { step: '600', varName: '--color-teal-600' },
        { step: '700', varName: '--color-teal-700' },
        { step: '800', varName: '--color-teal-800' },
        { step: '900', varName: '--color-teal-900' },
        { step: '950', varName: '--color-teal-950' },
      ],
    },
    {
      name: 'Cyan',
      description: 'Dải màu xanh lơ - Thông tin',
      scale: [
        { step: '50', varName: '--color-cyan-50' },
        { step: '100', varName: '--color-cyan-100' },
        { step: '200', varName: '--color-cyan-200' },
        { step: '300', varName: '--color-cyan-300' },
        { step: '400', varName: '--color-cyan-400' },
        { step: '500', varName: '--color-cyan-500' },
        { step: '600', varName: '--color-cyan-600' },
        { step: '700', varName: '--color-cyan-700' },
        { step: '800', varName: '--color-cyan-800' },
        { step: '900', varName: '--color-cyan-900' },
        { step: '950', varName: '--color-cyan-950' },
      ],
    },
    {
      name: 'Sky',
      description: 'Dải màu xanh trời - Thông tin nhẹ',
      scale: [
        { step: '50', varName: '--color-sky-50' },
        { step: '100', varName: '--color-sky-100' },
        { step: '200', varName: '--color-sky-200' },
        { step: '300', varName: '--color-sky-300' },
        { step: '400', varName: '--color-sky-400' },
        { step: '500', varName: '--color-sky-500' },
        { step: '600', varName: '--color-sky-600' },
        { step: '700', varName: '--color-sky-700' },
        { step: '800', varName: '--color-sky-800' },
        { step: '900', varName: '--color-sky-900' },
        { step: '950', varName: '--color-sky-950' },
      ],
    },
    {
      name: 'Indigo',
      description: 'Dải màu chàm',
      scale: [
        { step: '50', varName: '--color-indigo-50' },
        { step: '100', varName: '--color-indigo-100' },
        { step: '200', varName: '--color-indigo-200' },
        { step: '300', varName: '--color-indigo-300' },
        { step: '400', varName: '--color-indigo-400' },
        { step: '500', varName: '--color-indigo-500' },
        { step: '600', varName: '--color-indigo-600' },
        { step: '700', varName: '--color-indigo-700' },
        { step: '800', varName: '--color-indigo-800' },
        { step: '900', varName: '--color-indigo-900' },
        { step: '950', varName: '--color-indigo-950' },
      ],
    },
    {
      name: 'Violet',
      description: 'Dải màu tím violet',
      scale: [
        { step: '50', varName: '--color-violet-50' },
        { step: '100', varName: '--color-violet-100' },
        { step: '200', varName: '--color-violet-200' },
        { step: '300', varName: '--color-violet-300' },
        { step: '400', varName: '--color-violet-400' },
        { step: '500', varName: '--color-violet-500' },
        { step: '600', varName: '--color-violet-600' },
        { step: '700', varName: '--color-violet-700' },
        { step: '800', varName: '--color-violet-800' },
        { step: '900', varName: '--color-violet-900' },
        { step: '950', varName: '--color-violet-950' },
      ],
    },
    {
      name: 'Purple',
      description: 'Dải màu tím purple',
      scale: [
        { step: '50', varName: '--color-purple-50' },
        { step: '100', varName: '--color-purple-100' },
        { step: '200', varName: '--color-purple-200' },
        { step: '300', varName: '--color-purple-300' },
        { step: '400', varName: '--color-purple-400' },
        { step: '500', varName: '--color-purple-500' },
        { step: '600', varName: '--color-purple-600' },
        { step: '700', varName: '--color-purple-700' },
        { step: '800', varName: '--color-purple-800' },
        { step: '900', varName: '--color-purple-900' },
        { step: '950', varName: '--color-purple-950' },
      ],
    },
    {
      name: 'Fuchsia',
      description: 'Dải màu hồng tím fuchsia',
      scale: [
        { step: '50', varName: '--color-fuchsia-50' },
        { step: '100', varName: '--color-fuchsia-100' },
        { step: '200', varName: '--color-fuchsia-200' },
        { step: '300', varName: '--color-fuchsia-300' },
        { step: '400', varName: '--color-fuchsia-400' },
        { step: '500', varName: '--color-fuchsia-500' },
        { step: '600', varName: '--color-fuchsia-600' },
        { step: '700', varName: '--color-fuchsia-700' },
        { step: '800', varName: '--color-fuchsia-800' },
        { step: '900', varName: '--color-fuchsia-900' },
        { step: '950', varName: '--color-fuchsia-950' },
      ],
    },
    {
      name: 'Pink',
      description: 'Dải màu hồng pink',
      scale: [
        { step: '50', varName: '--color-pink-50' },
        { step: '100', varName: '--color-pink-100' },
        { step: '200', varName: '--color-pink-200' },
        { step: '300', varName: '--color-pink-300' },
        { step: '400', varName: '--color-pink-400' },
        { step: '500', varName: '--color-pink-500' },
        { step: '600', varName: '--color-pink-600' },
        { step: '700', varName: '--color-pink-700' },
        { step: '800', varName: '--color-pink-800' },
        { step: '900', varName: '--color-pink-900' },
        { step: '950', varName: '--color-pink-950' },
      ],
    },
    {
      name: 'Rose',
      description: 'Màu hồng đậm Rose - Nguy hiểm',
      scale: [
        { step: '50', varName: '--color-rose-50' },
        { step: '100', varName: '--color-rose-100' },
        { step: '200', varName: '--color-rose-200' },
        { step: '300', varName: '--color-rose-300' },
        { step: '400', varName: '--color-rose-400' },
        { step: '500', varName: '--color-rose-500' },
        { step: '600', varName: '--color-rose-600' },
        { step: '700', varName: '--color-rose-700' },
        { step: '800', varName: '--color-rose-800' },
        { step: '900', varName: '--color-rose-900' },
        { step: '950', varName: '--color-rose-950' },
      ],
    },
  ];

  /**
   * Màu chữ đè lên ô màu, tính theo ĐỘ SÁNG thật của ô chứ không đoán bằng mắt.
   *
   * Bản cũ dùng cờ `isDarkText` gõ tay cho 95 bậc. Đo ngày 2026-09-23 trên
   * cổng 4201: 18 cờ sai — toàn màu bão hoà rực (cam 400/500, vàng 600/700,
   * xanh lá 600, teal 500/600, hồng 500) mà mắt thấy "đậm" nên gán chữ trắng,
   * trong khi độ sáng thật của chúng cao và phải dùng chữ đen.
   *
   * Ngưỡng L = 0,2 đo được, không chọn bừa: trên 210 ô, chữ trắng thắng khi
   * L <= 0,1955 và chữ đen thắng khi L >= 0,2048 — hai khoảng KHÔNG chồng lấn
   * nên 0,2 cắt đúng giữa. Chọn theo ngưỡng này thì 205/210 ô đạt AA 4,5.
   *
   * Dùng hex CỐ ĐỊNH, không dùng token: token lật theo chế độ tối, mà ô màu
   * thì giữ nguyên màu ở cả hai chế độ — chữ sẽ hoá trắng trên nền trắng.
   * Đo chế độ tối bản cũ: 241/420 chuỗi chữ hỏng, đúng vì lý do này.
   */
  private readonly lightnessThreshold = 0.2;

  /**
   * Bóc `[r, g, b]` từ chuỗi màu CSS.
   *
   * Đường chính là canvas: nó nhận MỌI cú pháp CSS (`oklab()`, `color()`,
   * `hsl()`, tên màu) và trả rgb thật. Tự bóc bằng regex là bẫy đã mắc —
   * token của dự án trả `oklab(0.999994 …)`, regex bắt `0.999994` làm kênh đỏ
   * và chữ đen trên nền trắng ra 1,18 thay vì 21.
   *
   * Nhưng `getContext('2d')` trả `null` trong jsdom, và có thể null cả trên
   * trình duyệt thật khi bộ nhớ GPU cạn. Không có đường lùi thì hàm trả một
   * giá trị cố định và CẢ TRANG lặng lẽ dùng một màu chữ — hỏng mà không ai
   * biết. Nên có đường lùi đọc hex, đủ cho `primitives.css` vốn toàn hex.
   */
  private parseRgb(cssColor: string): [number, number, number] | null {
    const ctx = this.probeCtx;
    if (ctx) {
      ctx.fillStyle = '#000';
      ctx.fillStyle = cssColor;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    }
    const hex = cssColor.trim().replace(/^#/, '');
    const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
    if (!/^[0-9a-f]{6}$/i.test(full)) return null;
    return [
      parseInt(full.slice(0, 2), 16),
      parseInt(full.slice(2, 4), 16),
      parseInt(full.slice(4, 6), 16),
    ];
  }

  /**
   * Độ sáng tương đối theo WCAG. Trả `null` khi không đọc nổi màu — người gọi
   * phải tự quyết, chứ hàm này không bịa ra một con số trông hợp lệ.
   */
  private relativeLuminance(cssColor: string): number | null {
    const rgb = this.parseRgb(cssColor);
    if (!rgb) return null;
    const lin = rgb.map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  }

  /**
   * `true` khi ô sáng, tức chữ phải ĐEN.
   *
   * Canvas không đọc được `var(--x)` nên phải tra giá trị thật trước. Giá trị
   * trả về được nhớ lại: mỗi ô gọi hàm này ba lần cho ba dòng chữ, mà
   * `getComputedStyle` là phép đo đồng bộ khá đắt.
   *
   * Cache không bao giờ xoá, và như vậy là ĐÚNG — đã kiểm ngày 2026-09-23:
   * các biến `--color-*` giữ nguyên giá trị qua cả `.dark` lẫn
   * `data-theme="tieu-hoc"` (đó là bảng màu nguyên bản, chỉ token ngữ nghĩa
   * mới lật). Nếu sau này primitives lật theo theme thì phải xoá cache.
   */
  isLightSwatch(varName: string): boolean {
    const cached = this.lightnessCache.get(varName);
    if (cached !== undefined) return cached;
    const value = this.getColorValue(varName);
    const L = this.relativeLuminance(value);
    // Không đọc nổi màu -> coi như ô TỐI, tức chữ trắng. Chọn hướng này vì
    // phần lớn ô trong bảng là bậc đậm; đoán sai thì thấy ngay bằng mắt chứ
    // không im lặng như đường lùi "luôn sáng".
    const light = L !== null && L >= this.lightnessThreshold;
    this.lightnessCache.set(varName, light);
    return light;
  }

  private readonly lightnessCache = new Map<string, boolean>();

  private readonly probeCtx: CanvasRenderingContext2D | null = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    return canvas.getContext('2d', { willReadFrequently: true });
  })();

  copyColor(hex: string): void {
    navigator.clipboard.writeText(hex).then(() => {
      this.copiedColor.set(hex);
      this.timeoutId = window.setTimeout(() => {
        this.copiedColor.set(null);
      }, 2000);
    });
  }
}
