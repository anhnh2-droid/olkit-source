import { InjectionToken, Injectable, Provider, inject } from '@angular/core';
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
 * Bảng icon của cấp cha, theo từng bảng con. `inject(OL_ICONS)` chỉ trả về cấp GẦN NHẤT, nên icon
 * chiếu vào một component có `provideOlIcons` riêng (vd nút mở của `ol-dropdown`) không thấy bảng
 * của nơi viết ra nó.
 */
const PARENT_ICONS = new WeakMap<Record<string, string>, ReadonlyArray<Record<string, string>>>();

/**
 * Đăng ký icon import RIÊNG TỪNG CÁI — cách dùng tree-shake được.
 *
 * **Cách 1: Shorthand (Khuyên dùng) — tên biến trùng tên icon**
 * \`\`\`ts
 * import { provideOlIcons } from '@edmicro/olkit-icons';
 * import { solar_home_2_linear } from '@edmicro/olkit-icons/solar';
 *
 * @Component({
 *   providers: [provideOlIcons({ solar_home_2_linear })],
 *   template: `<ol-icon name="solar_home_2_linear" />`
 * })
 * \`\`\`
 *
 * **Cách 2: Key-value (Tương thích ngược)**
 * \`\`\`ts
 * import { SOLAR_HOME_2_LINEAR } from '@edmicro/olkit-icons/collections/solar/home_2_linear';
 * provideOlIcons({ 'solar:home-2-linear': SOLAR_HOME_2_LINEAR })
 * \`\`\`
 *
 * Bundler chỉ giữ đúng các hằng được import (~2-5 KB/icon).
 */
export function provideOlIcons(icons: Record<string, string> | (string | string[])[]): Provider[] {
  if (Array.isArray(icons)) {
    // Khi dùng build-time plugin (esbuild), mảng này sẽ được tự động suy luận ngược
    // và compile thành direct imports { 'solar:home-2-linear': SOLAR_HOME_2_LINEAR }.
    // Nếu chạy môi trường không có plugin, IconService sẽ fallback load on-demand lúc render.
    return [];
  }
  return [
    {
      provide: OL_ICONS,
      multi: true,
      useFactory: () => {
        const parents = inject(OL_ICONS, { skipSelf: true, optional: true });
        if (parents) PARENT_ICONS.set(icons, parents);
        return icons;
      },
    },
  ];
}

/**
 * Đăng ký icon theo TÊN - chỉ cần string, không cần import constants hay nhớ 13k tên.
 *
 * ```ts
 * import { provideOlIconsByName } from '@edmicro/olkit-icons';
 *
 * bootstrapApplication(App, {
 *   providers: [
 *     provideOlIconsByName(['solar:home-2-linear', 'lucide:cog', 'user-circle'])
 *   ],
 * });
 * ```
 *
 * Plugin build sẽ tự động suy luận ngược từ chuỗi tên thành file và constant tương ứng để tree-shaking.
 */
export function provideOlIconsByName(iconNames: (string | string[])[]): Provider[] {
  return [];
}

/** Fallback provider for zero-configuration apps */
export const appIconsProvider: Provider[] = [];

/**
 * Service quản lý icons cho Ôn Luyện Design System.
 *
 * Icons được đăng ký qua `provideOlIcons()` hoặc `provideOlIconsByName()` (với esbuild plugin).
 */
@Injectable({ providedIn: 'root' })
export class OlIconService {
  private readonly sanitizer: DomSanitizer;
  private readonly cache = new Map<string, SafeHtml>();

  /** Icon đăng ký qua `provideOlIcons` / `register` — tên đã chuẩn hoá → SVG. */
  private readonly registered = new Map<string, string>();

  /** Tương thích ngược cho các test kiểm tra trạng thái registry */
  readonly loadedRegistries = new Map<string, unknown>();

  constructor() {
    // ✅ Di chuyển tất cả inject() vào constructor để tránh lỗi NG0203 trong production build
    this.sanitizer = inject(DomSanitizer);
    // Register CORE_ICONS (64 icons luôn có sẵn)
    this.register(CORE_ICONS);
    // Register icons từ providers (feature-specific)
    for (const group of inject(OL_ICONS, { optional: true }) ?? []) this.register(group);
  }

  /** Bảng cấp cha đã nạp. */
  private readonly loadedParents = new WeakSet<Record<string, string>>();

