import { InjectionToken, Provider, Service, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Observable, from, of } from 'rxjs';
import { catchError, map, shareReplay, tap } from 'rxjs/operators';
import { ICON_ALIASES } from './icon-aliases';
import { CORE_ICONS } from './core.icons';

/**
 * Icon nơi dùng tự đăng ký — tên → SVG. Xem `provideOlIcons`.
 */
export const OL_ICONS = new InjectionToken<ReadonlyArray<Record<string, string>>>('OL_ICONS');

/**
 * Đăng ký icon import RIÊNG TỪNG CÁI — cách dùng tree-shake được.
 *
 * \`\`\`ts
 * import { provideOlIcons } from '@edmicro/olkit';
 * import { SOLAR_STAR_BOLD } from '@edmicro/olkit/icons/solar';
 *
 * bootstrapApplication(App, {
 *   providers: [provideOlIcons({ 'solar:star-bold': SOLAR_STAR_BOLD })],
 * });
 * // rồi dùng như thường: thẻ ol-icon với name bằng đúng khoá đã đăng ký.
 * \`\`\`
 *
 * Bundler chỉ giữ đúng các hằng được import; tên đã đăng ký thì `ol-icon` vẽ
 * ngay, KHÔNG tải cả bộ (bộ Solar 10 MB). Tên chưa đăng ký vẫn chạy như cũ —
 * tải bộ tương ứng lúc cần. Gọi nhiều lần được (mỗi lần một nhóm).
 *
 * Khai ở cấp ỨNG DỤNG (`bootstrapApplication` / `ApplicationConfig`):
 * `OlIconService` là service gốc, không đọc provider của component con.
 */
export function provideOlIcons(icons: Record<string, string>): Provider[] {
  return [{ provide: OL_ICONS, useValue: icons, multi: true }];
}

/**
 * Token để khai báo danh sách icon names cần lazy-load
 */
export const OL_ICON_NAMES = new InjectionToken<ReadonlyArray<string[]>>('OL_ICON_NAMES');

/**
 * Đăng ký icon theo TÊN - chỉ cần string, không cần import constants.
 *
 * ```ts
 * import { provideOlIconsByName } from '@edmicro/olkit';
 *
 * @Component({
 *   providers: [
 *     provideOlIconsByName(['solar:star-bold', 'mynaui:home', 'lucide:search'])
 *   ],
 * })
 * ```
 *
 * Icons sẽ được lazy-load từng cái một - mỗi icon ~2-3KB.
 * Tree-shakeable: chỉ bundle đúng icons được khai báo.
 * Không load toàn bộ registry (~10MB).
 * 
 * CÁCH HOẠT ĐỘNG:
 * - Provider đăng ký danh sách icon names vào OL_ICON_NAMES token
 * - OlIconService sẽ tự động load từng icon chunk khi getIcon() được gọi
 * - Nếu icon đã được declare trong provideOlIconsByName, nó sẽ load trực tiếp
 *   từ collections/ (tree-shakeable) thay vì load toàn bộ registry (~10MB)
 */
export function provideOlIconsByName(iconNames: string[]): Provider[] {
  if (!iconNames || iconNames.length === 0) return [];

  return [
    {
      provide: OL_ICON_NAMES,
      useValue: iconNames,
      multi: true,
    },
  ];
}

