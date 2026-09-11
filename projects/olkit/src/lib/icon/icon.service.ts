import { Injectable, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Observable, from, of } from 'rxjs';
import { catchError, map, shareReplay, tap } from 'rxjs/operators';
// Lazy-loaded registries by collection for better tree-shaking
type IconRegistry = Record<string, () => string>;
// import { OL_ICONS } from './icons.data'; // REMOVED - using tree-shakeable lazy-loaded registries

interface IconifyIconData {
  body: string;
  width?: number;
  height?: number;
}

interface IconifyAliasData {
  parent: string;
  width?: number;
  height?: number;
}

interface IconifyCollectionData {
  prefix: string;
  width?: number;
  height?: number;
  icons: Record<string, IconifyIconData>;
  aliases?: Record<string, IconifyAliasData>;
}

interface IconifyIconData {
  body: string;
  width?: number;
  height?: number;
}

interface IconifyAliasData {
  parent: string;
  width?: number;
  height?: number;
}

interface IconifyCollectionData {
  prefix: string;
  width?: number;
  height?: number;
  icons: Record<string, IconifyIconData>;
  aliases?: Record<string, IconifyAliasData>;
}

@Injectable({
  providedIn: 'root',
})
export class OlIconService {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly cache = new Map<string, SafeHtml>();
  private readonly inFlight = new Map<string, Observable<SafeHtml | null>>();
  private manifest: Record<string, IconManifestEntry> | null = null;
  private manifestLoading$: Observable<Record<string, IconManifestEntry> | null> | null = null;
  private readonly iconifyCollections = new Map<string, IconifyCollectionData>();
  private readonly iconifyCollectionLoading = new Map<
    string,
    Promise<IconifyCollectionData | null>
  >();

  // Lazy-loaded registries cache
  private readonly loadedRegistries = new Map<string, IconRegistry>();
  private readonly registryLoadingPromises = new Map<string, Promise<IconRegistry>>();

  private basePath = 'assets/icons';
  private iconifyBasePath = 'assets/iconify';

  constructor() {}

  setBasePath(path: string) {
    this.basePath = path.replace(/\/$/, '');
  }

  /**
   * Nạp danh mục chỉ mục manifest.json nếu có
   */
  private loadManifest(): Observable<Record<string, IconManifestEntry> | null> {
    if (this.manifest) {
      return of(this.manifest);
    }
    if (this.manifestLoading$) {
      return this.manifestLoading$;
    }

    this.manifestLoading$ = from(
      fetch(`${this.basePath}/manifest.json`)
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
    ).pipe(
      tap((data) => {
        if (data) {
          this.manifest = data;
        }
      }),
      shareReplay(1),
    );

    return this.manifestLoading$;
  }

  /**
   * Lấy SVG SafeHtml tức thì đồng bộ 0ms từ Lazy-Loaded Registries
   * Registries được lazy load theo collection để hỗ trợ tree-shaking tốt hơn.
   * 
   * Supports: 'icon-name', 'solar:icon-name', 'mynaui:icon-name'
   */
  getIconSync(name: string, variant: string = 'linear'): SafeHtml | null {
    const key = this.normalizeKey(name, variant);
    
    // Check cache first
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    const normName = name.trim().toLowerCase();
    const resolvedName = this.aliasMap[normName] || normName;

    // Try loaded registries (sync only - no async loading in getIconSync)
    for (const registry of this.loadedRegistries.values()) {
      const lazyGetter = registry[name] || registry[normName] || registry[resolvedName];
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
    // Try sync first
    const sync = this.getIconSync(name, variant);
    if (sync) return of(sync);

    // Determine collection from icon name
    const collection = this.getCollectionFromName(name);
    
    if (collection) {
      // Explicit collection specified
      return from(this.loadRegistry(collection)).pipe(
        map(() => this.getIconSync(name, variant)),
        catchError(() => of(null))
      );
    }
    
    // No explicit collection - search all collections
    return from(this.getIconFromAllCollections(name, variant)).pipe(
      catchError(() => of(null))
    );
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
    const collections: Array<'olkit' | 'solar' | 'mynaui'> = ['olkit', 'solar', 'mynaui'];
    
    for (const collection of collections) {
      await this.loadRegistry(collection);
      const result = this.getIconSync(name, variant);
      if (result) return result;
    }
    
    return null;
  }

  private async loadRegistry(collection: 'olkit' | 'solar' | 'mynaui'): Promise<IconRegistry> {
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

  private async fetchIconSvg(name: string, variant: string = 'linear'): Promise<string | null> {
    // Tìm danh sách URL ứng viên cần thử
    const candidateUrls = this.getCandidateUrls(name, variant);

    for (const url of candidateUrls) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          return await res.text();
        }
      } catch {}
    }

