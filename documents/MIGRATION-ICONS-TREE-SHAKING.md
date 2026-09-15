# Migration Plan: Icons Tree-Shaking Architecture

> **Biên bản lịch sử — không phải tài liệu tham chiếu.**
> Ghi lại chính cuộc di trú đã xoá `icons.data.ts`, `OL_ICONS`, `setBasePath()`
> và thư mục `public/icons/`. Những tên đó xuất hiện bên dưới là **trạng thái
> TRƯỚC khi di trú**, không phải mã hiện tại. Kiến trúc đang chạy mô tả ở
> `documents/base/icons.md`.

**Ngày tạo:** 2026-09-10  
**Mục tiêu:** Chuyển đổi icon system từ single bundle → tree-shakeable individual exports để giảm bundle size

---

## 🎯 Mục tiêu

### Vấn đề hiện tại:
- ❌ `icons.data.ts` là 1 object lớn (612KB) không tree-shakeable
- ❌ User import `OlIcon` → bundle toàn bộ icons dù chỉ dùng vài icons
- ❌ Không tận dụng được modern build tools tree-shaking

### Kết quả mong muốn:
- ✅ User chỉ bundle icons thực sự sử dụng
- ✅ Bundle size giảm từ ~300KB xuống ~2-10KB (chỉ icons dùng)
- ✅ Cấu trúc file rõ ràng, dễ maintain theo 3 collections
- ✅ Hỗ trợ lazy load on-demand từ assets/iconify

---

## 📊 Phân tích hiện trạng

### 3 nguồn icons:

| Collection | Source | Format | Count | Tree-shakeable |
|------------|--------|--------|-------|----------------|
| **Solar** | `icons.data.ts` | TypeScript object | ~7,608 | ❌ No |
| **Myna UI** | `assets/iconify/mynaui/icons.json` | JSON lazy-load | ~2,620 | ✅ Yes (runtime) |
| **OLKit** | `assets/iconify/olkit/icons.json` | JSON lazy-load | ~443 | ✅ Yes (runtime) |

### Vấn đề cốt lõi:

```typescript
// ❌ HIỆN TẠI - Không tree-shake
export const OL_ICONS: Record<string, { svg: string }> = {
  'arrow-down': { svg: '<svg>...</svg>' },
  'arrow-up': { svg: '<svg>...</svg>' },
  // ... 7,608 icons → Bundle hết
}

// User code
import { OlIcon } from 'olkit';
<ol-icon name="arrow-down" /> 
// → Bundle tất cả 7,608 icons (~300KB)! 😱
```

---

## 🏗️ Kiến trúc mới

### Cấu trúc thư mục:

```
projects/olkit/src/lib/icon/
├── collections/
│   ├── solar/                      # 7,608 icons từ icons.data.ts
│   │   ├── index.ts                # Barrel export
│   │   ├── arrows.icons.ts         # ~50 icons
│   │   ├── arrows-action.icons.ts  # ~40 icons
│   │   ├── design-tools.icons.ts   # ~30 icons
│   │   ├── essentional-ui.icons.ts # ~45 icons
│   │   ├── files.icons.ts          # ~15 icons
│   │   ├── folders.icons.ts        # ~13 icons
│   │   ├── like.icons.ts           # ~15 icons
│   │   ├── messages.icons.ts       # ~45 icons
│   │   ├── notifications.icons.ts  # ~7 icons
│   │   ├── school.icons.ts         # ~25 icons
│   │   ├── search.icons.ts         # ~12 icons
│   │   ├── security.icons.ts       # ~18 icons
│   │   ├── settings.icons.ts       # ~15 icons
│   │   ├── time.icons.ts           # ~25 icons
│   │   ├── users.icons.ts          # ~18 icons
│   │   └── weather.icons.ts        # ~30 icons
│   │
│   ├── mynaui/                     # 2,620 icons từ mynaui/icons.json
│   │   ├── index.ts
│   │   ├── arrows.icons.ts
│   │   ├── commerce.icons.ts
│   │   ├── communication.icons.ts
│   │   └── ... (group theo catalog)
│   │
│   └── olkit/                      # 443 icons từ olkit/icons.json
│       ├── index.ts
│       ├── brand.icons.ts
│       ├── custom.icons.ts
│       └── ... (group theo catalog)
│
├── icon.component.ts
├── icon.service.ts
└── icons.registry.ts               # Lazy getter map
```

