import { Injectable, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Observable, from, of } from 'rxjs';
import { catchError, map, shareReplay, tap } from 'rxjs/operators';
import { OL_ICONS } from './icons.data';

export interface IconManifestEntry {
  nodeId?: string;
  name: string;
  label?: string;
  category: string;
  theme: string;
  path: string;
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
  private readonly iconifyCollectionLoading = new Map<string, Promise<IconifyCollectionData | null>>();

  private basePath = 'icons';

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
        .catch(() => null)
    ).pipe(
      tap((data) => {
        if (data) {
          this.manifest = data;
        }
      }),
      shareReplay(1)
    );

    return this.manifestLoading$;
  }

  /**
   * Lấy SVG SafeHtml tức thì đồng bộ 0ms từ In-Memory Pre-bundled Registry (OL_ICONS)
   * Tất cả icons được lưu trong OL_ICONS (icons.data.ts) - nguồn dữ liệu duy nhất, hỗ trợ tree-shaking.
   */
  getIconSync(name: string, variant: string = 'linear'): SafeHtml | null {
    const key = this.normalizeKey(name, variant);
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    const iconifyId = this.parseIconifyId(name);
    if (iconifyId) {
      const svg = this.resolveIconifySvg(iconifyId.prefix, iconifyId.name);
      if (!svg) return null;
      const safe = this.sanitizer.bypassSecurityTrustHtml(this.cleanSvg(svg));
      this.cache.set(key, safe);
      return safe;
    }

    const normVariant = (variant || 'linear').trim().toLowerCase();
    const normName = name.trim().toLowerCase();
    const resolvedName = this.aliasMap[normName] || normName;

    const def =
      OL_ICONS[resolvedName] ||
      OL_ICONS[`${resolvedName}-${normVariant}`] ||
      OL_ICONS[normName] ||
      OL_ICONS[`${normName}-${normVariant}`];

    if (def?.svg) {
      const cleaned = this.cleanSvg(def.svg);
      const safe = this.sanitizer.bypassSecurityTrustHtml(cleaned);
      this.cache.set(key, safe);
      return safe;
    }

    return null;
  }

  /**
   * Lấy SVG SafeHtml cho icon theo tên và biến thể (Observable fallback)
   */
  getIcon(name: string, variant: string = 'linear'): Observable<SafeHtml | null> {
    const sync = this.getIconSync(name, variant);
    if (sync) {
      return of(sync);
    }

    const key = this.normalizeKey(name, variant);
    const iconifyId = this.parseIconifyId(name);

    if (iconifyId) {
      if (this.inFlight.has(key)) return this.inFlight.get(key)!;

      const request$ = from(this.loadIconifyCollection(iconifyId.prefix)).pipe(
        map(() => {
          const svg = this.resolveIconifySvg(iconifyId.prefix, iconifyId.name);
          if (!svg) return null;
          const safe = this.sanitizer.bypassSecurityTrustHtml(this.cleanSvg(svg));
          this.cache.set(key, safe);
          return safe;
        }),
        catchError(() => of(null)),
        tap(() => this.inFlight.delete(key)),
        shareReplay(1)
      );

      this.inFlight.set(key, request$);
      return request$;
    }

    // Tránh fetch trùng lặp nếu đang in-flight
    if (this.inFlight.has(key)) {
      return this.inFlight.get(key)!;
    }

    // Xử lý nạp on-demand fallback nếu icon chưa được bundle
    const req$ = from(this.fetchIconSvg(name, variant)).pipe(
      map((svgText) => {
        if (!svgText) return null;
        const cleaned = this.cleanSvg(svgText);
        const safe = this.sanitizer.bypassSecurityTrustHtml(cleaned);
        this.cache.set(key, safe);
        return safe;
      }),
      catchError(() => of(null)),
      tap(() => this.inFlight.delete(key)),
      shareReplay(1)
    );

    this.inFlight.set(key, req$);
    return req$;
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
   * Alias map: ánh xạ tên icon thay thế sang tên chuẩn trong OL_ICONS.
   * Các icons trong builtinSvgMap cũ đã được hợp nhất trực tiếp vào OL_ICONS (icons.data.ts)
   * để chuẩn hoá về một nguồn dữ liệu duy nhất, hỗ trợ tree-shaking.
   */
  private readonly aliasMap: Record<string, string> = {
    'share': 'share-2',
    'share-nodes': 'share-2',
    'print': 'printer',
    'file-copy': 'copy',
    'file-copy-alt': 'copy',
    'floppy-disk-alt': 'bookmark',
    'search-minimalistic': 'minimalistic-magnifer',
    'box-shadow': 'layers',
    'grid-ruler': 'widget',
    'sparkles': 'star-shine',
    'avatar-user': 'user-circle',
    'pattern': 'three-squares',
    'illustration': 'photo',
    'logo-wave': 'onluyen-logo',
    'list': 'reorder',
    'palette': 'palette',
    'sun': 'sun',
    'moon': 'moon',
    'code': 'code-file',
    'bars': 'menu',
    'hamburger': 'menu',
    'inbox': 'inbox-full',
  };

  private getCandidateUrls(name: string, variant: string = 'linear'): string[] {
    const urls: string[] = [];
    const normVariant = (variant || 'linear').trim().toLowerCase();
    const normName = name.trim().toLowerCase();
    const resolvedName = this.aliasMap[normName] || normName;

    // 1. Kiểm tra trong static metadata `OL_ICONS`
    const def =
      OL_ICONS[resolvedName] ||
      OL_ICONS[`${resolvedName}-${normVariant}`] ||
      OL_ICONS[normName] ||
      OL_ICONS[`${normName}-${normVariant}`];
    if (def?.assetPath) {
      urls.push(`${this.basePath}/${def.assetPath}`);
    }

    // 2. Kiểm tra trong `manifest.json` (Figma generated)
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

    // 3. File types aliases
    if (normName.startsWith('file-') || resolvedName.startsWith('file-')) {
      const fileType = (normName.startsWith('file-') ? normName : resolvedName).replace('file-', '');
      urls.push(`${this.basePath}/file-types/${fileType}.svg`);
    }

    const standardFileTypes = ['docx', 'pdf', 'xlsx', 'pptx', 'audio', 'video', 'photo', 'zip', '3d'];
    if (standardFileTypes.includes(normName) || standardFileTypes.includes(resolvedName)) {
      const target = standardFileTypes.includes(normName) ? normName : resolvedName;
      urls.push(`${this.basePath}/file-types/${target}.svg`);
    }

    // 4. Brand icons
    if (normName === 'onluyen-ai' || normName === 'onluyen-logo' || resolvedName === 'onluyen-ai' || resolvedName === 'onluyen-logo') {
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

    // 2. Chuyển đổi stroke cứng sang currentColor (trừ trường hợp file đặc biệt đa màu)
    const isSpecialMulticolor =
      cleaned.includes('url(#') ||
      cleaned.includes('linearGradient') ||
      cleaned.includes('radialGradient') ||
      (cleaned.match(/fill="#[0-9a-fA-F]{3,8}"/gi) || []).length > 2;

    if (!isSpecialMulticolor) {
      cleaned = cleaned.replace(/stroke="#[0-9a-fA-F]{3,8}"/gi, 'stroke="currentColor"');
    }

    return cleaned;
  }
}
