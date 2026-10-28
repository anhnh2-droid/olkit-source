# Banner Component

Full-width announcement component với nhiều variants, positions và localStorage persistence.

**Figma Specs:** `#248:16106`

## Features

✅ 5 variants: `brand`, `gradient`, `warning`, `dark`, `subtle`  
✅ 4 positions: `top-fixed`, `top-sticky`, `inline`, `bottom-floating`  
✅ LocalStorage persistence với `storageKey`  
✅ Optional icon và badge  
✅ Content projection cho CTA buttons  
✅ Responsive design (mobile-first)  
✅ Smooth animations (slide down/up)  
✅ Dark mode support  
✅ Accessibility compliant (ARIA attributes)  
✅ Dismissible/non-dismissible modes

---

## Installation

```typescript
import { OlBanner } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlBanner],
})
export class AppComponent {}
```

---

## Basic Usage

### Simple Banner

```html
<ol-banner> Ôn Luyện ra mắt kho học liệu số mới cho giáo viên </ol-banner>
```

### With Variant

```html
<ol-banner variant="gradient"> Chào mừng năm học mới 2024-2025! 🎉 </ol-banner>

<ol-banner variant="warning"> Hệ thống sẽ bảo trì vào 20:00 tối nay </ol-banner>
```

### With Icon and Badge

```html
<ol-banner variant="brand" icon="bullhorn" [showBadge]="true" badgeText="Mới">
  Tính năng AI chấm bài tự động đã có mặt!
</ol-banner>
```

### With CTA Button

```html
<ol-banner variant="warning" icon="exclamation-triangle">
  <span>Tài khoản của bạn sẽ hết hạn sau 3 ngày</span>
  <button bannerCta class="btn btn-warning">Gia hạn ngay</button>
</ol-banner>
```

### With localStorage Persistence

```html
<ol-banner variant="subtle" storageKey="maintenance-2024-09" (onDismiss)="handleDismiss()">
  Hệ thống sẽ bảo trì vào 20:00 tối nay (khoảng 30 phút)
</ol-banner>
```

Sau khi user dismiss, banner sẽ không hiển thị lại cho đến khi clear localStorage.

### Non-dismissible

```html
<ol-banner variant="dark" [dismissible]="false" icon="bell">
  Thông báo quan trọng không thể đóng
</ol-banner>
```

---

## API Reference

### Inputs

| Input         | Type                                                           | Default        | Description                      |
| ------------- | -------------------------------------------------------------- | -------------- | -------------------------------- |
| `variant`     | `'brand' \| 'gradient' \| 'warning' \| 'dark' \| 'subtle'`     | `'brand'`      | Banner color variant             |
| `position`    | `'top-fixed' \| 'top-sticky' \| 'inline' \| 'bottom-floating'` | `'top-sticky'` | Banner positioning               |
| `storageKey`  | `string`                                                       | `''`           | LocalStorage key for persistence |
| `dismissible` | `boolean`                                                      | `true`         | Show/hide dismiss button         |
| `showBadge`   | `boolean`                                                      | `false`        | Show badge label                 |
| `badgeText`   | `string`                                                       | `'Mới'`        | Badge text content               |
| `icon`        | `string`                                                       | `''`           | Icon name (from icon library)    |

### Outputs

| Output      | Type   | Description                               |
| ----------- | ------ | ----------------------------------------- |
| `onDismiss` | `void` | Emitted after dismiss animation completes |

### Content Projection

```html
<ol-banner>
  <!-- Default slot: Main content -->
  <span>Banner message here</span>

  <!-- Named slot: CTA button -->
  <button bannerCta>Action</button>
</ol-banner>
```

---

## Variants

### Brand (default)

```typescript
bg-brand-700 text-white
dark:bg-brand-800
```

### Gradient

```typescript
bg-gradient-to-r from-brand-600 to-purple-600 text-white
```

### Warning

```typescript
bg-amber-50 text-amber-900 border-amber-200
dark:bg-amber-950/40 dark:text-amber-100 dark:border-amber-900
```