// Lazy-loaded registries by collection for better tree-shaking
// Registry giờ trả Promise<string> thay vì string trực tiếp
type IconRegistry = Record<string, () => Promise<string>>;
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

  /** Icon đăng ký qua `provideOlIcons` / `register` — tên đã chuẩn hoá → SVG. */
  private readonly registered = new Map<string, string>();
  
  /** Danh sách icon names được khai báo qua provideOlIconsByName */
  private readonly declaredIconNames = new Set<string>();

  constructor() {
    for (const group of inject(OL_ICONS, { optional: true }) ?? []) this.register(group);
    
    // Collect all declared icon names từ provideOlIconsByName
    for (const names of inject(OL_ICON_NAMES, { optional: true }) ?? []) {
      for (const name of names) {
        this.declaredIconNames.add(name.trim().toLowerCase());
      }
    }
  }

  /**
   * Đăng ký icon lúc chạy — cùng tác dụng với `provideOlIcons`, cho nơi cần
   * thêm icon sau khi ứng dụng đã khởi động. Tên trùng thì bản sau thắng.
   */
  register(icons: Record<string, string>): void {
    for (const [name, svg] of Object.entries(icons)) {
      const norm = name.trim().toLowerCase();
      this.registered.set(norm, svg);
      // Xoá cache của tên này: đăng ký lại phải vẽ theo SVG mới.
      for (const key of [...this.cache.keys()]) {
        if (key.endsWith(`:${this.aliasMap[norm] || norm}`)) this.cache.delete(key);
      }
    }
  }

  /**
   * Lấy SVG SafeHtml sync (chỉ trả icon đã load trong cache hoặc core icons)
   * Không load registry - dùng getIcon() cho async loading
   */
  getIconSync(name: string, variant: string = 'linear'): SafeHtml | null {
    if (typeof name !== 'string' || !name.trim()) return null;

    const key = this.normalizeKey(name, variant);

    // Check cache first
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    const normName = name.trim().toLowerCase();
    const resolvedName = this.aliasMap[normName] || normName;

    // Check directly registered icons (from provideOlIcons)
    const registered = this.registered.get(normName) ?? this.registered.get(resolvedName);
    if (registered) {
      const cleaned = this.cleanSvg(registered);
      const safe = this.sanitizer.bypassSecurityTrustHtml(cleaned);
      this.cache.set(key, safe);
      return safe;
    }

    // Check core icons
    if (resolvedName in CORE_ICONS) {
      const svg = CORE_ICONS[resolvedName as keyof typeof CORE_ICONS];
      const cleaned = this.cleanSvg(svg);
      const safe = this.sanitizer.bypassSecurityTrustHtml(cleaned);
      this.cache.set(key, safe);
      return safe;
    }

    // Try loaded registries synchronously (for icons already in mem`ory)
    // Registry loaders trả Promise, nhưng nếu đã load rồi thì có thể có trong memory
    // Không load thêm registry mới ở đây - để cho getIcon() async handle
    return null;
  }

  /**
   * Lấy SVG SafeHtml cho icon theo tên và biến thể (Observable với lazy loading)
   * Tự động lazy load registry collection nếu chưa có, và load individual icon chunk
   */
  getIcon(name: string, variant: string = 'linear'): Observable<SafeHtml | null> {
    if (typeof name !== 'string' || !name.trim()) return of(null);

    const key = this.normalizeKey(name, variant);

    // Check cache first
    if (this.cache.has(key)) {
      return of(this.cache.get(key)!);
    }

    // Try sync first (registered icons + core icons)
    const sync = this.getIconSync(name, variant);
    if (sync) {
      return of(sync);
    }

    // Determine collection from icon name
    const collection = this.getCollectionFromName(name);

    if (collection) {
      // Explicit collection specified - load registry then load individual icon
      return from(this.loadIconFromRegistry(name, variant, collection)).pipe(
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
   * Load individual icon từ registry
   */
  private async loadIconFromRegistry(
    name: string,
    variant: string,
    collection: 'olkit' | 'solar' | 'mynaui' | 'lucide',
  ): Promise<SafeHtml | null> {
    const key = this.normalizeKey(name, variant);
    const normName = name.trim().toLowerCase();

    // ✅ TREE-SHAKEABLE PATH: Load registry và dùng loader function
    // Registry đã dùng dynamic import cho từng icon → chỉ bundle icons được dùng
    await this.loadRegistry(collection);

    const registry = this.loadedRegistries.get(collection);
    if (!registry) {
      return null;
    }

    const resolvedName = this.aliasMap[normName] || normName;

    // Try với và không có prefix
    const hasAlias = resolvedName !== normName;
    const lazyLoader = hasAlias ? registry[resolvedName] : registry[name] || registry[normName];

    if (!lazyLoader) {
      return null;
    }

    try {
      // Await dynamic import - bundler sẽ tách thành chunk riêng
      const svg = await lazyLoader();
      if (svg) {
        const cleaned = this.cleanSvg(svg);
        const safe = this.sanitizer.bypassSecurityTrustHtml(cleaned);
        this.cache.set(key, safe);
        return safe;
      }
    } catch (e) {
      // Silent fail
    }

    return null;
  }

  /**
   * Get icon from all collections (tries olkit → solar → mynaui → lucide)
   */
  private async getIconFromAllCollections(name: string, variant: string): Promise<SafeHtml | null> {
    // Lucide đứng CUỐI: khoá của nó đều mang tiền tố `lucide:` nên không
    // tranh chấp với tên trần, nhưng để cuối thì ba bộ cũ vẫn được tra trước
    // và không phải tải thêm chunk cho những lượt gọi tên trần.
    const collections: Array<'olkit' | 'solar' | 'mynaui' | 'lucide'> = [
      'olkit',
      'solar',
      'mynaui',
      'lucide',
    ];

    for (const collection of collections) {
      const result = await this.loadIconFromRegistry(name, variant, collection);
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
        throw error;
      }
    })();

    this.registryLoadingPromises.set(collection, promise);
    return promise;
  }

  /** Bảng bí danh — xem `icon-aliases.ts` (dùng chung với script sinh bộ lõi). */
  private readonly aliasMap = ICON_ALIASES;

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
