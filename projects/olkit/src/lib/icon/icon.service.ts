import { Service, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Observable, from, of } from 'rxjs';
import { catchError, map, shareReplay, tap } from 'rxjs/operators';
// Lazy-loaded registries by collection for better tree-shaking
type IconRegistry = Record<string, () => string>;
// import { OL_ICONS } from './icons.data'; // REMOVED - using tree-shakeable lazy-loaded registries

/**
 * Bốn interface `IconManifestEntry` / `IconifyIconData` / `IconifyAliasData` /
 * `IconifyCollectionData` của bản master là tàn dư tầng fetch Iconify — chính
 * ba hàm dùng chúng đã bị cắt ở `00652d6`. Quét cả hai cây: **0 chỗ tham
 * chiếu** ngoài việc chúng khai lẫn nhau, nên không mang sang.
 */
@Service()
export class OlIconService {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly cache = new Map<string, SafeHtml>();
  private readonly inFlight = new Map<string, Observable<SafeHtml | null>>();

  // Lazy-loaded registries cache
  private readonly loadedRegistries = new Map<string, IconRegistry>();
  private readonly registryLoadingPromises = new Map<string, Promise<IconRegistry>>();

  constructor() {}

  /**
   * Lấy SVG SafeHtml tức thì đồng bộ 0ms từ Lazy-Loaded Registries
   * Registries được lazy load theo collection để hỗ trợ tree-shaking tốt hơn.
   *
   * Supports: 'icon-name', 'solar:icon-name', 'mynaui:icon-name', 'lucide:icon-name'
   */
  getIconSync(name: string, variant: string = 'linear'): SafeHtml | null {
    // `input.required<string>()` KHÔNG chặn được `undefined` lúc chạy:
    // `[name]="bieuThuc"` mà biểu thức trả undefined thì giá trị đó đi thẳng
    // vào đây và `name.trim()` ném TypeError. Tra không ra thì trả null, giống
    // hệt khi tra một tên không tồn tại.
    if (typeof name !== 'string' || !name.trim()) return null;

    const key = this.normalizeKey(name, variant);

    // Check cache first
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    const normName = name.trim().toLowerCase();
    const resolvedName = this.aliasMap[normName] || normName;

    // Try loaded registries (sync only - no async loading in getIconSync)
    for (const registry of this.loadedRegistries.values()) {
      // Có alias thì CHỈ tra theo alias. Trước đây thứ tự là
      // `registry[name] || registry[normName] || registry[resolvedName]` nên
      // alias không bao giờ thắng khi một bộ đã có sẵn khoá cùng tên. Đảo thứ
      // tự vẫn chưa đủ: `check -> lucide:check` không có trong solar, nên nó
      // rơi xuống `registry['check']` và lại ra icon vòng tròn của solar.
      //
      // Vì vậy khi tên CÓ alias thì bỏ hẳn hai nhánh sau — alias là quyết định
      // cuối cùng, và đó là cách duy nhất đổi được icon mà không bị
      // `gen-registry-metadata.js` ghi đè (registry là file sinh tự động).
      const hasAlias = resolvedName !== normName;
      const lazyGetter = hasAlias ? registry[resolvedName] : registry[name] || registry[normName];
      if (lazyGetter) {
        try {
          const svg = lazyGetter();
          if (svg) {
            const cleaned = this.cleanSvg(svg);
            const safe = this.sanitizer.bypassSecurityTrustHtml(cleaned);
            this.cache.set(key, safe);
            return safe;
          }
        } catch (e) {
          console.warn(`[OlIcon] Failed to load icon: ${name}`, e);
        }
      }
    }

    // Icon not found in loaded registries
    return null;
  }