### Format tree-shakeable:

```typescript
// collections/solar/arrows.icons.ts
export const SOLAR_ARROW_DOWN = '<svg viewBox="0 0 24 24">...</svg>';
export const SOLAR_ARROW_UP = '<svg viewBox="0 0 24 24">...</svg>';
export const SOLAR_ARROW_LEFT = '<svg viewBox="0 0 24 24">...</svg>';
export const SOLAR_ARROW_RIGHT = '<svg viewBox="0 0 24 24">...</svg>';

// collections/solar/index.ts
export * from './arrows.icons';
export * from './design-tools.icons';
export * from './essentional-ui.icons';
// ...

// icons.registry.ts - Lightweight map với lazy getter
import * as Solar from './collections/solar';
import * as MynaUI from './collections/mynaui';
import * as OLKit from './collections/olkit';

export const ICONS_REGISTRY: Record<string, () => string> = {
  // Solar icons
  'arrow-down': () => Solar.SOLAR_ARROW_DOWN,
  'arrow-up': () => Solar.SOLAR_ARROW_UP,
  
  // Myna UI icons
  'mynaui:home': () => MynaUI.MYNAUI_HOME,
  
  // OLKit icons
  'olkit:brand': () => OLKit.OLKIT_BRAND,
};
```

### Tree-shaking hoạt động:

```typescript
// User code
import { OlIcon } from 'olkit';

<ol-icon name="arrow-down" />
<ol-icon name="home" />

// Bundle chỉ bao gồm:
// ✅ SOLAR_ARROW_DOWN (~0.5KB)
// ✅ SOLAR_HOME (~0.4KB)
// ✅ Icon service logic (~3KB)
// ❌ KHÔNG bundle 7,606 icons còn lại
```

---

## 📝 Kế hoạch thực hiện

### Phase 1: Chuẩn bị & Phân tích (30 phút)

**Task 1.1: Đọc và parse icons.data.ts**
- [ ] Read file `icons.data.ts` (612KB)
- [ ] Extract metadata: name, category, svg content
- [ ] Group icons theo category folder structure
- [ ] Tạo mapping category → file name

**Task 1.2: Parse JSON collections**
- [ ] Read `assets/iconify/mynaui/icons.json`
- [ ] Read `assets/iconify/mynaui/catalog.json` (category mapping)
- [ ] Read `assets/iconify/olkit/icons.json`
- [ ] Read `assets/iconify/olkit/catalog.json`
- [ ] Extract body, width, height từ Iconify format

**Task 1.3: Thiết kế naming convention**
```typescript
// Prefix: COLLECTION_CATEGORY_NAME
SOLAR_ARROW_DOWN        // Solar collection
MYNAUI_HOME_OUTLINE     // Myna UI collection
OLKIT_BRAND_LOGO        // OLKit collection
```

---

### Phase 2: Script tự động generate (1 giờ)

**Task 2.1: Viết script migration**

> Script này **đã xoá khỏi `scripts/`** sau khi di trú xong — nó đọc
> `icons.data.ts` không còn tồn tại. Đoạn mã dưới giữ lại làm biên bản.

Tạo file: `scripts/migrate-icons-tree-shaking.ts`

```typescript
import * as fs from 'fs';
import * as path from 'path';

interface IconData {
  name: string;
  category: string;
  svg: string;
}

// Step 1: Parse icons.data.ts
function parseSolarIcons(): Record<string, IconData[]> {
  // Parse file icons.data.ts
  // Group by category
  // Return: { 'arrows': [...], 'files': [...] }
}

// Step 2: Parse Iconify JSON
function parseIconifyCollection(jsonPath: string): Record<string, IconData[]> {
  // Read icons.json
  // Convert Iconify format → SVG string
  // Group by category từ catalog.json
}

// Step 3: Generate TypeScript files
function generateIconsFile(
  collection: string, 
  category: string, 
  icons: IconData[]
): void {
  const prefix = collection.toUpperCase();
  const exports = icons.map(icon => {
    const varName = `${prefix}_${icon.name.toUpperCase().replace(/-/g, '_')}`;
    return `export const ${varName} = \`${icon.svg}\`;`;
  }).join('\n\n');
  
  const filePath = `collections/${collection}/${category}.icons.ts`;
  fs.writeFileSync(filePath, exports);
}