  /** Nạp các bảng cấp cha của `icons`, xa trước gần sau để tên trùng thì cấp gần hơn thắng. */
  registerParents(icons: Record<string, string>): void {
    for (const parent of PARENT_ICONS.get(icons) ?? []) {
      if (this.loadedParents.has(parent)) continue;
      this.loadedParents.add(parent);
      this.registerParents(parent);
      this.register(parent);
    }
  }

  /**
   * Đăng ký icon lúc chạy — cùng tác dụng với `provideOlIcons`, cho nơi cần
   * thêm icon sau khi ứng dụng đã khởi động. Tên trùng thì bản sau thắng.
   *
   * Tự động chuẩn hóa về snake_case (chuẩn mới) đồng thời lưu các biến thể (kebab, colon, trần)
   * để tra cứu theo mọi định dạng đều tìm thấy.
   */
  register(icons: Record<string, string>): void {
    for (const [name, svg] of Object.entries(icons)) {
      if (!name || typeof svg !== 'string') continue;
      const raw = name.trim();
      const rawLower = raw.toLowerCase();
      const snake = rawLower.replace(/[:\-]/g, '_');

      // 1. Lưu key gốc và snake_case chuẩn
      this.registered.set(rawLower, svg);
      this.registered.set(snake, svg);

      // 2. Tự động suy luận tên ngược từ hằng số (SOLAR_HOME_2_LINEAR -> solar_home_2_linear & solar:home-2-linear)
      const inferred = this.constantToIconName(raw);
      if (inferred) {
        this.registered.set(inferred, svg);
        const inferredSnake = inferred.replace(/[:\-]/g, '_');
        this.registered.set(inferredSnake, svg);
        const inferredColon = this.toColonKebab(raw);
        if (inferredColon) this.registered.set(inferredColon, svg);
      }

      // 3. Tự động lưu bản colon:kebab nếu tên là snake_case có prefix collection
      const colonKebab = this.toColonKebab(rawLower);
      if (colonKebab) {
        this.registered.set(colonKebab, svg);
      }

      // 4. Cho phép tra cứu không cần prefix 'olkit_', 'lucide_', 'solar_', 'mynaui_' hoặc colon ':'
      const colPrefixes = ['olkit_', 'lucide_', 'solar_', 'mynaui_'];
      for (const pfx of colPrefixes) {
        if (snake.startsWith(pfx)) {
          const bareSnake = snake.slice(pfx.length);
          const bareKebab = bareSnake.replace(/_/g, '-');
          if (!this.registered.has(bareSnake)) this.registered.set(bareSnake, svg);
          if (!this.registered.has(bareKebab)) this.registered.set(bareKebab, svg);

          // Nếu có suffix variant như _linear, _bold, _broken, _outline, _bold_duotone, _line_duotone
          const baseSnake = bareSnake.replace(
            /_(linear|bold|broken|outline|bold_duotone|line_duotone)$/,
            '',
          );
          if (baseSnake !== bareSnake) {
            const baseKebab = baseSnake.replace(/_/g, '-');
            if (!this.registered.has(baseSnake)) this.registered.set(baseSnake, svg);
            if (!this.registered.has(baseKebab)) this.registered.set(baseKebab, svg);
          }
          break;
        }
      }
      if (rawLower.includes(':')) {
        const parts = rawLower.split(':');
        const bareKebab = parts[parts.length - 1];
        const bareSnake = bareKebab.replace(/-/g, '_');
        if (!this.registered.has(bareSnake)) this.registered.set(bareSnake, svg);
        if (!this.registered.has(bareKebab)) this.registered.set(bareKebab, svg);

        const baseKebab = bareKebab.replace(
          /-(linear|bold|broken|outline|bold-duotone|line-duotone)$/,
          '',
        );
        if (baseKebab !== bareKebab) {
          const baseSnake = baseKebab.replace(/-/g, '_');
          if (!this.registered.has(baseSnake)) this.registered.set(baseSnake, svg);
          if (!this.registered.has(baseKebab)) this.registered.set(baseKebab, svg);
        }
      }
    }

    // Xoá toàn bộ cache để đảm bảo icon mới đăng ký được cập nhật
    this.cache.clear();
  }