  /**
   * Lấy SVG SafeHtml cho icon theo tên và biến thể (Observable với lazy loading)
   * Tự động lazy load registry collection nếu chưa có
   */
  getIcon(name: string, variant: string = 'linear'): Observable<SafeHtml | null> {
    if (typeof name !== 'string' || !name.trim()) return of(null);

    // Try sync first
    const sync = this.getIconSync(name, variant);
    if (sync) return of(sync);

    // Determine collection from icon name
    const collection = this.getCollectionFromName(name);

    if (collection) {
      // Explicit collection specified
      return from(this.loadRegistry(collection)).pipe(
        map(() => this.getIconSync(name, variant)),
        catchError(() => of(null)),
      );
    }

    // No explicit collection - search all collections
    return from(this.getIconFromAllCollections(name, variant)).pipe(catchError(() => of(null)));
  }

  /**
   * Preload icon registry for a collection
   * Useful for eager loading icons that will be used
   */
  async preloadRegistry(collection: 'olkit' | 'solar' | 'mynaui'): Promise<void> {
    await this.loadRegistry(collection);
  }

  private getCollectionFromName(name: string): 'olkit' | 'solar' | 'mynaui' | null {
    const normName = name.trim().toLowerCase();

    // Check for explicit prefix
    if (normName.startsWith('solar:')) return 'solar';
    if (normName.startsWith('mynaui:')) return 'mynaui';
    if (normName.startsWith('olkit:')) return 'olkit';

    // For icons without prefix, we need to check all registries
    // Return null to trigger checking all collections
    return null;
  }

  /**
   * Get icon from all collections (tries olkit → solar → mynaui)
   */
  private async getIconFromAllCollections(name: string, variant: string): Promise<SafeHtml | null> {
    // Lucide đứng CUỐI: khoá của nó đều mang tiền tố `lucide:` nên không
    // tranh chấp với tên trần, nhưng để cuối thì ba bộ cũ vẫn được tra trước
    // và không phải tải thêm chunk 646 KB cho những lượt gọi tên trần.
    const collections: Array<'olkit' | 'solar' | 'mynaui' | 'lucide'> = [
      'olkit',
      'solar',
      'mynaui',
      'lucide',
    ];

    for (const collection of collections) {
      await this.loadRegistry(collection);
      const result = this.getIconSync(name, variant);
      if (result) return result;
    }

    return null;
  }

  private async loadRegistry(
    collection: 'olkit' | 'solar' | 'mynaui' | 'lucide',
  ): Promise<IconRegistry> {
    // Return cached registry
    if (this.loadedRegistries.has(collection)) {
      return this.loadedRegistries.get(collection)!;
    }

    // Return in-flight promise
    if (this.registryLoadingPromises.has(collection)) {
      return this.registryLoadingPromises.get(collection)!;
    }

    // Lazy load registry module by collection
    // Each registry uses named imports for proper tree-shaking
    const promise = (async () => {
      try {
        let registry: IconRegistry;

        switch (collection) {
          case 'olkit':
            const olkitModule = await import('./registries/olkit.registry');
            registry = olkitModule.OLKIT_ICONS_REGISTRY;
            break;
          case 'solar':
            const solarModule = await import('./registries/solar.registry');
            registry = solarModule.SOLAR_ICONS_REGISTRY;
            break;
          case 'mynaui':
            const mynauiModule = await import('./registries/mynaui.registry');
            registry = mynauiModule.MYNAUI_ICONS_REGISTRY;
            break;
          case 'lucide':
            const lucideModule = await import('./registries/lucide.registry');
            registry = lucideModule.LUCIDE_ICONS_REGISTRY;
            break;
          default:
            throw new Error(`Unknown collection: ${collection}`);
        }

        this.loadedRegistries.set(collection, registry);
        this.registryLoadingPromises.delete(collection);
        return registry;
      } catch (error) {
        this.registryLoadingPromises.delete(collection);
        console.error(`[OlIcon] Failed to load ${collection} registry:`, error);
        throw error;
      }
    })();

    this.registryLoadingPromises.set(collection, promise);
    return promise;
  }

