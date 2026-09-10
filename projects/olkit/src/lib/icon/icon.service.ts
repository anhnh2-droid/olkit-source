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
   * Lấy SVG SafeHtml tức thì đồng bộ 0ms từ In-Memory Pre-bundled Registry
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

    // Check in builtinSvgMap
    if (this.builtinSvgMap[resolvedName] || this.builtinSvgMap[normName]) {
      const svg = this.builtinSvgMap[resolvedName] || this.builtinSvgMap[normName];
      const cleaned = this.cleanSvg(svg);
      const safe = this.sanitizer.bypassSecurityTrustHtml(cleaned);
      this.cache.set(key, safe);
      return safe;
    }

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

    // 2. Kiểm tra Pre-bundled in-memory SVGs (0ms, 0 Network Requests)
    const normVariant = (variant || 'linear').trim().toLowerCase();
    const normName = name.trim().toLowerCase();
    const resolvedName = this.aliasMap[normName] || normName;

    if (this.builtinSvgMap[resolvedName] || this.builtinSvgMap[normName]) {
      const svg = this.builtinSvgMap[resolvedName] || this.builtinSvgMap[normName];
      const cleaned = this.cleanSvg(svg);
      const safe = this.sanitizer.bypassSecurityTrustHtml(cleaned);
      this.cache.set(key, safe);
      return of(safe);
    }

    const def =
      OL_ICONS[resolvedName] ||
      OL_ICONS[`${resolvedName}-${normVariant}`] ||
      OL_ICONS[normName] ||
      OL_ICONS[`${normName}-${normVariant}`];

    if (def?.svg) {
      const cleaned = this.cleanSvg(def.svg);
      const safe = this.sanitizer.bypassSecurityTrustHtml(cleaned);
      this.cache.set(key, safe);
      return of(safe);
    }

    // 3. Tránh fetch trùng lặp nếu đang in-flight
    if (this.inFlight.has(key)) {
      return this.inFlight.get(key)!;
    }

    // 4. Xử lý nạp on-demand fallback nếu icon chưa được bundle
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

  private readonly builtinSvgMap: Record<string, string> = {
    'align-left': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6H20M4 12H14M4 18H18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'align-center': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6H20M7 12H17M5 18H19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'align-justify': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6H20M4 12H20M4 18H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'align-right': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6H20M10 12H20M6 18H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'dots-horizontal': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="6" cy="12" r="1.75" fill="currentColor"/><circle cx="12" cy="12" r="1.75" fill="currentColor"/><circle cx="18" cy="12" r="1.75" fill="currentColor"/></svg>',
    'dots-vertical': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="6" r="1.75" fill="currentColor"/><circle cx="12" cy="12" r="1.75" fill="currentColor"/><circle cx="12" cy="18" r="1.75" fill="currentColor"/></svg>',
    'angle-left': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 19L8 12L15 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'angle-right': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 5L16 12L9 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'angle-down': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 9L12 16L5 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'angle-up': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 15L12 8L19 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'plus': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 5V19M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'minus': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'download': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 4V15M12 15L8 11M12 15L16 11M4 20H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'envelope': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M3 7L12 13L21 7" stroke="currentColor" stroke-width="1.75"/></svg>',
    'file-lines': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 2V8H20M8 13H16M8 17H13" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'bookmark': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 4C5 2.89543 5.89543 2 7 2H17C18.1046 2 19 2.89543 19 4V22L12 17.5L5 22V4Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/></svg>',
    'qr-code': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="1.75"/><rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="1.75"/><rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" stroke-width="1.75"/><path d="M14 14H17M14 18V21M18 21H21M21 14V17" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'info': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M12 8V8.01M12 11V16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'alert-circle': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M12 8V12M12 16H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'chevron-left': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 19L8 12L15 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'chevron-right': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 5L16 12L9 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'chevron-down': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 9L12 16L5 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'chevron-up': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 15L12 8L19 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'clock': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M12 7V12L15 15" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'check': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 13L9 17L19 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'fire': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.5 6 12 9.5 9 13C8.5 11 7 9.5 7 8C4.5 11 3 14 3 16C3 20.4183 6.58172 24 11 24C15.4183 24 19 20.4183 19 16C19 11 15.5 8 15.5 8C15.5 8 15.5 11 13 11C13 9 12 2 12 2Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'star': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'heart': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'bell': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'user': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'home': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9.5Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 21V12H15V21" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'academic-cap': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3L2 8.5L12 14L22 8.5L12 3Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10.7V17C6 17 8 19 12 19C16 19 18 17 18 17V10.7" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 8.5V15" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'square-academic-cap': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3L2 8.5L12 14L22 8.5L12 3Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10.7V17C6 17 8 19 12 19C16 19 18 17 18 17V10.7" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 8.5V15" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'globe': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M3.6 9H20.4M3.6 15H20.4M12 3C14.5 5.5 15.5 8.5 15.5 12C15.5 15.5 14.5 18.5 12 21C9.5 18.5 8.5 15.5 8.5 12C8.5 8.5 9.5 5.5 12 3Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'global': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M3.6 9H20.4M3.6 15H20.4M12 3C14.5 5.5 15.5 8.5 15.5 12C15.5 15.5 14.5 18.5 12 21C9.5 18.5 8.5 15.5 8.5 12C8.5 8.5 9.5 5.5 12 3Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'book': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 19.5C4 18.1193 5.11929 17 6.5 17H20V4H6.5C5.11929 4 4 5.11929 4 6.5V19.5Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 19.5C4 20.8807 5.11929 22 6.5 22H20V17H6.5C5.11929 17 4 18.1193 4 19.5Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'book-open': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 6C2 4.89543 2.89543 4 4 4H10C11.1046 4 12 4.89543 12 6V20C12 18.8954 11.1046 18 10 18H4C2.89543 18 2 18.8954 2 20V6Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="M22 6C22 4.89543 21.1046 4 20 4H14C12.8954 4 12 4.89543 12 6V20C12 18.8954 12.8954 18 14 18H20C21.1046 18 22 18.8954 22 20V6Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/></svg>',
    'cog': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" stroke-width="1.75"/><path d="M19.4 15A1.65 1.65 0 0 0 19.73 16.82L20.07 17.16A2 2 0 1 1 17.24 20L16.9 19.66A1.65 1.65 0 0 0 15.08 19.33A1.65 1.65 0 0 0 14.15 20.85V21.33A2 2 0 1 1 10.15 21.33V20.85A1.65 1.65 0 0 0 9.22 19.33A1.65 1.65 0 0 0 7.4 19.66L7.06 20A2 2 0 1 1 4.23 17.17L4.57 16.83A1.65 1.65 0 0 0 4.9 15.01A1.65 1.65 0 0 0 3.38 14.08H2.9A2 2 0 1 1 2.9 10.08H3.38A1.65 1.65 0 0 0 4.9 9.15A1.65 1.65 0 0 0 4.57 7.33L4.23 6.99A2 2 0 1 1 7.06 4.16L7.4 4.5A1.65 1.65 0 0 0 9.22 4.83A1.65 1.65 0 0 0 10.15 3.31V2.83A2 2 0 1 1 14.15 2.83V3.31A1.65 1.65 0 0 0 15.08 4.83A1.65 1.65 0 0 0 16.9 4.5L17.24 4.16A2 2 0 1 1 20.07 6.99L19.73 7.33A1.65 1.65 0 0 0 19.4 9.15A1.65 1.65 0 0 0 20.92 10.08H21.4A2 2 0 1 1 21.4 14.08H20.92A1.65 1.65 0 0 0 19.4 15Z" stroke="currentColor" stroke-width="1.75"/></svg>',
    'settings': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" stroke-width="1.75"/><path d="M19.4 15A1.65 1.65 0 0 0 19.73 16.82L20.07 17.16A2 2 0 1 1 17.24 20L16.9 19.66A1.65 1.65 0 0 0 15.08 19.33A1.65 1.65 0 0 0 14.15 20.85V21.33A2 2 0 1 1 10.15 21.33V20.85A1.65 1.65 0 0 0 9.22 19.33A1.65 1.65 0 0 0 7.4 19.66L7.06 20A2 2 0 1 1 4.23 17.17L4.57 16.83A1.65 1.65 0 0 0 4.9 15.01A1.65 1.65 0 0 0 3.38 14.08H2.9A2 2 0 1 1 2.9 10.08H3.38A1.65 1.65 0 0 0 4.9 9.15A1.65 1.65 0 0 0 4.57 7.33L4.23 6.99A2 2 0 1 1 7.06 4.16L7.4 4.5A1.65 1.65 0 0 0 9.22 4.83A1.65 1.65 0 0 0 10.15 3.31V2.83A2 2 0 1 1 14.15 2.83V3.31A1.65 1.65 0 0 0 15.08 4.83A1.65 1.65 0 0 0 16.9 4.5L17.24 4.16A2 2 0 1 1 20.07 6.99L19.73 7.33A1.65 1.65 0 0 0 19.4 9.15A1.65 1.65 0 0 0 20.92 10.08H21.4A2 2 0 1 1 21.4 14.08H20.92A1.65 1.65 0 0 0 19.4 15Z" stroke="currentColor" stroke-width="1.75"/></svg>',
    'credit-card': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M2 10H22M6 15H10" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'logout': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H9M16 17L21 12L16 7M21 12H9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'logout-2': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H9M16 17L21 12L16 7M21 12H9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'lock': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M8 11V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V11" stroke="currentColor" stroke-width="1.75"/></svg>',
    'pencil': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16.5 3.5L20.5 7.5L7 21H3V17L16.5 3.5Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'chart-bar': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 20V10M12 20V4M6 20V14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'document-text': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 2V8H20M8 13H16M8 17H13" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'users': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17 21V19C17 16.7909 15.2091 15 13 15H5C2.79086 15 1 16.7909 1 19V21M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11ZM23 21V19C22.9986 17.1771 21.765 15.5857 20 15.13M16 3.13C17.7699 3.58317 19.0078 5.17799 19.0078 7.005C19.0078 8.83201 17.7699 10.4268 16 10.88" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'bolt': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'trophy': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9V3H18V9C18 12.3137 15.3137 15 12 15C8.68629 15 6 12.3137 6 9ZM6 9H2V11C2 12.6569 3.34315 14 5 14H6M18 9H22V11C22 12.6569 20.6569 14 19 14H18M12 15V19M8 21H16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'layers': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7L12 12L22 7L12 2ZM2 17L12 22L22 17M2 12L12 17L22 12" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'sparkles': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3L13.9 8.1L19 10L13.9 11.9L12 17L10.1 11.9L5 10L10.1 8.1L12 3ZM19 17L19.9 19.1L22 20L19.9 20.9L19 23L18.1 20.9L16 20L18.1 19.1L19 17Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'search': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.75"/><path d="M20 20L16 16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'magnifer': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.75"/><path d="M20 20L16 16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'menu': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6H20M4 12H20M4 18H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'close': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'x': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'phone': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22 16.92V19.92C22.0011 20.1985 21.9441 20.4741 21.8325 20.7294C21.7209 20.9846 21.5573 21.2137 21.3521 21.4019C21.1468 21.5901 20.9046 21.733 20.6407 21.8215C20.3769 21.91 20.0974 21.9421 19.82 21.915C16.7428 21.5808 13.787 20.5284 11.19 18.84C8.77382 17.2917 6.70828 15.2262 5.16 12.81C3.46581 10.2014 2.41315 7.23192 2.085 4.14499C2.05792 3.86884 2.08985 3.59063 2.17879 3.32788C2.26773 3.06513 2.41172 2.82377 2.60144 2.61902C2.79116 2.41427 3.02241 2.25071 3.27988 2.13904C3.53735 2.02737 3.81534 1.97014 4.095 1.96999H7.095C7.58022 1.96522 8.05041 2.13658 8.41724 2.45187C8.78408 2.76717 9.0222 3.2057 9.087 3.68499C9.20811 4.58004 9.42784 5.45864 9.741 6.30499C9.89736 6.72387 9.90799 7.1818 9.77161 7.60741C9.63523 8.03303 9.35777 8.40698 8.982 8.66999L7.713 9.93899C9.1362 12.4411 11.2089 14.5138 13.711 15.937L14.98 14.668C15.243 14.2922 15.617 14.0148 16.0426 13.8784C16.4682 13.742 16.9261 13.7526 17.345 13.909C18.1914 14.2222 19.07 14.4419 19.965 14.563C20.449 14.6284 20.8913 14.8703 21.2079 15.2428C21.5246 15.6152 21.6934 16.0921 21.685 16.582L22 16.92Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'mail': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M3 7L12 13L21 7" stroke="currentColor" stroke-width="1.75"/></svg>',
    'mail-box': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M3 7L12 13L21 7" stroke="currentColor" stroke-width="1.75"/></svg>',
    'arrow-right': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'arrow-left': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'user-headset': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 14C3 9.02944 7.02944 5 12 5C16.9706 5 21 9.02944 21 14V17C21 18.1046 20.1046 19 19 19H18V13H20V14C20 9.58172 16.4183 6 12 6C7.58172 6 4 9.58172 4 14V13H6V19H5C3.89543 19 3 18.1046 3 17V14Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 19C18 20.1046 17.1046 21 16 21H13" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'video-camera': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 10L20 6V18L15 14M4 6H15V18H4C2.89543 18 2 17.1046 2 16V8C2 6.89543 2.89543 6 4 6Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'question-circle': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M9.09 9C9.3251 8.33167 9.78915 7.76811 10.4 7.40913C11.0108 7.05016 11.7289 6.91894 12.4272 7.03871C13.1255 7.15849 13.7588 7.52152 14.2151 8.06353C14.6713 8.60553 14.9211 9.29152 14.92 10C14.92 12 11.92 13 11.92 13M12 17H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'play': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="5 3 19 12 5 21 5 3" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/></svg>',
    'shield-check': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'chart-pie': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21.21 15.89A10 10 0 1 1 8 2.83M22 12A10 10 0 0 0 12 2V12H22Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'shopping-bag': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 2L3 6V20C3 20.5304 3.21071 21.0391 3.58579 21.4142C3.96086 21.7893 4.46957 22 5 22H19C19.5304 22 20.0391 21.7893 20.4142 21.4142C20.7893 21.0391 21 20.5304 21 20V6L18 2H6Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 6H21M16 10C16 11.0609 15.5786 12.0783 14.8284 12.8284C14.0783 13.5786 13.0609 14 12 14C10.9391 14 9.92172 13.5786 9.17157 12.8284C8.42143 12.0783 8 11.0609 8 10" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'cart': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 2L3 6V20C3 20.5304 3.21071 21.0391 3.58579 21.4142C3.96086 21.7893 4.46957 22 5 22H19C19.5304 22 20.0391 21.7893 20.4142 21.4142C20.7893 21.0391 21 20.5304 21 20V6L18 2H6Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 6H21M16 10C16 11.0609 15.5786 12.0783 14.8284 12.8284C14.0783 13.5786 13.0609 14 12 14C10.9391 14 9.92172 13.5786 9.17157 12.8284C8.42143 12.0783 8 11.0609 8 10" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'inbox-full': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 4H20V16H16L14 19H10L8 16H4V4Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 12H7L9 15H15L17 12H20" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'users-group': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17 21V19C17 16.7909 15.2091 15 13 15H5C2.79086 15 1 16.7909 1 19V21M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11ZM23 21V19C22.9986 17.1771 21.765 15.5857 20 15.13M16 3.13C17.7699 3.58317 19.0078 5.17799 19.0078 7.005C19.0078 8.83201 17.7699 10.4268 16 10.88" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'adjustments-vertical': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 21V14M4 10V3M12 21V12M12 8V3M20 21V16M20 12V3M1 14H7M9 8H15M17 16H23" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'chevron-sort': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 15L12 20L17 15M7 9L12 4L17 9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'database': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="12" cy="5" rx="9" ry="3" stroke="currentColor" stroke-width="1.75"/><path d="M21 12C21 13.66 16.97 15 12 15C7.03 15 3 13.66 3 12M21 5V19C21 20.66 16.97 22 12 22C7.03 22 3 20.66 3 19V5" stroke="currentColor" stroke-width="1.75"/></svg>',
    'life-saver': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.75"/><path d="M4.93 4.93L8.5 8.5M15.5 15.5L19.07 19.07M19.07 4.93L15.5 8.5M8.5 15.5L4.93 19.07" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'folder': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22 19C22 19.5304 21.7893 20.0391 21.4142 20.4142C21.0391 20.7893 20.5304 21 20 21H4C3.46957 21 2.96086 20.7893 2.58579 20.4142C2.21071 20.0391 2 19.5304 2 19V5C2 4.46957 2.21071 3.96086 2.58579 3.58579C2.96086 3.21071 3.46957 3 4 3H9L11 6H20C20.5304 6 21.0391 6.21071 21.4142 6.58579C21.7893 6.96086 22 7.46957 22 8V19Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'store': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 9L4.5 3H19.5L21 9V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 9C3 10.1046 3.89543 11 5 11C6.10457 11 7 10.1046 7 9C7 10.1046 7.89543 11 9 11C10.1046 11 11 10.1046 11 9C11 10.1046 11.8954 11 13 11C14.1046 11 15 10.1046 15 9C15 10.1046 15.8954 11 17 11C18.1046 11 19 10.1046 19 9C19 10.1046 19.8954 11 21 11" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><path d="M9 21V15H15V21" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'user-circle': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="9" r="3" stroke="currentColor" stroke-width="1.75"/><path d="M6.168 18.849C7.447 16.536 9.544 15 12 15C14.456 15 16.553 16.536 17.832 18.849" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'cash-register': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="14" width="18" height="7" rx="1.5" stroke="currentColor" stroke-width="1.75"/><path d="M5 14L8 4H16L19 14M8 18H16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'insert-table-alt': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M3 10H21M10 4V20" stroke="currentColor" stroke-width="1.75"/></svg>',
    'check-circle': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M8 12L11 15L16 9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'info-circle': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M12 8V8.01M12 11V16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'wallet': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21 7V5C21 3.89543 20.1046 3 19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V17" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><path d="M16 12C16 10.8954 16.8954 10 18 10H22V14H18C16.8954 14 16 13.1046 16 12Z" stroke="currentColor" stroke-width="1.75"/><circle cx="18.5" cy="12" r="0.75" fill="currentColor"/></svg>',
    'file-circle-plus': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 2V8H20M12 11V17M9 14H15" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'microphone': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="9" y="2" width="6" height="12" rx="3" stroke="currentColor" stroke-width="1.75"/><path d="M5 10V11C5 14.866 8.13401 18 12 18C15.866 18 19 14.866 19 11V10M12 18V22M8 22H16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'face-grin': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M9 9H9.01M15 9H15.01M8 13C8 15.5 9.5 17 12 17C14.5 17 16 15.5 16 13H8Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'adjustments-horizontal': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 6H10M14 6H21M3 12H16M20 12H21M3 18H7M11 18H21M10 4V8M16 10V14M7 16V20" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'phone-hangup': '<svg viewBox="729 26 16 12" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M732.868 29.6679C733.989 28.9353 735.474 28.6634 737.011 28.6635C738.548 28.6636 740.034 28.9362 741.154 29.6701C742.311 30.4286 743.009 31.6364 743.01 33.3089C743.018 33.4316 743.014 33.5865 743.004 33.7199C742.994 33.8484 742.972 34.0612 742.912 34.2279C742.676 34.877 742.052 35.3454 741.221 35.3451L740.097 35.3448C739.6 35.3443 739.185 35.1388 738.866 34.82C738.531 34.4845 738.342 34.0295 738.341 33.5549L738.341 33.1245C738.341 32.8232 738.26 32.7547 738.248 32.745C738.217 32.7183 738.12 32.6671 737.884 32.6671L736.119 32.6665C736.119 32.6665 736.119 32.6665 736.119 32.6665C735.998 32.6665 735.882 32.7145 735.797 32.8C735.711 32.8854 735.663 33.0014 735.663 33.1225C735.663 33.1225 735.663 33.1225 735.663 33.1225L735.663 33.5526C735.663 34.0272 735.475 34.4828 735.139 34.8184C734.803 35.154 734.348 35.3425 733.874 35.3426L732.821 35.3422C732.584 35.3585 732.346 35.325 732.122 35.2437C731.888 35.1586 731.675 35.0231 731.499 34.8469C731.322 34.6707 731.187 34.458 731.102 34.2238C731.041 34.0569 731.02 33.8438 731.01 33.7148C731 33.581 730.996 33.4254 731.003 33.3023C731.009 31.631 731.71 30.4249 732.868 29.6679ZM733.598 30.7839C732.829 31.2865 732.336 32.0707 732.337 33.327C732.337 33.3468 732.336 33.3665 732.334 33.3862C732.334 33.3862 732.334 33.3867 732.334 33.3879L732.334 33.3929C732.334 33.3973 732.333 33.4032 732.333 33.4106C732.333 33.4256 732.333 33.4444 732.333 33.4665C732.333 33.5111 732.336 33.563 732.34 33.615C732.344 33.6677 732.349 33.7145 732.354 33.7503C732.357 33.7652 732.359 33.7751 732.36 33.7805C732.378 33.8267 732.406 33.8688 732.442 33.9041C732.48 33.9425 732.526 33.972 732.577 33.9906C732.628 34.0091 732.683 34.0162 732.737 34.0114C732.756 34.0097 732.776 34.0088 732.796 34.0088L733.873 34.0092C733.873 34.0092 733.873 34.0092 733.873 34.0092C733.995 34.0092 734.111 33.9611 734.196 33.8756C734.282 33.7901 734.33 33.6741 734.33 33.553C734.33 33.5529 734.33 33.5531 734.33 33.553L734.33 33.1231C734.33 32.6484 734.518 32.1929 734.854 31.8572C735.189 31.5215 735.645 31.333 736.12 31.3332L737.884 31.3338C737.884 31.3338 737.884 31.3338 737.884 31.3338C738.267 31.3338 738.733 31.4089 739.108 31.7261C739.506 32.0617 739.675 32.5577 739.675 33.1239C739.675 33.1238 739.675 33.124 739.675 33.1239L739.675 33.5537C739.675 33.6749 739.723 33.7913 739.809 33.8772C739.912 33.9797 739.999 34.0113 740.098 34.0114C740.098 34.0114 740.098 34.0114 740.098 34.0114L741.221 34.0118C741.379 34.0119 741.477 33.9707 741.536 33.9303C741.592 33.8915 741.631 33.8406 741.654 33.7848C741.655 33.7793 741.657 33.7696 741.659 33.7548C741.665 33.7192 741.67 33.6725 741.674 33.6198C741.678 33.5678 741.68 33.5159 741.68 33.4714C741.68 33.4492 741.68 33.4304 741.68 33.4154C741.68 33.4123 741.68 33.4095 741.68 33.4069C741.68 33.4033 741.68 33.4002 741.68 33.3977L741.68 33.3926C741.68 33.3914 741.68 33.3909 741.68 33.3909C741.678 33.3708 741.677 33.3507 741.677 33.3306C741.681 32.0729 741.19 31.2882 740.423 30.7853C739.612 30.2538 738.426 29.997 737.011 29.9968C735.596 29.9967 734.41 30.253 733.598 30.7839Z"/></svg>',
    'volume-up': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.54 8.46C16.48 9.4 17 10.63 17 12C17 13.37 16.48 14.6 15.54 15.54M19.07 4.93C20.95 6.81 22 9.32 22 12C22 14.68 20.95 17.19 19.07 19.07" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'shuffle': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 3H21V8M4 20L21 3M21 16V21H16M15 15L21 21M4 4L9 9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'backward-step': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="19 20 9 12 19 4 19 20" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'forward-step': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="5 4 15 12 5 20 5 4" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    'pause': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="4" width="4" height="16" rx="1" stroke="currentColor" stroke-width="1.75"/><rect x="14" y="4" width="4" height="16" rx="1" stroke="currentColor" stroke-width="1.75"/></svg>',
    'arrows-repeat': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17 1L21 5L17 9M3 11V9C3 6.79086 4.79086 5 7 5H21M7 23L3 19L7 15M21 13V15C21 17.2091 19.2091 19 17 19H3" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'list-music': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6H13M4 12H13M4 18H9M17 15C16.4477 15 16 15.4477 16 16C16 16.5523 16.4477 17 17 17C17.5523 17 18 16.5523 18 16V6H21V9H18V16C18 16.5523 17.5523 17 17 17Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'caption': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M7 15H10M7 9H10M14 15H17M14 9H17" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'expand': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 3H21V9M9 21H3V15M21 3L14 10M3 21L10 14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'circle-plus': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M12 8V16M8 12H16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'messages': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 10H16M8 14H12M21 11.5C21 16.1944 16.9706 20 12 20C10.5 20 9.1 19.65 7.85 19.03L3 20L4.35 16.15C3.5 14.8 3 13.2 3 11.5C3 6.80558 7.02944 3 12 3C16.9706 3 21 6.80558 21 11.5Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'share-2': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="18" cy="5" r="3" stroke="currentColor" stroke-width="1.75"/><circle cx="6" cy="12" r="3" stroke="currentColor" stroke-width="1.75"/><circle cx="18" cy="19" r="3" stroke="currentColor" stroke-width="1.75"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" stroke="currentColor" stroke-width="1.75"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" stroke="currentColor" stroke-width="1.75"/></svg>',
    'printer': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><polyline points="6 9 6 2 18 2 18 9" stroke="currentColor" stroke-width="1.75"/><path d="M6 18H4C2.89543 18 2 17.1046 2 16V11C2 9.89543 2.89543 9 4 9H20C21.1046 9 22 9.89543 22 11V16C22 17.1046 21.1046 18 20 18H18" stroke="currentColor" stroke-width="1.75"/><rect x="6" y="14" width="12" height="8" stroke="currentColor" stroke-width="1.75"/><circle cx="18" cy="12" r="1" fill="currentColor"/></svg>',
    'copy': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M5 15H4C2.89543 15 2 14.1046 2 13V4C2 2.89543 2.89543 2 4 2H13C14.1046 2 15 2.89543 15 4V5" stroke="currentColor" stroke-width="1.75"/></svg>',
    'archive': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><polyline points="21 8 21 21 3 21 3 8" stroke="currentColor" stroke-width="1.75"/><rect x="1" y="3" width="22" height="5" stroke="currentColor" stroke-width="1.75"/><line x1="10" y1="12" x2="14" y2="12" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'folder-plus': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22 19C22 19.5304 21.7893 20.0391 21.4142 20.4142C21.0391 20.7893 20.5304 21 20 21H4C3.46957 21 2.96086 20.7893 2.58579 20.4142C2.21071 20.0391 2 19.5304 2 19V5C2 4.46957 2.21071 3.96086 2.58579 3.58579C2.96086 3.21071 3.46957 3 4 3H9L11 6H20C20.5304 6 21.0391 6.21071 21.4142 6.58579C21.7893 6.96086 22 7.46957 22 8V19Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="11" x2="12" y2="17" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><line x1="9" y1="14" x2="15" y2="14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
    'message-square': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'file-text': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><polyline points="14 2 14 8 20 8" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
  };

  private readonly aliasMap: Record<string, string> = {
    'share': 'share-2',
    'share-nodes': 'share-2',
    'print': 'printer',
    'file-copy': 'copy',
    'file-copy-alt': 'copy',
    'floppy-disk-alt': 'bookmark',
    'search': 'magnifer',
    'search-minimalistic': 'minimalistic-magnifer',
    'book-open': 'book',
    'academic-cap': 'square-academic-cap',
    'globe': 'global',
    'logout': 'logout-2',
    'cog': 'settings',
    'box-shadow': 'layers',
    'grid-ruler': 'widget',
    'sparkles': 'star-shine',
    'avatar-user': 'user-circle',
    'pattern': 'three-squares',
    'illustration': 'photo',
    'logo-wave': 'onluyen-logo',
    'list': 'reorder',
    'star': 'star',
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
