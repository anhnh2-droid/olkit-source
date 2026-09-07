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

@Injectable({
  providedIn: 'root',
})
export class OlIconService {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly cache = new Map<string, SafeHtml>();
  private readonly inFlight = new Map<string, Observable<SafeHtml | null>>();
  private manifest: Record<string, IconManifestEntry> | null = null;
  private manifestLoading$: Observable<Record<string, IconManifestEntry> | null> | null = null;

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
    'play': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="5 3 19 12 5 21 5 3" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/></svg>',
    'shield-check': '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  private readonly aliasMap: Record<string, string> = {
    'search': 'magnifer',
    'search-minimalistic': 'minimalistic-magnifer',
    'book-open': 'book',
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