  /**
   * Alias map: ánh xạ tên icon thay thế sang tên chuẩn trong ICONS_REGISTRY.
   * Hỗ trợ tree-shaking - chỉ bundle icons thực sử dụng.
   */
  private readonly aliasMap: Record<string, string> = {
    /**
     * `check` phải là DẤU TÍCH THUẦN, không vòng tròn bao quanh.
     *
     * `solar.registry.ts` (file SINH TỰ ĐỘNG) ánh xạ `check` sang
     * `SOLAR_CHECK_CIRCLE_LINEAR` — icon có `<circle r="10">`. Đo
     * /checkbox-radio ngày 2026-09-16: 10/10 ô đã chọn render vòng tròn quanh
     * dấu tích, trong khi Figma `Checkbox input, Checked=True` (#1149:54710)
     * vẽ MỘT path đặc, không circle.
     *
     * Sửa ở đây chứ không sửa registry: registry do
     * `scripts/gen-registry-metadata.js` sinh lại, vá tay sẽ mất.
     * 19 chỗ trong repo dùng `name="check"` đều là ngữ cảnh dấu tích.
     */
    check: 'lucide:check',

    /**
     * `close` phải là DẤU X THUẦN, không vòng tròn bao quanh — cùng lớp lỗi
     * với `check` ngay trên.
     *
     * Registry KHÔNG có khoá `close` trần (tra cả 13.064 khoá: chỉ có
     * `close-circle`, `close-square`, và `lucide:x` / `mynaui:x`). Nên 17 chỗ
     * trong repo phải viết `name="close-circle"` — icon có `<circle r="10">`.
     *
     * Đọc Figma 2026-09-17: mọi node `close` trong `ol-select`, `ol-tag-input`,
     * `ol-autocomplete-menu`, `ol-autocomplete-item`, `ol-alert`,
     * `ol-modal-header`, `ol-modal-footer`, `ol-drawer-header` đều có
     * **ellipse = 0** và đúng **1 VECTOR** — dấu X trần, KHÔNG vòng tròn.
     * Code lệch Figma ở cả 7 component đo được.
     *
     * Sửa ở đây chứ không sửa registry: registry do
     * `scripts/gen-registry-metadata.js` sinh lại, vá tay sẽ mất.
     */
    close: 'lucide:x',
    x: 'lucide:x',

    minus: 'lucide:minus',

    /**
     * `plus` phải là DẤU CỘNG THUẦN, cặp với `minus` ngay trên — cùng lớp lỗi
     * với `check` và `close`.
     *
     * Registry KHÔNG có khoá `plus` trần (tra 13.241 khoá: chỉ `plus-minus`,
     * `user-plus`, `user-plus-rounded`, và `lucide:plus` / `mynaui:plus`). Tên
     * `plus` rơi vào một icon CÓ VÒNG TRÒN qua đường tra khác.
     *
     * Đo /forms 2026-09-17 trên `ol-input-counter`: nút `minus` render 1 path
     * trần, nút `plus` ngay cạnh render kèm `<circle>` — hai nút cùng cặp mà
     * một có vòng một không, lệch thấy rõ.
     */
    plus: 'lucide:plus',
    share: 'screen-share',
    'share-nodes': 'screen-share',
    print: 'printer',
    'file-copy': 'file',
    'file-copy-alt': 'file',
    'floppy-disk-alt': 'bookmark',
    'search-minimalistic': 'minimalistic-magnifer',
    'box-shadow': 'layers',
    'grid-ruler': 'widget',
    sparkles: 'star-shine',
    'avatar-user': 'user-circle',
    pattern: 'three-squares',
    illustration: 'photo',
    'logo-wave': 'onluyen-logo',
    list: 'reorder',
    palette: 'palette',
    sun: 'sun',
    moon: 'moon',
    code: 'code-file',
    bars: 'menu',
    hamburger: 'menu',
    'hamburger-menu': 'menu',
    'inbox-full': 'inbox',
    'academic-cap': 'square-academic-cap',
    'adjustments-horizontal': 'sort-horizontal',
    'adjustments-vertical': 'sort-vertical',
    'alert-circle': 'danger-circle',
    'alert-triangle': 'danger-triangle',
    'align-center': 'mynaui:text-align-center',
    'align-justify': 'lucide:text-align-justify',
    'angle-down': 'chevron-down',
    'angle-left': 'chevron-left',
    'angle-right': 'chevron-right',
    'arrow-right-to-bracket': 'lucide:arrow-right-to-line',
    'arrows-repeat': 'mynaui:repeat',
    'backward-step': 'lucide:step-back',
    caption: 'lucide:closed-caption',
    'cash-register': 'solar:cash-out-outline',
    'chevron-sort': 'sort',
    'code-branch': 'lucide:git-branch',
    'desktop-computer': 'lucide:computer',
    'dots-horizontal': 'menu-dots',
    envelope: 'letter',
    expand: 'lucide:expand',
    'file-circle-plus': 'mynaui:file-plus',
    'file-lines': 'file-text',
    'forward-step': 'lucide:step-forward',
    'insert-table-alt': 'mynaui:table',
    'letter-italic': 'lucide:italic',
    'letter-underline': 'lucide:underline',
    'life-saver': 'lucide:life-buoy',
    'list-music': 'lucide:list-music',
    'mail-box': 'lucide:mailbox',
    'message-square': 'lucide:message-square',
    messages: 'mynaui:chat-messages',
    'ordered-list': 'lucide:list-ordered',
    'phone-hangup': 'lucide:phone-off',
    photograph: 'photo',
    'share-2': 'lucide:share-2',
    'text-size': 'lucide:type',
    'text-slash': 'lucide:remove-formatting',
    'user-headset': 'lucide:headset',
    'video-camera': 'lucide:video',
    'volume-up': 'lucide:volume-2',
  };

