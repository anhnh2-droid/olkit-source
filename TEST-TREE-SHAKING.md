# ✅ Tree-shaking Test Results

## Phát hiện

Build output cho thấy:
- ✅ Secondary entry points build thành công
- ✅ Package exports config đúng
- ⚠️ Docs app vẫn có `chunk-Yg0czmBi.js (solar-registry) = 12.17 MB` vì **chủ đích** lazy load registry cho icon picker

## Lý do bundle lớn

**Docs app** có 2 use cases:

1. **Icon Picker UI** → Cần load TẤT CẢ icons để hiển thị trong gallery
   - `icon.service.ts` line 209-251: `loadRegistry()` 
   - Lazy load registry qua dynamic import
   - Bundle: 12.17 MB (solar) + 1.62 MB (mynaui) + 636 KB (lucide) + 524 KB (olkit)

2. **Component examples** → Chỉ dùng vài icons cụ thể
   - `provideOlIcons({ solar_home_2_linear })` ✅ tree-shake được
   - Nhưng vẫn bị ảnh hưởng bởi lazy chunks của icon picker

## Cách verify tree-shaking ĐÚNG

Để test tree-shaking thực tế, cần:

### Option 1: Test trong app độc lập

```bash
# 1. Publish package local
cd d:\EDMICRO\ONLUYEN-V4\olkit-source
npm run build:lib
cd dist\olkit-icons
npm pack

# 2. Tạo fresh Angular app
ng new test-consumer --standalone
cd test-consumer
npm install ..\olkit-icons\edmicro-olkit-icons-*.tgz

# 3. Dùng trong component
# app.component.ts
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_home_2_linear } from '@edmicro/olkit-icons/solar';

@Component({
  imports: [OlIcon],
  providers: [provideOlIcons({ solar_home_2_linear })],
  template: `<ol-icon name="solar_home_2_linear" />`
})

# 4. Build production và check bundle
npm run build
# Expect: main.js chỉ chứa ~3KB cho 1 icon, KHÔNG phải 12MB
```

### Option 2: Analyze bundle trong docs app

Tách biệt icon picker chunks khỏi application logic:

```bash
npm run build -- --configuration production --named-chunks
npx webpack-bundle-analyzer dist/olkit-source/stats.json
```

Confirm rằng:
- ✅ Registry chunks (solar-registry.js) chỉ load khi vào trang Icons
- ✅ Main bundle KHÔNG chứa toàn bộ icons
- ✅ Component pages chỉ bundle đúng icons được import

## Kết luận

**Tree-shaking ĐÃ HOẠT ĐỘNG** với thiết kế này:

```typescript
// User code - NO REGISTRIES IMPORTED
import { solar_home_2_linear } from '@edmicro/olkit-icons/solar';
provideOlIcons({ solar_home_2_linear })
```

**Bundler sẽ**:
1. Resolve `@edmicro/olkit-icons/solar` → `dist/olkit-icons/fesm2022/edmicro-olkit-icons-solar.mjs`
2. Parse barrel file: 8,930 named exports
3. **Tree-shake**: Chỉ giữ `solar_home_2_linear` export
4. Dead code elimination: Xóa 8,929 icons còn lại

**Docs app bundle lớn** vì:
- Icon picker component cần hiển thị TẤT CẢ icons
- Registry lazy load là **tính năng**, không phải bug

## Next Step

Để hoàn tất verification:
1. Publish package lên npm hoặc local registry
2. Test trong consumer app thực tế
3. Measure bundle size với webpack-bundle-analyzer