// Step 4: Generate index.ts barrel exports
function generateBarrelExport(collection: string, categories: string[]): void {
  const exports = categories.map(cat => 
    `export * from './${cat}.icons';`
  ).join('\n');
  
  fs.writeFileSync(`collections/${collection}/index.ts`, exports);
}

// Step 5: Generate icons.registry.ts
function generateRegistry(allIcons: Map<string, string>): void {
  // Generate lazy getter map
}

// Main execution
async function main() {
  // 1. Parse all sources
  const solarIcons = parseSolarIcons();
  const mynaIcons = parseIconifyCollection('mynaui');
  const olkitIcons = parseIconifyCollection('olkit');
  
  // 2. Create directories
  fs.mkdirSync('collections/solar', { recursive: true });
  fs.mkdirSync('collections/mynaui', { recursive: true });
  fs.mkdirSync('collections/olkit', { recursive: true });
  
  // 3. Generate files
  for (const [category, icons] of Object.entries(solarIcons)) {
    generateIconsFile('solar', category, icons);
  }
  
  // 4. Generate barrel exports
  generateBarrelExport('solar', Object.keys(solarIcons));
  
  // 5. Generate registry
  generateRegistry(allIconsMap);
  
  console.log('✅ Migration complete!');
}

main();
```

**Task 2.2: Chạy script**
```bash
npx tsx scripts/migrate-icons-tree-shaking.ts
```

---

### Phase 3: Update Icon Service (30 phút)

**Task 3.1: Refactor icon.service.ts**

```typescript
// icon.service.ts
import { ICONS_REGISTRY } from './icons.registry';

export class OlIconService {
  getIconSync(name: string, variant: string = 'linear'): SafeHtml | null {
    const key = this.normalizeKey(name, variant);
    
    // Kiểm tra cache
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }
    
    // Lấy từ registry (tree-shakeable)
    const lazyGetter = ICONS_REGISTRY[name];
    if (lazyGetter) {
      const svg = lazyGetter(); // Lazy execute
      const safe = this.sanitizer.bypassSecurityTrustHtml(this.cleanSvg(svg));
      this.cache.set(key, safe);
      return safe;
    }
    
    // Fallback: lazy load từ assets/iconify
    return null;
  }
}
```

**Task 3.2: Xóa icons.data.ts cũ**
- [ ] Backup file cũ
- [ ] Xóa `icons.data.ts`
- [ ] Update imports trong service

---

### Phase 4: Testing & Validation (30 phút)

**Task 4.1: Unit tests**
- [ ] Test getIconSync() với Solar icons
- [ ] Test với Myna UI icons
- [ ] Test với OLKit icons
- [ ] Test cache hoạt động đúng
- [ ] Test fallback lazy load

**Task 4.2: Bundle size verification**

```bash
# Build library
npm run build:lib

# Tạo test app để verify
ng new test-tree-shaking --minimal

# Import và dùng 2 icons
import { OlIcon } from 'olkit';

<ol-icon name="arrow-down" />
<ol-icon name="home" />

# Build production
ng build --configuration production

# Analyze bundle
npx webpack-bundle-analyzer dist/test-tree-shaking/stats.json
```

**Expected results:**
- ❌ Before: ~300KB icons in bundle
- ✅ After: ~2-5KB (only 2 icons used)

**Task 4.3: Visual regression test**
- [ ] Test icons-doc page hiển thị đúng
- [ ] Test các component khác dùng icons
- [ ] Test lazy load từ assets vẫn hoạt động

---

### Phase 5: Documentation (15 phút)

**Task 5.1: Update README**

```markdown
## Icon System - Tree-Shakeable Architecture

### Usage

```typescript
import { OlIcon } from 'olkit';

<ol-icon name="arrow-down" />
<ol-icon name="mynaui:home" />
<ol-icon name="olkit:brand" />
```

### Bundle Optimization

Icons are tree-shakeable. Only icons you use will be bundled:

