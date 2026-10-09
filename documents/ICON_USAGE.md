# Hướng dẫn sử dụng Icon System

## Cách sử dụng đơn giản (Recommended)

**Không cần import constants, chỉ cần biết tên icon:**

```typescript
// main.ts hoặc app.config.ts
import { provideOlIconsByName } from '@edmicro/olkit';

export const appConfig: ApplicationConfig = {
  providers: [
    // Khai báo danh sách icons bạn cần dùng
    provideOlIconsByName([
      'solar:star-bold',
      'solar:home-2-linear',
      'mynaui:home',
      'lucide:search',
      'olkit:bell'
    ])
  ]
};
```

Sau đó dùng trong template:

```html
<ol-icon name="solar:star-bold" size="lg" color="brand" />
<ol-icon name="mynaui:home" />
<ol-icon name="lucide:search" size="sm" />
```

### Lấy tên icon như thế nào?

1. Vào trang `/docs/icons` trong ứng dụng
2. Tìm icon bạn muốn dùng
3. Click nút **"Name"** trên icon card → tên icon được copy vào clipboard
4. Paste vào array `provideOlIconsByName()`

Ví dụ: click Name trên icon ngôi sao → copy được `solar:star-bold`

## Kết quả

- **Bundle nhỏ**: Chỉ icons bạn khai báo mới được load
- **Lazy loading**: Mỗi icon là 1 chunk riêng (~2-3KB), load khi component cần
- **Không cần nhớ constant names**: Chỉ cần tên string giống như khi dùng `<ol-icon>`

## Cách cũ (vẫn hoạt động nhưng phức tạp hơn)

```typescript
// ❌ Phải nhớ constant name, phải biết collection, phải import
import { provideOlIcons } from '@edmicro/olkit';
import { SOLAR_STAR_BOLD, SOLAR_HOME_2_LINEAR } from '@edmicro/olkit/icons/solar';

export const appConfig: ApplicationConfig = {
  providers: [
    provideOlIcons({
      'solar:star-bold': SOLAR_STAR_BOLD,
      'solar:home-2-linear': SOLAR_HOME_2_LINEAR
    })
  ]
};
```

## Tối ưu bundle size

### Trước đây
- Dùng 1 icon → load cả collection (~10MB cho Solar)
- Dùng 3 icons từ 3 collections → ~11.5MB

### Bây giờ
- Dùng 1 icon → load registry mapping (~2KB) + icon chunk (~2-3KB) = ~5KB
- Dùng 3 icons từ 3 collections → ~15-20KB
- Dùng 100 icons → ~200-300KB

**Giảm 99% bundle size!** 🎉
