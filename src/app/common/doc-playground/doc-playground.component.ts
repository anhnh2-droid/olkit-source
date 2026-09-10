import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/** Một prop có thể chỉnh trong playground. */
export interface PlaygroundControl {
  /** Tên prop, dùng luôn làm key trong state và tên thuộc tính khi sinh code. */
  name: string;
  /** Nhãn hiển thị; không có thì dùng name. */
  label?: string;
  type: 'select' | 'boolean' | 'text' | 'number';
  /** Danh sách lựa chọn cho type='select'. */
  options?: (string | number)[];
  value: string | number | boolean;
  /** Giá trị mặc định của component — trùng thì bỏ khỏi code sinh ra. */
  default?: string | number | boolean;
  min?: number;
  max?: number;
  /** Mô tả ngắn hiện dưới control. */
  hint?: string;
}

/**
 * Khung playground: cột trái xem trước trực tiếp, cột phải chỉnh prop.
 * Code Angular được sinh lại theo đúng giá trị đang chọn, copy dùng ngay.
 */
@Component({
  selector: 'app-doc-playground',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './doc-playground.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocPlaygroundComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly title = input<string>('Playground');
  readonly description = input<string>('Chỉnh thuộc tính bên phải để xem thay đổi ngay.');
  /** Selector component đem ra thử, ví dụ 'ol-button'. */
  readonly tag = input.required<string>();
  /** Nội dung con hiện giữa thẻ mở và thẻ đóng khi sinh code. */
  readonly slotContent = input<string>('');
  readonly controls = input<PlaygroundControl[]>([]);

  /** Phát state ra ngoài để trang doc bind vào component đang xem trước. */
  readonly stateChange = output<Record<string, string | number | boolean>>();

  /** Giá trị đang chọn, khởi tạo từ controls rồi tự quản lý. */
  private readonly overrides = signal<Record<string, string | number | boolean>>({});

  readonly state = computed<Record<string, string | number | boolean>>(() => {
    const base: Record<string, string | number | boolean> = {};
    for (const c of this.controls()) base[c.name] = c.value;
    return { ...base, ...this.overrides() };
  });

  constructor() {
    effect(() => this.stateChange.emit(this.state()));
  }

  valueOf(name: string): string | number | boolean {
    return this.state()[name];
  }

  setValue(name: string, value: string | number | boolean): void {
    this.overrides.update((prev) => ({ ...prev, [name]: value }));
  }

  onCheckbox(name: string, event: Event): void {
    this.setValue(name, (event.target as HTMLInputElement).checked);
  }

  onInput(name: string, event: Event, asNumber = false): void {
    const raw = (event.target as HTMLInputElement | HTMLSelectElement).value;
    this.setValue(name, asNumber ? Number(raw) : raw);
  }

  reset(): void {
    this.overrides.set({});
  }

  /** Chỉ sinh thuộc tính khác mặc định — code ngắn, đúng thói quen viết tay. */
  private readonly activeAttrs = computed(() =>
    this.controls()
      .map((c) => ({ control: c, value: this.state()[c.name] }))
      .filter(({ control, value }) => {
        const fallback = control.default ?? (control.type === 'boolean' ? false : '');
        return value !== fallback && value !== '' && value !== null && value !== undefined;
      })
  );

  readonly generatedCode = computed<string>(() => {
    const tag = this.tag();
    const attrs = this.activeAttrs().map(({ control, value }) => {
      if (control.type === 'boolean') return `  [${control.name}]="${value}"`;
      if (control.type === 'number') return `  [${control.name}]="${value}"`;
      return `  ${control.name}="${value}"`;
    });

    const slot = this.slotContent();
    if (!attrs.length) {
      return slot ? `<${tag}>${slot}</${tag}>` : `<${tag} />`;
    }
    const open = `<${tag}\n${attrs.join('\n')}`;
    return slot ? `${open}>\n  ${slot}\n</${tag}>` : `${open} />`;
  });

  readonly codeLines = computed<{ number: number; html: SafeHtml }[]>(() =>
    this.generatedCode()
      .split('\n')
      .map((line, i) => ({
        number: i + 1,
        html: this.sanitizer.bypassSecurityTrustHtml(this.highlight(line) || '&nbsp;'),
      }))
  );

  readonly copied = signal(false);

  copyCode(): void {
    navigator.clipboard.writeText(this.generatedCode());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  private highlight(code: string): string {
    const escaped = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    return escaped
      .replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="text-rose-400 font-semibold">$2</span>')
      .replace(
        /([@#[\]()\w-]+)=(&quot;.*?&quot;)/g,
        '<span class="text-amber-300">$1</span>=<span class="text-emerald-300">$2</span>'
      );
  }
}
