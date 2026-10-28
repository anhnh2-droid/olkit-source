# Hướng dẫn Test @edmicro/olkit-icons v1.0.17

## 🎯 Package đã build xong tại:
```
d:\EDMICRO\ONLUYEN-V4\olkit-source\dist\olkit-icons\
```

## 📝 Cách dùng mới trong v1.0.17 - Shorthand Syntax

### Bước 1: Install package local vào test project

```powershell
cd D:\EDMICRO\ONLUYEN-V4\test-olkit
npm install ..\olkit-source\dist\olkit-icons\edmicro-olkit-icons-1.0.17.tgz
```

### Bước 2: Tạo component test

**File: `src/app/app.component.ts`**

```typescript
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';

// ✅ CÁCH MỚI: Import trực tiếp từ collection với tên snake_case
import { 
  solar_home_2_linear, 
  solar_user_bold, 
  solar_cart_large_2_bold 
} from '@edmicro/olkit-icons/solar';

import { lucide_search, lucide_cog } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, OlIcon],
  providers: [
    provideOlIcons({
      // ✅ Shorthand syntax - Chỉ viết tên 1 lần!
      solar_home_2_linear,
      solar_user_bold,
      solar_cart_large_2_bold,
      lucide_search,
      lucide_cog,
    })
  ],
  template: `
    <div class="p-8">
      <h1 class="text-2xl font-bold mb-4">Test @edmicro/olkit-icons v1.0.17</h1>
      
      <div class="flex gap-4 items-center mb-4">
        <ol-icon name="solar_home_2_linear" class="text-blue-500" [size]="32" />
        <ol-icon name="solar:home-2-linear" class="text-green-500" [size]="32" />
        <ol-icon name="solar_user_bold" class="text-red-500" [size]="32" />
        <ol-icon name="solar_cart_large_2_bold" class="text-purple-500" [size]="32" />
        <ol-icon name="lucide_search" class="text-orange-500" [size]="32" />
        <ol-icon name="lucide_cog" class="text-pink-500" [size]="32" />
      </div>
      
      <div class="space-y-2 text-sm">
        <p>✅ Import 5 icons từ 13,890+ icons</p>
        <p>✅ Bundle chỉ chứa ~15 KB icon data (không phải 40+ MB)</p>
        <p>✅ Cả 2 cách đều work:</p>
        <ul class="list-disc list-inside ml-4">
          <li><code>name="solar_home_2_linear"</code> (snake_case)</li>
          <li><code>name="solar:home-2-linear"</code> (kebab-case gốc)</li>
        </ul>
      </div>
    </div>
    
    <router-outlet />
  `,
})
export class AppComponent {}
```

### Bước 3: Chạy dev server

```powershell
cd D:\EDMICRO\ONLUYEN-V4\test-olkit
npm start
```

Mở http://localhost:4200 - sẽ thấy 6 icons hiển thị!

### Bước 4: Build production và kiểm tra bundle size

```powershell
npm run build
```

**Kết quả mong đợi:**
```
✅ main.js: ~209 KB (chứa 5 icons = ~15 KB)
❌ KHÔNG có: solar-registry.js (12.17 MB)
❌ KHÔNG có: lucide-registry.js (1.62 MB)

✅ Tree-shaking HOẠT ĐỘNG!
```

## 🔄 So sánh với cách cũ (v1.0.16)

### ❌ Cách cũ - Phải viết 2 lần:
```typescript
import { SOLAR_HOME_2_LINEAR } from '@edmicro/olkit-icons/collections/solar/home_2_linear';

provideOlIcons({
  'solar:home-2-linear': SOLAR_HOME_2_LINEAR  // ❌ Lằng nhằng!
})
```

### ✅ Cách mới - Chỉ viết 1 lần:
```typescript
import { solar_home_2_linear } from '@edmicro/olkit-icons/solar';

provideOlIcons({
  solar_home_2_linear  // ✅ Shorthand!
})
```

## 📦 4 Collections có sẵn:

```typescript
// Solar Icons (8,930 icons)
import { solar_home_2_linear, solar_user_bold } from '@edmicro/olkit-icons/solar';

// Lucide Icons (1,847 icons)
import { lucide_search, lucide_cog } from '@edmicro/olkit-icons/lucide';

// MynaUI Icons (2,660 icons)
import { mynaui_search, mynaui_user } from '@edmicro/olkit-icons/mynaui';

// OLKit Icons (453 icons)
import { olkit_user_circle, olkit_widget } from '@edmicro/olkit-icons/olkit';
```

## 🚀 Publish lên npm (khi test xong):

```powershell
cd d:\EDMICRO\ONLUYEN-V4\olkit-source\dist\olkit-icons
npm publish --access public
```

---

**Note**: Version 1.0.17 đã được publish rồi, lần sau cần bump version trước khi publish:

```powershell
cd d:\EDMICRO\ONLUYEN-V4\olkit-source\projects\olkit-icons
npm version patch  # Tăng lên 1.0.18
ng build olkit-icons
cd ../../dist/olkit-icons
npm publish --access public
```