  private normalizeKey(name: string, variant?: string): string {
    const v = variant || 'linear';
    const normName = name.trim().toLowerCase();
    const resolvedName = this.aliasMap[normName] || normName;
    return `${v}:${resolvedName}`;
  }

  private cleanSvg(svgText: string): string {
    let cleaned = svgText.trim();

    // 1. Chuẩn hóa thẻ <svg>: bỏ width/height cố định để scale vector mượt mà theo CSS
    cleaned = cleaned.replace(/<svg\s+([^>]*?)>/i, (match, attrs) => {
      // Giữ viewBox, bỏ width và height tĩnh nếu có
      let newAttrs = attrs
        .replace(/\bwidth="[^"]*"/gi, '')
        .replace(/\bheight="[^"]*"/gi, '')
        .trim();

      if (!newAttrs.includes('class=')) {
        newAttrs += ' class="w-full h-full block"';
      }
      if (!newAttrs.includes('shape-rendering=')) {
        newAttrs += ' shape-rendering="geometricPrecision"';
      }
      return `<svg ${newAttrs}>`;
    });

    // 2. Chuyển đổi stroke và fill cứng sang currentColor
    // Detect multicolor: gradient, url patterns, hoặc nhiều màu fill/stroke khác nhau
    const fillColors = cleaned.match(/fill="#[0-9a-fA-F]{3,8}"/gi) || [];
    const strokeColors = cleaned.match(/stroke="#[0-9a-fA-F]{3,8}"/gi) || [];
    const uniqueFills = new Set(fillColors.map((f) => f.toLowerCase()));
    const uniqueStrokes = new Set(strokeColors.map((s) => s.toLowerCase()));

    const isSpecialMulticolor =
      cleaned.includes('url(#') ||
      cleaned.includes('linearGradient') ||
      cleaned.includes('radialGradient') ||
      uniqueFills.size > 1 || // Nhiều màu fill khác nhau
      uniqueStrokes.size > 1; // Nhiều màu stroke khác nhau

    if (!isSpecialMulticolor) {
      // Convert all stroke="#..." to stroke="currentColor"
      cleaned = cleaned.replace(/stroke="#[0-9a-fA-F]{3,8}"/gi, 'stroke="currentColor"');
      // Convert all fill="#..." to fill="currentColor" (for monochrome icons)
      cleaned = cleaned.replace(/fill="#[0-9a-fA-F]{3,8}"/gi, 'fill="currentColor"');
    }

    return cleaned;
  }
}
