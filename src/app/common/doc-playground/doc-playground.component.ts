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
import { IconComponent } from '@edmicro/olkit';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/** Một prop có thể chỉnh trong playground. */
export interface PlaygroundControl {
  /** Tên prop, dùng luôn làm key trong state và tên thuộc tính khi sinh code. */
  name: string;
  /** Nhãn hiển thị; không có thì dùng name. */
  label?: string;
  type: 'select' | 'boolean' | 'text' | 'number' | 'icon';
  /** Danh sách lựa chọn cho type='select'. */
  options?: (string | number)[];
  value: string | number | boolean;
  /** Giá trị mặc định của component — trùng thì bỏ khỏi code sinh ra. */
  default?: string | number | boolean;
  min?: number;
  max?: number;
  /** Mô tả ngắn hiện dưới control. */
  hint?: string;
  /** Control này không sinh ra thuộc tính mà sinh phần tử con vào slot.
   *  Ví dụ slot='leftIcon' -> <ol-icon leftIcon name="..." /> */
  slot?: string;
}

/**
 * Khung playground: cột trái xem trước trực tiếp, cột phải chỉnh prop.
 * Code Angular được sinh lại theo đúng giá trị đang chọn, copy dùng ngay.
 */
@Component({
  selector: 'app-doc-playground',
  standalone: true,
  imports: [FormsModule, IconComponent],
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
      }),
  );

  readonly generatedCode = computed<string>(() => {
    const tag = this.tag();
    const active = this.activeAttrs();

    const attrs = active
      .filter(({ control }) => !control.slot)
      .map(({ control, value }) => {
        if (control.type === 'boolean' || control.type === 'number') {
          return `  [${control.name}]="${value}"`;
        }
        return `  ${control.name}="${value}"`;
      });

    // Control kiểu slot sinh phần tử con, không phải thuộc tính.
    const slotEls = active
      .filter(({ control }) => control.slot)
      .map(({ control, value }) => `  <ol-icon ${control.slot} name="${value}" />`);

    const text = this.slotContent();
    const children = [...slotEls, ...(text ? [`  ${text}`] : [])];

    if (!attrs.length && !children.length) return `<${tag} />`;
    if (!attrs.length) return `<${tag}>\n${children.join('\n')}\n</${tag}>`;

    const open = `<${tag}\n${attrs.join('\n')}`;
    return children.length ? `${open}>\n${children.join('\n')}\n</${tag}>` : `${open} />`;
  });

  /** Tab đang xem: HTML hay TypeScript. */
  readonly activeTab = signal<'html' | 'ts'>('html');

  /**
   * Tên class KHÔNG suy được cho mọi selector. Chín component giữ tiền tố `Ol`
   * trong tên class, nên luật `ol-icon-shape -> IconShapeComponent` sinh ra tên
   * không tồn tại và người dùng copy code về sẽ lỗi build.
   *
   * Đo bằng chính TypeScript: `import { AlertComponent } from '@edmicro/olkit'`
   * cho `TS2724: has no exported member named 'AlertComponent'. Did you mean
   * 'OlAlertComponent'?`. Trang `/alerts` đang hiện đúng dòng import hỏng đó.
   */
  private static readonly TEN_CLASS_RIENG: Record<string, string> = {
    'ol-accordion': 'OlAccordionComponent',
    'ol-accordion-item': 'OlAccordionItemComponent',
    'ol-alert': 'OlAlertComponent',
    'ol-banner': 'OlBannerComponent',
    'ol-skeleton': 'OlSkeletonComponent',
    'ol-speed-dial': 'OlSpeedDialComponent',
    'ol-toast': 'OlToastComponent',
    'ol-toast-container': 'OlToastContainerComponent',
    'ol-tooltip-internal': 'OlTooltipComponent',
  };

  /** Tên class Angular suy từ selector: ol-icon-shape -> IconShapeComponent. */
  private readonly componentClass = computed(() => {
    const tag = this.tag();
    const rieng = DocPlaygroundComponent.TEN_CLASS_RIENG[tag];
    if (rieng) return rieng;
    const parts = tag.replace(/^ol-/, '').split('-');
    return parts.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('') + 'Component';
  });

  /** Code TypeScript: phần import cần thiết để dùng được đoạn HTML ở trên. */
  readonly generatedTs = computed<string>(() => {
    const names = [this.componentClass()];
    if (this.activeAttrs().some(({ control }) => control.slot || control.type === 'icon')) {
      names.push('IconComponent');
    }
    const list = names.join(', ');
    return `import { Component } from '@angular/core';
import { ${list} } from '@edmicro/olkit';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [${list}],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {}`;
  });

  readonly currentCode = computed(() =>
    this.activeTab() === 'html' ? this.generatedCode() : this.generatedTs(),
  );

  readonly codeLines = computed<{ number: number; html: SafeHtml }[]>(() =>
    this.currentCode()
      .split('\n')
      .map((line, i) => ({
        number: i + 1,
        html: this.sanitizer.bypassSecurityTrustHtml(this.highlight(line) || '&nbsp;'),
      })),
  );

  // ----- Chọn icon -----
  /** Icon nội bộ (bộ olkit): tên + danh mục + kiểu, nạp lười khi mở popup. */
  readonly iconList = signal<{ name: string; category: string; style: string }[]>([]);
  readonly iconQuery = signal('');
  readonly iconCategory = signal('all');
  readonly iconStyle = signal('all');
  /** Tên control đang mở popup chọn icon; null là đang đóng. */
  readonly iconPickerFor = signal<string | null>(null);
  readonly iconLoading = signal(false);

  /** Danh mục có trong bộ icon, kèm số lượng. */
  readonly iconCategories = computed(() => {
    const counts = new Map<string, number>();
    for (const ic of this.iconList()) counts.set(ic.category, (counts.get(ic.category) ?? 0) + 1);
    return [
      { id: 'all', label: 'Tất cả', count: this.iconList().length },
      ...[...counts.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([id, count]) => ({ id, label: this.toLabel(id), count })),
    ];
  });

  /** Kiểu nét có trong bộ icon. */
  readonly iconStyles = computed(() => {
    const counts = new Map<string, number>();
    for (const ic of this.iconList()) counts.set(ic.style, (counts.get(ic.style) ?? 0) + 1);
    return [
      { id: 'all', label: 'Tất cả kiểu' },
      ...[...counts.entries()].map(([id]) => ({ id, label: this.toLabel(id) })),
    ];
  });

  readonly filteredIcons = computed(() => {
    const q = this.iconQuery().trim().toLowerCase();
    const cat = this.iconCategory();
    const st = this.iconStyle();
    return this.iconList().filter(
      (ic) =>
        (cat === 'all' || ic.category === cat) &&
        (st === 'all' || ic.style === st) &&
        (!q || ic.name.includes(q)),
    );
  });

  private toLabel(value: string): string {
    return value.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  async openIconPicker(name: string): Promise<void> {
    this.iconPickerFor.set(name);
    if (this.iconList().length) return;
    this.iconLoading.set(true);
    try {
      const res = await fetch('assets/iconify/olkit/catalog.json');
      if (!res.ok) return;
      const data = (await res.json()) as { icons: [string, string, string][] };
      this.iconList.set(data.icons.map(([name, category, style]) => ({ name, category, style })));
    } catch {
      // Không nạp được thì popup để trống, người dùng vẫn gõ tay được.
    } finally {
      this.iconLoading.set(false);
    }
  }

  closeIconPicker(): void {
    this.iconPickerFor.set(null);
    this.iconQuery.set('');
    this.iconCategory.set('all');
    this.iconStyle.set('all');
  }

  pickIcon(control: string, icon: string): void {
    this.setValue(control, icon);
    this.closeIconPicker();
  }

  readonly copied = signal(false);

  copyCode(): void {
    navigator.clipboard.writeText(this.currentCode());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  private highlight(code: string): string {
    if (this.activeTab() === 'ts') return this.highlightTs(code);
    const escaped = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    return escaped
      .replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="text-rose-400 font-semibold">$2</span>')
      .replace(
        /([@#[\]()\w-]+)=(&quot;.*?&quot;)/g,
        '<span class="text-amber-300">$1</span>=<span class="text-emerald-300">$2</span>',
      );
  }

  private highlightTs(code: string): string {
    const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    return escaped
      .replace(
        /\b(import|from|export|class|standalone|selector|imports|templateUrl)\b/g,
        '<span class="text-purple-400 font-semibold">$1</span>',
      )
      .replace(/(@Component)/g, '<span class="text-amber-400 font-semibold">$1</span>')
      .replace(/('[^']*')/g, '<span class="text-emerald-300">$1</span>');
  }
}
