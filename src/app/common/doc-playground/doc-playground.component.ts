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
import { OlIcon, OlIconService, provideOlIcons } from '@edmicro/olkit-icons';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { OLKIT_CLASS_MODULE } from './olkit-entries';
import {
  lucide_refresh_cw,
  lucide_check_line,
  lucide_ellipsis_vertical,
  lucide_x,
  lucide_copy,
} from '@edmicro/olkit-icons/lucide';

/** Type for icon metadata */
interface IconMetadata {
  name: string;
}

interface IconCatalogItem {
  name: string;
  category?: string;
  style?: string;
}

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
  /**
   * Tên một control boolean. Control đó bật thì prop này sinh thành
   * `[(name)]="name"` thay vì `[name]="giá trị"` — cho `model()` mà component
   * tự ghi ngược, ví dụ `multiple` khi bật `multipleToggle`.
   */
  twoWayWhen?: string;
}

/**
 * Khung playground: cột trái xem trước trực tiếp, cột phải chỉnh prop.
 * Code Angular được sinh lại theo đúng giá trị đang chọn, copy dùng ngay.
 */
@Component({
  selector: 'app-doc-playground',
  standalone: true,
  imports: [FormsModule, OlIcon],
  providers: [
    provideOlIcons({
      lucide_refresh_cw,
      lucide_check_line,
      lucide_ellipsis_vertical,
      lucide_x,
      lucide_copy,
    }),
  ],
  templateUrl: './doc-playground.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocPlaygroundComponent {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly iconService = inject(OlIconService);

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
  /**
   * Bật thì code sinh ra liệt kê **mọi** thuộc tính, kể cả cái đang ở giá trị
   * mặc định — để người đọc thấy component có những gì và mặc định là bao
   * nhiêu. Tắt (mặc định) thì chỉ giữ thuộc tính khác mặc định, đúng thứ nên
   * copy vào dự án thật.
   */
  /**
   * Code mẫu có kèm giá trị mặc định hay không. **Mặc định BẬT**: trang tài
   * liệu nên cho thấy toàn bộ API và giá trị mặc định của component, người đọc
   * tự tắt nếu muốn code gọn.
   */
  readonly showDefaults = signal<boolean>(true);

  private isTwoWay(control: PlaygroundControl): boolean {
    return !!control.twoWayWhen && this.state()[control.twoWayWhen] === true;
  }

  private readonly activeAttrs = computed(() =>
    this.controls()
      .map((c) => ({ control: c, value: this.state()[c.name] }))
      .filter(({ control, value }) => {
        if (value === null || value === undefined) return false;
        // Hai chiều thì luôn sinh, kể cả đang ở giá trị mặc định.
        if (this.isTwoWay(control)) return true;
        if (this.showDefaults()) return value !== '' || control.default !== undefined;
        const fallback = control.default ?? (control.type === 'boolean' ? false : '');
        return value !== fallback && value !== '' && value !== undefined;
      }),
  );

  readonly generatedCode = computed<string>(() => {
    const tag = this.tag();
    const active = this.activeAttrs();

    const attrs = active
      .filter(({ control }) => !control.slot)
      .map(({ control, value }) => {
        if (this.isTwoWay(control)) return `  [(${control.name})]="${control.name}"`;
        if (control.type === 'boolean' || control.type === 'number') {
          return `  [${control.name}]="${value}"`;
        }
        return `  ${control.name}="${value}"`;
      });

    // Control kiểu slot sinh phần tử con, không phải thuộc tính.
    const slotEls = active
      .filter(({ control }) => control.slot)
      // Icon rỗng thì KHÔNG sinh thẻ: `<ol-icon leftIcon name="" />` copy về là
      // một ô trống, không phải mã mẫu dùng được.
      .filter(({ value }) => value !== '' && value !== null && value !== undefined)
      .map(({ control, value }) => `  <ol-icon ${control.slot} name="${value}" />`);

    // `slotContent` có thể nhiều dòng (nhóm nút, slide carousel). Thụt đều MỌI
    // dòng — trước đây chỉ thêm hai dấu cách vào đầu chuỗi nên từ dòng thứ hai
    // mã mẫu mất thụt lề, copy về đọc lệch bậc.
    const text = this.slotContent().trim();
    const indentedContent = text
      ? text
          .split('\n')
          .map((d) => `  ${d.trim()}`)
          .join('\n')
      : '';
    const children = [...slotEls, ...(indentedContent ? [indentedContent] : [])];

    if (!attrs.length && !children.length) return `<${tag} />`;
    if (!attrs.length) return `<${tag}>\n${children.join('\n')}\n</${tag}>`;

    // Dấu `>` phải xuống dòng riêng, không dính vào thuộc tính cuối — trước đây
    // sinh ra `<ol-button\n  color="default">` đọc rất khó.
    const open = `<${tag}\n${attrs.join('\n')}\n`;
    return children.length ? `${open}>\n${children.join('\n')}\n</${tag}>` : `${open}/>`;
  });

  /** Tab đang xem: HTML hay TypeScript. */
  readonly activeTab = signal<'html' | 'ts'>('html');

  /**
   * Tên class Angular suy thẳng từ selector: `ol-icon-shape` -> `OlIconShape`.
   *
   * Trước đây phải mang một bảng ngoại lệ chín selector, vì chín component
   * giữ tiền tố `Ol` còn số kia thì không. Sau lượt đổi tên toàn thư viện
   * (mọi class là `Ol<Tên>`, không đuôi `Component`) luật này đúng cho tất cả,
   * nên bảng đã xoá.
   *
   * Còn đúng MỘT ngoại lệ: `ol-tree-node` suy ra `OlTreeNode`, mà tên đó đã
   * thuộc về interface dữ liệu của cây, nên class component là
   * `OlTreeNodeItem`. Đối chiếu 105 selector với `dist/olkit/**.d.ts`: 104
   * suy đúng, chỉ mình nó lệch.
   *
   * Sai ở đây không làm hỏng build docs — nó chỉ in ra dòng `import` sai cho
   * người đọc copy về. Spec khoá lại vài selector tiêu biểu.
   */
  /**
   * Lớp cần import THÊM ngoài lớp suy từ `tag`.
   *
   * `/tooltip` đặt `tag="ol-button"` vì playground dựng một nút để rê chuột
   * vào, nhưng thứ nó điều khiển là directive `[olTooltip]`. Không khai thêm
   * thì mã mẫu chỉ `import { OlButton }` và người copy về sẽ thiếu directive —
   * tooltip không chạy mà build vẫn xanh.
   */
  readonly extraImports = input<string[]>([]);

  private static readonly CLASS_NAME_OVERRIDES: Record<string, string> = {
    'ol-tree-node': 'OlTreeNodeItem',
  };

  private readonly componentClass = computed(() => {
    const override = DocPlaygroundComponent.CLASS_NAME_OVERRIDES[this.tag()];
    if (override) return override;
    const tag = this.tag()
      .replace(/^ol-/, '')
      .replace(/-internal$/, '');
    return (
      'Ol' +
      tag
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join('')
    );
  });

  /** Code TypeScript: phần import cần thiết để dùng được đoạn HTML ở trên. */
  readonly generatedTs = computed<string>(() => {
    const names = [this.componentClass()];
    // Chỉ import `OlIcon` khi code HTML THẬT SỰ sinh thẻ `<ol-icon>` —
    // control icon đang rỗng thì không sinh thẻ, import vào là thừa và người
    // copy sẽ nhận cảnh báo "imported but not used".
    const iconAttrs = this.activeAttrs().filter(
      ({ control, value }) =>
        (control.slot || control.type === 'icon') &&
        value !== '' &&
        value !== null &&
        value !== undefined,
    );
    const usesIcon = iconAttrs.length > 0;
    if (usesIcon) names.push('OlIcon');
    for (const x of this.extraImports()) if (!names.includes(x)) names.push(x);

    // Loại bỏ duplicate names
    const uniqueNames = Array.from(new Set(names));
    const list = uniqueNames.join(', ');

    // Thu thập tất cả icon names để sinh provideOlIconsByName
    const iconNames = new Set<string>();
    for (const { value } of iconAttrs) {
      if (typeof value === 'string' && value.trim()) {
        iconNames.add(value.trim());
      }
    }

    // Sinh providers cho icons nếu có
    const iconProviders =
      iconNames.size > 0
        ? `
  providers: [
    provideOlIconsByName([
${Array.from(iconNames)
  .map((name) => `      '${name}',`)
  .join('\n')}
    ]),
  ],`
        : '';

    // Mỗi lớp import từ đường của nó (`@edmicro/olkit/button`,
    // `@edmicro/olkit-icons`…): entry gốc `@edmicro/olkit` đã deprecated, kéo
    // cả thư viện vào bundle. Lớp không có trong bảng → lùi về entry gốc
    // (vẫn chạy, chỉ nặng hơn).
    const byModule = new Map<string, string[]>();
    const add = (mod: string, name: string) =>
      byModule.set(mod, [...(byModule.get(mod) ?? []), name]);
    for (const name of uniqueNames) add(OLKIT_CLASS_MODULE[name] ?? '@edmicro/olkit', name);
    if (iconNames.size > 0) add('@edmicro/olkit-icons', 'provideOlIconsByName');
    const importLines = [...byModule]
      .map(([mod, ns]) => `import { ${ns.join(', ')} } from '${mod}';`)
      .join('\n');

    return `// vi-du.component.ts
import { Component } from '@angular/core';
${importLines}

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [${list}],${iconProviders}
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
  /**
   * Bốn bộ icon đã nạp trong kho. `prefix` là thứ quyết định tên tra được:
   * `lucide` có **1829/1829 khoá đều mang tiền tố** nên tên trần không tra ra
   * gì; `olkit` có cả hai dạng (443 trần + 443 tiền tố) nên để trần cho gọn.
   */
  static readonly ICON_COLLECTIONS: { id: string; label: string; canPrefix: boolean }[] = [
    { id: 'olkit', label: 'Olkit', canPrefix: false },
    { id: 'solar', label: 'Solar', canPrefix: true },
    { id: 'mynaui', label: 'MynaUI', canPrefix: true },
    { id: 'lucide', label: 'Lucide', canPrefix: true },
  ];
  readonly iconCollections = DocPlaygroundComponent.ICON_COLLECTIONS;

  /** Bộ đang xem trong popup. Đổi bộ thì nạp catalog tương ứng. */
  readonly iconCollection = signal<string>('olkit');

  /** Icon của bộ đang chọn: tên + danh mục + kiểu, nạp lười khi mở popup. */
  readonly iconList = signal<{ name: string; category: string; style: string }[]>([]);

  /** Catalog đã nạp, khoá theo id bộ — đổi qua lại không tải lại mạng. */
  private readonly cacheCatalog = new Map<
    string,
    { name: string; category: string; style: string }[]
  >();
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
    await this.loadCatalog(this.iconCollection());
  }

  /** Đổi bộ icon trong popup; giữ nguyên ô tìm kiếm, đặt lại bộ lọc. */
  async switchCollection(id: string): Promise<void> {
    if (id === this.iconCollection()) return;
    this.iconCollection.set(id);
    this.iconCategory.set('all');
    this.iconStyle.set('all');
    await this.loadCatalog(id);
  }

  private async loadCatalog(id: string): Promise<void> {
    const cached = this.cacheCatalog.get(id);
    if (cached) {
      this.iconList.set(cached);
      return;
    }
    this.iconLoading.set(true);
    try {
      // Lazy load metadata và preload SVG registry song song
      const [metadata] = await Promise.all([
        this.loadMetadata(id),
        this.iconService.preloadRegistry(id),
      ]);
      const icons = (Array.isArray(metadata) ? metadata : [metadata]).map((icon: any) => ({
        name: icon.name,
        category: icon.category ?? '',
        style: icon.style ?? '',
      }));
      this.cacheCatalog.set(id, icons);
      this.iconList.set(icons);
    } catch {
      // Không nạp được thì popup để trống, người dùng vẫn gõ tay được.
    } finally {
      this.iconLoading.set(false);
    }
  }

  /**
   * Lazy load metadata từ registry (tree-shakeable)
   */
  private async loadMetadata(collection: string): Promise<IconMetadata[]> {
    switch (collection) {
      case 'solar': {
        const { SOLAR_METADATA } =
          await import('../../../../projects/olkit-icons/src/lib/icon/registries/solar.metadata');
        return SOLAR_METADATA;
      }
      case 'mynaui': {
        const { MYNAUI_METADATA } =
          await import('../../../../projects/olkit-icons/src/lib/icon/registries/mynaui.metadata');
        return MYNAUI_METADATA;
      }
      case 'olkit': {
        const { OLKIT_METADATA } =
          await import('../../../../projects/olkit-icons/src/lib/icon/registries/olkit.metadata');
        return OLKIT_METADATA;
      }
      case 'lucide': {
        const { LUCIDE_METADATA } =
          await import('../../../../projects/olkit-icons/src/lib/icon/registries/lucide.metadata');
        return LUCIDE_METADATA;
      }
      default:
        throw new Error(`Unknown collection: ${collection}`);
    }
  }

  /**
   * Tên đầy đủ để `ol-icon` tra được. `lucide` KHÔNG có khoá trần nào nên
   * thiếu tiền tố là icon rỗng — không báo lỗi, chỉ là ô trống.
   */
  fullIconName(icon: string): string {
    if (icon.includes(':')) {
      return icon;
    }
    const collection = DocPlaygroundComponent.ICON_COLLECTIONS.find(
      (b) => b.id === this.iconCollection(),
    );
    return collection?.canPrefix ? `${collection.id}:${icon}` : icon;
  }

  closeIconPicker(): void {
    this.iconPickerFor.set(null);
    this.iconQuery.set('');
    this.iconCategory.set('all');
    this.iconStyle.set('all');
  }

  pickIcon(control: string, icon: string): void {
    // Lưu TÊN ĐẦY ĐỦ, không phải tên hiển thị trong lưới: người dùng copy code
    // ra dự án của họ và `ol-icon` phải tra được.
    this.setValue(control, this.fullIconName(icon));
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
        '<span class="text-yellow-300">$1</span>=<span class="text-emerald-300">$2</span>',
      );
  }

  private highlightTs(code: string): string {
    const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    return escaped
      .replace(
        /\b(import|from|export|class|standalone|selector|imports|templateUrl)\b/g,
        '<span class="text-purple-400 font-semibold">$1</span>',
      )
      .replace(/(@Component)/g, '<span class="text-yellow-400 font-semibold">$1</span>')
      .replace(/('[^']*')/g, '<span class="text-emerald-300">$1</span>');
  }
}