### Dark

```typescript
bg-slate-900 text-white
dark:bg-slate-950
```

### Subtle

```typescript
bg-gray-50 text-gray-900 border-gray-200
dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700
```

---

## Positions

### top-fixed

Fixed at top of viewport, always visible when scrolling.

```typescript
fixed top-0 left-0 right-0 z-50
```

### top-sticky (default)

Sticks to top when scrolling.

```typescript
sticky top-0 z-40
```

### inline

Normal document flow.

```typescript
relative;
```

### bottom-floating

Fixed at bottom with rounded corners and shadow.

```typescript
fixed bottom-4 left-4 right-4 z-50 rounded-xl shadow-lg
max-w-screen-xl mx-auto
```

---

## LocalStorage Persistence

### Key Format

```typescript
`ol-banner-dismissed-${storageKey}`;
```

### Example

```html
<ol-banner storageKey="cookie-consent"> We use cookies... </ol-banner>
```

Dismissed state saved as:

```
localStorage: ol-banner-dismissed-cookie-consent = "true"
```

### Clear Dismissed State (for testing)

```typescript
localStorage.removeItem('ol-banner-dismissed-cookie-consent');
```

---

## Responsive Behavior

### Mobile (< 640px)

- Stack layout (column)
- Text size: `text-sm`
- Full-width buttons
- Vertical spacing: `gap-3`

### Desktop (≥ 640px)

- Horizontal layout (row)
- Text size: `text-base`
- Auto-width buttons
- Horizontal spacing: `gap-4`

---

## Accessibility

```html
role="banner" aria-live="polite" aria-label="Thông báo hệ thống"
```

Dismiss button:

```html
aria-label="Đóng banner" focus:ring-2 focus:ring-brand-500
```

---

## Real-world Examples

### Cookie Consent

```html
<ol-banner variant="dark" position="bottom-floating" storageKey="cookie-consent" icon="cookie">
  <span>Chúng tôi sử dụng cookies để cải thiện trải nghiệm</span>
  <button bannerCta class="btn btn-brand">Chấp nhận</button>
</ol-banner>
```

### App Update Available

```html
<ol-banner variant="gradient" icon="download" [showBadge]="true" badgeText="v2.0">
  <span>Phiên bản mới đã sẵn sàng!</span>
  <button bannerCta class="btn btn-white">Cập nhật</button>
</ol-banner>
```

### Flash Sale

```html
<ol-banner
  variant="warning"
  icon="clock"
  [showBadge]="true"
  badgeText="Hot"
  storageKey="flash-sale-2024-09"
>
  <span>Flash Sale - Giảm 50% trong 2 giờ!</span>
  <button bannerCta class="btn btn-warning">Mua ngay</button>
</ol-banner>
```

### System Maintenance (Non-dismissible)

```html
<ol-banner variant="subtle" position="top-fixed" icon="wrench" [dismissible]="false">
  Hệ thống đang bảo trì. Một số tính năng có thể bị gián đoạn.
</ol-banner>
```

---

## Styling Notes

- **Zero inline styles** - All styles via Tailwind classes
- **Dark mode** - Automatic dark mode support with `dark:` variants
- **Animations** - Smooth 300ms cubic-bezier transitions
- **Focus states** - Visible focus rings for keyboard navigation
- **Container** - Max-width container with responsive padding

---

## Testing

Unit tests coverage > 80%:

- ✅ Variant classes
- ✅ Position classes
- ✅ Dismiss functionality
- ✅ LocalStorage persistence
- ✅ Badge rendering
- ✅ Icon rendering
- ✅ Content projection
- ✅ Responsive classes
- ✅ ARIA attributes
- ✅ Animations

Run tests:

```bash
npm test -- ol-banner.component.spec
```

---

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Design System

Part of **Ôn Luyện Design System**  
Component #5: Banner  
Figma: `#248:16106`

**Related Components:**

- Alert (inline notifications)
- Toast (temporary notifications)
- Modal (dialogs)