- Using 1 icon: ~2KB
- Using 10 icons: ~8KB
- Using 100 icons: ~60KB

### Available Collections

- **Solar**: 7,608 icons (default, no prefix)
- **Myna UI**: 2,620 icons (prefix: `mynaui:`)
- **OLKit**: 443 icons (prefix: `olkit:`)
```

**Task 5.2: Migration guide cho users**

```markdown
## Migration Guide: v1.x → v2.x

No breaking changes! Icons usage remains the same.

### Before (v1.x)
```typescript
<ol-icon name="arrow-down" />
```

### After (v2.x)
```typescript
<ol-icon name="arrow-down" /> // Same API
```

### Bundle Size Improvement

v1.x: ~300KB bundle (all icons)
v2.x: ~2-10KB bundle (only used icons)

**Automatic tree-shaking** - no code changes needed!
```

---

## ⚠️ Rủi ro & Giải pháp

### Rủi ro 1: Script generate lỗi với special characters
**Giải pháp:**
- Escape special characters trong SVG strings
- Validate generated TypeScript syntax
- Run Prettier sau khi generate

### Rủi ro 2: Naming collision
**Giải pháp:**
- Prefix rõ ràng: `SOLAR_`, `MYNAUI_`, `OLKIT_`
- Check duplicates trong script

### Rủi ro 3: Bundle size không giảm như mong đợi
**Giải pháp:**
- Verify lazy getter không reference entire object
- Test với webpack-bundle-analyzer
- Sử dụng dynamic import nếu cần

### Rủi ro 4: Backward compatibility
**Giải pháp:**
- Giữ nguyên API: `<ol-icon name="..." />`
- Không breaking changes
- Registry map tên cũ → exports mới

---

## 📊 Success Metrics

### Bundle Size:
- [ ] Library size giảm từ ~300KB → ~3KB (base)
- [ ] User app bundle chỉ chứa icons thực sử dụng
- [ ] Verified với webpack-bundle-analyzer

### Performance:
- [ ] getIconSync() performance không đổi (~0.1ms)
- [ ] Lazy load từ assets vẫn hoạt động (~50ms)

### Code Quality:
- [ ] TypeScript strict mode pass
- [ ] ESLint no warnings
- [ ] Prettier formatted
- [ ] All tests pass

### Documentation:
- [ ] README updated
- [ ] Migration guide complete
- [ ] JSDoc comments đầy đủ

---

## 🚀 Rollout Plan

### Step 1: Internal testing
- Chạy trong môi trường dev
- Verify icons-doc page
- Test với test app

### Step 2: Beta release
- Publish v2.0.0-beta.1
- Invite early testers
- Collect feedback

### Step 3: Production release
- Fix bugs từ beta
- Publish v2.0.0
- Announce migration guide

---

## 📅 Timeline

| Phase | Duration | Status |
|-------|----------|--------|
| Phase 1: Chuẩn bị | 30 phút | ⏳ Pending |
| Phase 2: Script | 1 giờ | ⏳ Pending |
| Phase 3: Service update | 30 phút | ⏳ Pending |
| Phase 4: Testing | 30 phút | ⏳ Pending |
| Phase 5: Documentation | 15 phút | ⏳ Pending |
| **Total** | **~3 giờ** | ⏳ Pending |

---

## 📖 References

- [Angular tree-shaking guide](https://angular.dev/guide/build)
- [Webpack tree-shaking](https://webpack.js.org/guides/tree-shaking/)
- [Iconify format spec](https://docs.iconify.design/types/iconify-json.html)

---

## ✅ Checklist

### Pre-migration:
- [ ] Backup `icons.data.ts`
- [ ] Backup `assets/iconify/`
- [ ] Create feature branch: `feature/icons-tree-shaking`
- [ ] Setup test environment

### Migration:
- [ ] Run migration script
- [ ] Verify generated files
- [ ] Update icon.service.ts
- [ ] Update imports
- [ ] Run tests

### Post-migration:
- [ ] Bundle size analysis
- [ ] Performance benchmark
- [ ] Update documentation
- [ ] Create PR
- [ ] Merge to main

---

**Prepared by:** Kiro AI Assistant  
**Date:** 2026-09-10  
**Status:** 📋 Planning - Ready for execution
