import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ButtonComponent, IconComponent } from '@edmicro/olkit';

export interface CodeLine {
  number: number;
  html: SafeHtml;
}

@Component({
  selector: 'app-doc-example',
  standalone: true,
  imports: [CommonModule, ButtonComponent, IconComponent],
  templateUrl: './doc-example.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
    const toi = this.previewDark() ? ' dark rounded-base p-4' : '';

    if (mode === 'mobile') {
      return `@container max-w-[375px] mx-auto p-4 rounded-2xl border border-default shadow-md bg-neutral-secondary transition-all duration-300${toi}`;
    }
    if (mode === 'tablet') {
      return `@container max-w-[768px] mx-auto p-4 rounded-2xl border border-default shadow-md bg-neutral-secondary transition-all duration-300${toi}`;
    }
    return `@container w-full transition-all duration-300${toi}`;
  });

  /**
   * Nền và chữ của khung preview, đọc biến LÚC CHẠY.
   *
   * Phải đi qua `style` chứ không qua class Tailwind: class `bg-*` cố định giá
   * trị lúc build nên không thấy được `.dark` cục bộ; còn `bg-[var(--bg-primary)]`
   * là tên class ghép động, Tailwind không sinh luật nào cho nó.
   */
  readonly previewStyle = computed<Record<string, string>>(() => {
    const rong: Record<string, string> = {};
    if (!this.previewDark()) return rong;
    return { 'background-color': 'var(--bg-primary)', color: 'var(--text-heading)' };
  });

  togglePreviewDark(): void {
    this.previewDark.update((v) => !v);
  }

  setViewport(mode: 'desktop' | 'tablet' | 'mobile'): void {
    this.viewport.set(mode);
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
      '<span class="text-amber-300">$1</span>=<span class="text-emerald-300">$2</span>',
    );
    res = res.replace(/(&quot;.*?&quot;)/g, '<span class="text-emerald-300">$1</span>');
    res = res.replace(/(&lt;!--.*?--&gt;)/g, '<span class="text-gray-500 italic">$1</span>');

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

    res = res.replace(/(@[\w]+)/g, '<span class="text-amber-400 font-semibold">$1</span>');
    res = res.replace(
      /(&quot;.*?&quot;|&#39;.*?&#39;|`.*?`)/g,
      '<span class="text-emerald-300">$1</span>',
    );
    res = res.replace(/(\/\/.*$)/g, '<span class="text-gray-500 italic">$1</span>');

    return res;
  }
}
