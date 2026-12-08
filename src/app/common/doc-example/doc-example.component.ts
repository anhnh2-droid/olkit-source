import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { OlButton } from '@edmicro/olkit/button';
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  solar_laptop_minimalistic_linear,
  solar_tablet_linear,
  solar_smartphone_linear,
} from '@edmicro/olkit-icons/solar';

export interface CodeLine {
  number: number;
  html: SafeHtml;
}

@Component({
  selector: 'app-doc-example',
  standalone: true,
  imports: [CommonModule, OlButton, OlButtonGroup, OlIcon],
  templateUrl: './doc-example.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      solar_laptop_minimalistic_linear,
      solar_tablet_linear,
      solar_smartphone_linear,
    }),
  ],
})
export class DocExampleComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly title = input<string>('');
  readonly description = input<string>('');
  readonly htmlCode = input<string>('');
  readonly tsCode = input<string>('');
  readonly code = input<string>(''); // Alias for backward compatibility
  readonly language = input<'html' | 'typescript'>('html');

  readonly enableViewport = input<boolean>(true);
  readonly viewport = signal<'desktop' | 'tablet' | 'mobile'>('desktop');

  /**
   * Ba chế độ khung xem, gom thành bảng để template dùng `@for` thay vì lặp
   * ba khối `<button>` giống hệt nhau chỉ khác tên và icon.
   */
  readonly viewportModes = [
    { mode: 'desktop' as const, label: 'Desktop (100%)', icon: 'solar:laptop-minimalistic-linear' },
    { mode: 'tablet' as const, label: 'Tablet (768px)', icon: 'solar:tablet-linear' },
    { mode: 'mobile' as const, label: 'Mobile (375px)', icon: 'solar:smartphone-linear' },
  ];

  /**
   * Khung nội dung thật, để đọc HTML đã render mà đổ sang iframe.
   *
   * BUG-003: `@container` không làm gì vì thư viện dùng media query (`md:`,
   * `lg:`) — media query tính theo bề rộng CỬA SỔ, không theo container. Nên
   * bấm Mobile chỉ bóp khung: đo được `ol-card` giữ `flex-direction: row` trong
   * khung 375px.
   *
   * Cách sửa: ở chế độ Tablet/Mobile, chụp `innerHTML` của khung rồi đổ vào một
   * `<iframe>` rộng đúng 375/768px kèm chính stylesheet của trang. Iframe có
   * viewport riêng nên media query chạy đúng.
   */
  readonly contentFrame = viewChild<ElementRef<HTMLElement>>('contentFrame');

  /** HTML đổ vào iframe; rỗng nghĩa là đang ở chế độ Desktop (không dùng iframe). */
  readonly srcdoc = signal<string>('');

  /**
   * CSS của trang, để iframe có đúng stylesheet olkit.
   *
   * Phải lấy CẢ HAI dạng: bản build dùng `<link rel=stylesheet>`, còn dev server
   * nhúng thẳng `<style>` — lượt đo đầu chỉ lấy `<link>` nên iframe có **0
   * stylesheet**, media query không kích hoạt và card vẫn `flex-direction: row`.
   */
  private pageStylesheets(): string {
    const links = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map(
      (l) => `<link rel="stylesheet" href="${l.href}">`,
    );
    const styles = [...document.querySelectorAll('style')].map(
      (s) => `<style>${s.textContent}</style>`,
    );
    return [...links, ...styles].join('\n');
  }

  /** Dựng lại srcdoc từ nội dung đang render. */
  private buildSrcdoc(): void {
    const el = this.contentFrame()?.nativeElement;
    if (!el || this.viewport() === 'desktop') {
      this.srcdoc.set('');
      return;
    }
    const darkAttr = this.previewDark() ? ' class="dark"' : '';
    const srcdocHtml =
      `<!doctype html><html${darkAttr}><head><meta charset="utf-8">${this.pageStylesheets()}` +
      `<style>body{margin:0;padding:16px;background:transparent}</style></head>` +
      `<body>${el.innerHTML}</body></html>`;

    // Cờ để template vẽ thẻ <iframe>; nội dung KHÔNG đi qua binding.
    this.srcdoc.set(srcdocHtml);

    // Angular sanitize `[srcdoc]` và **lọc sạch cả `<link>` lẫn `<style>`** —
    // đo được srcdoc dài 1459 ký tự mà 0 thẻ link, 0 thẻ style, nên iframe có 0
    // stylesheet và media query không kích hoạt. Ghi thẳng vào thuộc tính DOM
    // sau khi template đã vẽ xong thẻ.
    setTimeout(() => {
      const fr = this.previewIframe()?.nativeElement;
      if (fr) fr.srcdoc = srcdocHtml;
    }, 0);
  }

  /** Thẻ iframe, để ghi `srcdoc` thẳng vào DOM (bỏ qua sanitizer). */
  readonly previewIframe = viewChild<ElementRef<HTMLIFrameElement>>('previewIframe');
  readonly showCode = signal<boolean>(false);
  readonly activeTab = signal<'html' | 'ts'>('html');
  readonly copied = signal<boolean>(false);

  /**
   * Chế độ tối RIÊNG cho khung preview của khối này.
   *
   * Học từ reui: mỗi khối demo tự đổi được sáng/tối tại chỗ. Khác reui ở chỗ
   * nút đặt ngay trong khối chứ không ở cấp trang — một trang docs có hàng chục
   * khối, bắt lật theme toàn trang rồi cuộn tìm lại là mất mạch đọc.
   *
   * Chỉ gắn lớp `dark` lên khung preview, KHÔNG đụng `document.documentElement`
   * — nếu đụng thì bấm ở một khối sẽ lật cả trang, và trạng thái nút ở các khối
   * khác không còn khớp với thứ đang hiện.
   */
  readonly previewDark = signal<boolean>(false);

  readonly previewContainerClass = computed<string>(() => {
    const mode = this.viewport();
    // Chỉ gắn lớp `dark` + khoảng đệm. Nền và màu chữ đặt qua `previewStyle`
    // chứ KHÔNG dùng class `bg-neutral-primary`: class đó đọc `--color-*`, mà
    // `--color-*` chỉ resolve MỘT LẦN ở `:root` lúc build. Khối `.dark` trong
    // `tokens.css` khai lại 83 biến `--bg-*` nhưng 0 biến `--color-*`, nên
    // `bg-neutral-primary` bên trong một `.dark` cục bộ vẫn ra màu sáng.
    // Đo DOM xác nhận: cùng phần tử, `--bg-primary` ra #030712 mà
    // `--color-neutral-primary` vẫn #ffffff.
    const darkClass = this.previewDark() ? ' dark rounded-base p-4' : '';

    if (mode === 'mobile') {
      return `@container max-w-[375px] mx-auto p-4 rounded-lg border border-default shadow-md bg-neutral-secondary transition-all duration-300${darkClass}`;
    }
    if (mode === 'tablet') {
      return `@container max-w-[768px] mx-auto p-4 rounded-lg border border-default shadow-md bg-neutral-secondary transition-all duration-300${darkClass}`;
    }
    return `@container w-full transition-all duration-300${darkClass}`;
  });

  /**
   * Nền và chữ của khung preview, đọc biến LÚC CHẠY.
   *
   * Phải đi qua `style` chứ không qua class Tailwind: class `bg-*` cố định giá
   * trị lúc build nên không thấy được `.dark` cục bộ; còn `bg-[var(--bg-primary)]`
   * là tên class ghép động, Tailwind không sinh luật nào cho nó.
   */
  readonly previewStyle = computed<Record<string, string>>(() => {
    const empty: Record<string, string> = {};
    if (!this.previewDark()) return empty;
    return { 'background-color': 'var(--bg-primary)', color: 'var(--text-heading)' };
  });

  togglePreviewDark(): void {
    this.previewDark.update((v) => !v);
  }

  setViewport(mode: 'desktop' | 'tablet' | 'mobile'): void {
    this.viewport.set(mode);
    // Chờ Angular vẽ xong khung mới chụp nội dung.
    setTimeout(() => this.buildSrcdoc(), 0);
  }

  readonly effectiveTsCode = computed<string>(() => {
    const custom = this.tsCode();
    if (custom && custom.trim()) return custom;

    const codeInput = this.code();
    if (codeInput && codeInput.trim() && this.language() === 'typescript') return codeInput;

    // KHÔNG bịa code mẫu khi không được truyền. Bản trước sinh một đoạn
    // `ExampleComponent` giả, khiến tab TypeScript hiện code không liên quan
    // tới ví dụ đang xem — người đọc chép nhầm mà không biết.
    return '';
  });

  readonly effectiveHtmlCode = computed<string>(() => {
    const custom = this.htmlCode();
    if (custom && custom.trim()) return custom;

    const codeInput = this.code();
    if (codeInput && codeInput.trim() && this.language() === 'html') return codeInput;

    return '';
  });

  readonly codeLines = computed<CodeLine[]>(() => {
    const tab = this.activeTab();
    const raw = (tab === 'html' ? this.effectiveHtmlCode() : this.effectiveTsCode()) || '';
    if (!raw.trim()) return [];

    const lines = raw.trim().split('\n');
    return lines.map((line: string, index: number) => {
      const formatted = tab === 'html' ? this.formatHtml(line) : this.formatTs(line);
      return {
        number: index + 1,
        html: this.sanitizer.bypassSecurityTrustHtml(formatted || '&nbsp;'),
      };
    });
  });

  toggleCode(): void {
    this.showCode.update((v) => !v);
  }

  setTab(tab: 'html' | 'ts'): void {
    this.activeTab.set(tab);
  }

  copyCode(): void {
    const code = this.activeTab() === 'html' ? this.effectiveHtmlCode() : this.effectiveTsCode();
    if (!code) return;
    navigator.clipboard.writeText(code.trim());
    this.copied.set(true);
    setTimeout(() => {
      this.copied.set(false);
    }, 2000);
  }

  private formatHtml(code: string): string {
    const escape = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    let res = escape(code);

    res = res.replace(
      /(&lt;\/?)([\w-]+)/g,
      '$1<span class="text-rose-400 font-semibold">$2</span>',
    );
    res = res.replace(
      /([@#\(\)\[\]\w-]+)=(&quot;.*?&quot;)/g,
      '<span class="text-yellow-300">$1</span>=<span class="text-emerald-300">$2</span>',
    );
    res = res.replace(/(&quot;.*?&quot;)/g, '<span class="text-emerald-300">$1</span>');
    res = res.replace(/(&lt;!--.*?--&gt;)/g, '<span class="text-gray-400 italic">$1</span>');

    return res;
  }

  private formatTs(code: string): string {
    const escape = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    let res = escape(code);

    const keywords = [
      'import',
      'from',
      'export',
      'class',
      'const',
      'let',
      'readonly',
      'function',
      'return',
      'interface',
      'type',
      'boolean',
      'string',
      'number',
      'void',
    ];
    const kwRegex = new RegExp(`\\b(${keywords.join('|')})\\b`, 'g');
    res = res.replace(kwRegex, '<span class="text-purple-400 font-semibold">$1</span>');

    res = res.replace(/(@[\w]+)/g, '<span class="text-yellow-400 font-semibold">$1</span>');
    res = res.replace(
      /(&quot;.*?&quot;|&#39;.*?&#39;|`.*?`)/g,
      '<span class="text-emerald-300">$1</span>',
    );
    res = res.replace(/(\/\/.*$)/g, '<span class="text-gray-400 italic">$1</span>');

    return res;
  }
}