  /**
   * Chuyển đổi tên collection icon sang định dạng colon:kebab
   * solar_home_2_linear -> solar:home-2-linear
   * SOLAR_HOME_2_LINEAR -> solar:home-2-linear
   */
  private toColonKebab(name: string): string | null {
    const match = name.match(/^(SOLAR|LUCIDE|MYNAUI|OLKIT)[:_](.+)$/i);
    if (!match) return null;
    const collection = match[1].toLowerCase();
    const iconKebab = match[2].toLowerCase().replace(/_/g, '-');
    return `${collection}:${iconKebab}`;
  }

  /**
   * Suy luận ngược từ tên hằng số hoặc snake_case sang tên icon chuẩn:
   * SOLAR_HOME_2_LINEAR -> solar_home_2_linear
   * solar_home_2_linear -> solar_home_2_linear
   * OLKIT_USER_CIRCLE   -> olkit_user_circle
   */
  constantToIconName(constantName: string): string | null {
    const match = constantName.match(/^(SOLAR|LUCIDE|MYNAUI|OLKIT)_(.+)$/i);
    if (!match) return null;
    const collection = match[1].toLowerCase();
    const iconSnake = match[2].toLowerCase();
    return `${collection}_${iconSnake}`;
  }

  /**
   * Lấy SVG SafeHtml sync (chỉ trả icon đã load trong cache, registered, hoặc core icons).
   */
  getIconSync(name: string, variant: string = 'linear'): SafeHtml | null {
    if (typeof name !== 'string' || !name.trim()) return null;

    let raw = name.trim().toLowerCase();
    // Khử trường hợp lặp prefix vô ý: solar:solar:home -> solar:home
    raw = raw.replace(/^([a-z0-9_-]+):(?:\1:)+/i, '$1:');
    const snake = raw.replace(/[:\-]/g, '_');
    const key = this.normalizeKey(raw, variant);

    // 1. Kiểm tra cache trước
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    // 2. Tạo danh sách các ứng viên tra cứu theo thứ tự ưu tiên
    const candidates: string[] = [raw, snake];

    // Tra alias nếu có
    const aliasRaw = this.aliasMap[raw];
    const aliasSnake = this.aliasMap[snake];
    const resolvedAlias = aliasRaw || aliasSnake;
    if (resolvedAlias) {
      const aRaw = resolvedAlias.toLowerCase();
      const aSnake = aRaw.replace(/[:\-]/g, '_');
      candidates.push(aRaw, aSnake);
    }

    // Nếu không có collection prefix, bổ sung biến thể olkit_ và olkit:
    const hasColPrefix =
      snake.startsWith('olkit_') ||
      snake.startsWith('solar_') ||
      snake.startsWith('lucide_') ||
      snake.startsWith('mynaui_') ||
      raw.includes(':');

    if (!hasColPrefix) {
      candidates.push(`olkit_${snake}`);
      candidates.push(`olkit:${raw}`);
      candidates.push(`lucide_${snake}`);
      candidates.push(`lucide:${raw}`);
      candidates.push(`solar_${snake}`);
      candidates.push(`solar:${raw}`);
      candidates.push(`solar_${snake}_linear`);
      candidates.push(`mynaui_${snake}`);
      candidates.push(`mynaui:${raw}`);
    } else if (snake.startsWith('olkit_')) {
      const bareSnake = snake.slice(6);
      candidates.push(bareSnake, bareSnake.replace(/_/g, '-'));
    } else if (raw.startsWith('olkit:')) {
      const bareKebab = raw.slice(6);
      candidates.push(bareKebab, bareKebab.replace(/-/g, '_'));
    }

    // 3. Tra cứu trong registered trước
    let svg: string | undefined;
    for (const cand of candidates) {
      if (this.registered.has(cand)) {
        svg = this.registered.get(cand);
        break;
      }
    }

    // 4. Nếu chưa có, tra cứu trong CORE_ICONS
    if (!svg) {
      for (const cand of candidates) {
        if (cand in CORE_ICONS) {
          svg = CORE_ICONS[cand as keyof typeof CORE_ICONS];
          break;
        }
      }
    }

    // 5. Nếu tìm thấy, clean SVG và lưu cache
    if (svg) {
      const cleaned = this.cleanSvg(svg);
      const safe = this.sanitizer.bypassSecurityTrustHtml(cleaned);
      this.cache.set(key, safe);
      return safe;
    }

    return null;
  }