    return null;
  }

  private parseIconifyId(value: string): { prefix: 'solar' | 'mynaui' | 'olkit'; name: string } | null {
    const match = value.trim().toLowerCase().match(/^(solar|mynaui|olkit):([a-z0-9][a-z0-9-]*)$/);
    if (!match) return null;
    return { prefix: match[1] as 'solar' | 'mynaui' | 'olkit', name: match[2] };
  }

  private loadIconifyCollection(prefix: string): Promise<IconifyCollectionData | null> {
    if (this.iconifyCollections.has(prefix)) {
      return Promise.resolve(this.iconifyCollections.get(prefix)!);
    }

    const pending = this.iconifyCollectionLoading.get(prefix);
    if (pending) return pending;

    const request = fetch(`assets/iconify/${prefix}/icons.json`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: IconifyCollectionData | null) => {
        if (data?.icons) this.iconifyCollections.set(prefix, data);
        return data;
      })
      .catch(() => null)
      .finally(() => this.iconifyCollectionLoading.delete(prefix));

    this.iconifyCollectionLoading.set(prefix, request);
    return request;
  }

  private resolveIconifySvg(prefix: string, name: string): string | null {
    const collection = this.iconifyCollections.get(prefix);
    if (!collection) return null;

    let icon = collection.icons[name];
    let width = icon?.width;
    let height = icon?.height;

    if (!icon) {
      const alias = collection.aliases?.[name];
      if (!alias) return null;
      icon = collection.icons[alias.parent];
      width = alias.width ?? icon?.width;
      height = alias.height ?? icon?.height;
    }

    if (!icon) return null;
    const viewBoxWidth = width ?? collection.width ?? 24;
    const viewBoxHeight = height ?? collection.height ?? 24;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBoxWidth} ${viewBoxHeight}">${icon.body}</svg>`;
  }

  /**
   * Alias map: ánh xạ tên icon thay thế sang tên chuẩn trong ICONS_REGISTRY.
   * Hỗ trợ tree-shaking - chỉ bundle icons thực sử dụng.
   */
  private readonly aliasMap: Record<string, string> = {
    share: 'share-2',
    'share-nodes': 'share-2',
    print: 'printer',
    'file-copy': 'copy',
    'file-copy-alt': 'copy',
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
    inbox: 'inbox-full',
  };

  private getCandidateUrls(name: string, variant: string = 'linear'): string[] {
    const urls: string[] = [];
    const normVariant = (variant || 'linear').trim().toLowerCase();
    const normName = name.trim().toLowerCase();
    const resolvedName = this.aliasMap[normName] || normName;

    // 1. Kiểm tra trong `manifest.json` (Figma generated) - Optional HTTP fallback
    if (this.manifest) {
      for (const candidateKey of [
        `${normVariant}:${resolvedName}`,
        resolvedName,
        `${normVariant}:${normName}`,
        normName,
      ]) {
        const entry = this.manifest[candidateKey];
        if (entry?.path) {
          urls.push(`${this.basePath}/${entry.path}`);
        }
      }
    }

    // File-types are now in registry (OLKIT_PDF, OLKIT_DOCX, etc.)
    // No HTTP fallback needed

    // 4. Brand icons
    if (
      normName === 'onluyen-ai' ||
      normName === 'onluyen-logo' ||
      resolvedName === 'onluyen-ai' ||
      resolvedName === 'onluyen-logo'
    ) {
      urls.push(`${this.basePath}/${resolvedName}.svg`);
    }

    return Array.from(new Set(urls));
  }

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
    const uniqueFills = new Set(fillColors.map(f => f.toLowerCase()));
    const uniqueStrokes = new Set(strokeColors.map(s => s.toLowerCase()));
    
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

  /**
   * Parse Iconify icon ID format (prefix:name)
   */
  private parseIconifyId(name: string): { prefix: string; name: string } | null {
    const parts = name.split(':');
    if (parts.length === 2) {
      return { prefix: parts[0], name: parts[1] };
    }
    return null;
  }

  /**
   * Load Iconify collection JSON từ assets
   */
  private async loadIconifyCollection(prefix: string): Promise<IconifyCollectionData | null> {
    if (this.iconifyCollections.has(prefix)) {
      return this.iconifyCollections.get(prefix)!;
    }

    if (this.iconifyCollectionLoading.has(prefix)) {
      return this.iconifyCollectionLoading.get(prefix)!;
    }

    const promise = fetch(`${this.iconifyBasePath}/${prefix}/icons.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: IconifyCollectionData | null) => {
        if (data) {
          this.iconifyCollections.set(prefix, data);
        }
        return data;
      })
      .catch(() => null);

    this.iconifyCollectionLoading.set(prefix, promise);
    return promise;
  }

  /**
   * Resolve SVG từ Iconify collection đã load
   */
  private resolveIconifySvg(prefix: string, iconName: string): string | null {
    const collection = this.iconifyCollections.get(prefix);
    if (!collection) return null;

    let iconData = collection.icons[iconName];
    if (!iconData && collection.aliases?.[iconName]) {
      const alias = collection.aliases[iconName];
      iconData = collection.icons[alias.parent];
    }

    if (!iconData) return null;

    const width = iconData.width || collection.width || 24;
    const height = iconData.height || collection.height || 24;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${iconData.body}</svg>`;
  }
}