  /**
   * Lấy SVG SafeHtml cho icon theo tên và biến thể.
   * Nếu chưa có trong cache/registered/core: tự động lazy-load registry tương ứng (fallback cho localhost dev & docs).
   */
  getIcon(name: string, variant: string = 'linear'): Observable<SafeHtml | null> {
    if (typeof name !== 'string' || !name.trim()) return of(null);

    const cleanName = name.trim().replace(/^([a-z0-9_-]+):(?:\1:)+/i, '$1:');
    // 1. Thử tra sync trước
    const sync = this.getIconSync(cleanName, variant);
    if (sync) return of(sync);

    // 2. Thử lazy-load registry tương ứng trên localhost / docs app
    return from(this.resolveIconAsync(cleanName, variant)).pipe(
      tap((result) => {
        if (!result) {
          console.warn(
            `[OlIconService] Icon not found: ${cleanName}. Did you forget to import and provideOlIcons()?`,
          );
        }
      }),
      shareReplay(1),
    );
  }

  private readonly loadingRegistries = new Map<string, Promise<boolean>>();

  private async resolveIconAsync(name: string, variant: string): Promise<SafeHtml | null> {
    const cleanName = name.trim().replace(/^([a-z0-9_-]+):(?:\1:)+/i, '$1:');
    const collections = this.guessCollections(cleanName);
    for (const col of collections) {
      await this.loadCollectionRegistry(col);
      const found = this.getIconSync(cleanName, variant);
      if (found) return found;
    }
    return null;
  }

  private guessCollections(name: string): string[] {
    let current = name
      .trim()
      .toLowerCase()
      .replace(/^([a-z0-9_-]+):(?:\1:)+/i, '$1:');
    const visited = new Set<string>();

    while (current && !visited.has(current)) {
      visited.add(current);
      const snake = current.replace(/[:\-]/g, '_');

      if (snake.startsWith('solar_') || current.startsWith('solar:')) return ['solar'];
      if (snake.startsWith('lucide_') || current.startsWith('lucide:')) return ['lucide'];
      if (snake.startsWith('mynaui_') || current.startsWith('mynaui:')) return ['mynaui'];
      if (snake.startsWith('olkit_') || current.startsWith('olkit:')) return ['olkit'];

      const aliased = this.aliasMap[current] || this.aliasMap[snake];
      if (!aliased || aliased === current || aliased === snake) {
        break;
      }
      current = aliased.trim().toLowerCase();
    }

    return ['olkit', 'solar', 'lucide', 'mynaui'];
  }

  private static registryLoader:
    ((collection: string) => Promise<Record<string, string> | null>) | null = null;

  /**
   * Cấu hình loader nạp registry cho các collection ngoại vi (dành cho Docs catalog hoặc module mở rộng).
   */
  static setRegistryLoader(
    loader: ((collection: string) => Promise<Record<string, string> | null>) | null,
  ): void {
    OlIconService.registryLoader = loader;
  }

  async loadCollectionRegistry(collection: string): Promise<boolean> {
    if (this.loadedRegistries.has(collection)) return true;
    if (this.loadingRegistries.has(collection)) {
      return this.loadingRegistries.get(collection)!;
    }

    const loadPromise = (async () => {
      try {
        if (OlIconService.registryLoader) {
          const reg = await OlIconService.registryLoader(collection);
          if (reg) {
            this.loadedRegistries.set(collection, true);
            this.register(reg);
            return true;
          }
        }
      } catch (e) {
        console.warn(`[OlIconService] Failed to load registry for ${collection}:`, e);
      } finally {
        this.loadingRegistries.delete(collection);
      }
      return false;
    })();

    this.loadingRegistries.set(collection, loadPromise);
    return loadPromise;
  }

  /**
   * Nạp registry collection.
   */
  loadRegistry(collection: string): Observable<boolean> {
    return from(this.loadCollectionRegistry(collection));
  }

  /**
   * Nạp trước registry collection.
   */
  async preloadRegistry(collection?: string): Promise<void> {
    if (collection) {
      await this.loadCollectionRegistry(collection);
    } else {
      await Promise.all(
        ['olkit', 'solar', 'lucide', 'mynaui'].map((c) => this.loadCollectionRegistry(c)),
      );
    }
  }

  /** Bảng bí danh — xem `icon-aliases.ts` (dùng chung với script sinh bộ lõi). */
  private readonly aliasMap = ICON_ALIASES;

  private normalizeKey(name: string, variant?: string): string {
    const v = variant || 'linear';
    const snake = name.trim().toLowerCase().replace(/[:\-]/g, '_');
    return `${v}:${snake}`;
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
