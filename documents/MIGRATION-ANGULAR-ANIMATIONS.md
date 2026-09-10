# Migration Plan: @angular/animations → animate.enter/leave

**Ngày tạo:** 2026-09-10  
**Phiên bản Angular:** 22  
**Lý do:** `@angular/animations` đã deprecated từ Angular 20.2 và sẽ bị xóa trong Angular 23

---

## 📊 Tổng quan hiện trạng

### Components cần migrate (7 components)

| Component | File Path | Animation Type | Complexity |
|-----------|-----------|----------------|------------|
| **BackdropComponent** | `projects/olkit/src/lib/shared/overlay/backdrop.component.ts` | fade in/out | Đơn giản |
| **OlBannerComponent** | `projects/olkit/src/lib/banner/ol-banner.component.ts` | slide down | Đơn giản |
| **OlAlertComponent** | `projects/olkit/src/lib/alert/ol-alert.component.ts` | fade out | Đơn giản |
| **OlToastComponent** | `projects/olkit/src/lib/toast/ol-toast.component.ts` | slide in from right | Trung bình |
| **OlSpeedDialComponent** | `projects/olkit/src/lib/speed-dial/speed-dial.component.ts` | menu scale | Trung bình |
| **OlTooltipComponent** | `projects/olkit/src/lib/tooltip/ol-tooltip.component.ts` | fade in | Đơn giản |
| **DropdownComponent** | `projects/olkit/src/lib/dropdown/dropdown.component.ts` | Không có animation | N/A |

### Utility file cần refactor

| File | LOC | Mô tả | Action Required |
|------|-----|-------|-----------------|
| **animation.utils.ts** | 337 | Animation helper functions (trigger, transition, style, animate) | Refactor thành CSS utility classes |

---

## 🎯 Chi tiết Animation cần migrate

### 1. BackdropComponent
**Animation hiện tại:**
```typescript
trigger('fadeInOut', [
  transition(':enter', [
    style({ opacity: 0 }),
    animate('300ms ease-out', style({ opacity: '*' })),
  ]),
  transition(':leave', [
    animate('300ms ease-in', style({ opacity: 0 })),
  ]),
])
```

**CSS mới:**
```css
.fade-in { animation: fadeIn 300ms ease-out forwards; }
.fade-out { opacity: 0; transition: opacity 300ms ease-in; }

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

---

### 2. OlBannerComponent
**Animation hiện tại:**
```typescript
trigger('slideDown', [
  transition(':enter', [
    style({ transform: 'translateY(-100%)', opacity: 0 }),
    animate('300ms cubic-bezier(0.4, 0, 0.2, 1)', 
            style({ transform: 'translateY(0)', opacity: 1 })),
  ]),
  transition(':leave', [
    animate('300ms cubic-bezier(0.4, 0, 0.6, 1)', 
            style({ transform: 'translateY(-100%)', opacity: 0 })),
  ]),
])
```

**CSS mới:**
```css
.slide-down-enter { animation: slideDown 300ms cubic-bezier(0.4, 0, 0.2, 1) forwards; }
.slide-down-leave {
  opacity: 0;
  transform: translateY(-100%);
  transition: all 300ms cubic-bezier(0.4, 0, 0.6, 1);
}

@keyframes slideDown {
  from { transform: translateY(-100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
```

---

### 3. OlAlertComponent
**Animation hiện tại:**
```typescript
trigger('fadeOut', [
  transition(':leave', [
    animate('300ms ease-out', 
            style({ opacity: 0, transform: 'translateY(-8px)' })),
  ]),
])
```

**CSS mới:**
```css
.alert-fade-out {
  opacity: 0;
  transform: translateY(-8px);
  transition: all 300ms ease-out;
}
```

---

### 4. OlToastComponent
**Animation hiện tại:**
```typescript
trigger('slideIn', [
  transition(':enter', [
    style({ transform: 'translateX(100%)', opacity: 0 }),
    animate('300ms cubic-bezier(0.4, 0, 0.2, 1)', 
            style({ transform: 'translateX(0)', opacity: 1 })),
  ]),
  transition(':leave', [
    animate('200ms cubic-bezier(0.4, 0, 0.6, 1)', 
            style({ transform: 'translateX(100%)', opacity: 0 })),
  ]),
])
```

**CSS mới:**
```css
.toast-slide-enter { animation: toastSlideIn 300ms cubic-bezier(0.4, 0, 0.2, 1) forwards; }
.toast-slide-leave {
  opacity: 0;
  transform: translateX(100%);
  transition: all 200ms cubic-bezier(0.4, 0, 0.6, 1);
}

@keyframes toastSlideIn {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}
```

---

### 5. OlSpeedDialComponent
**Animation hiện tại:**
```typescript
trigger('menuAnimation', [
  transition(':enter', [
    style({ opacity: 0, transform: 'scale(0.85)' }),
    animate('150ms cubic-bezier(0, 0, 0.2, 1)', 
            style({ opacity: 1, transform: 'scale(1)' })),
  ]),
  transition(':leave', [
    animate('100ms cubic-bezier(0.4, 0, 1, 1)', 
            style({ opacity: 0, transform: 'scale(0.85)' })),
  ]),
])
```

**CSS mới:**
```css
.menu-scale-enter { animation: menuScaleIn 150ms cubic-bezier(0, 0, 0.2, 1) forwards; }
.menu-scale-leave {
  opacity: 0;
  transform: scale(0.85);
  transition: all 100ms cubic-bezier(0.4, 0, 1, 1);
}

@keyframes menuScaleIn {
  from { opacity: 0; transform: scale(0.85); }
  to { opacity: 1; transform: scale(1); }
}
```

---

### 6. OlTooltipComponent
**Animation hiện tại:**
```typescript
fadeIn(150) // from animation.utils.ts
// Equivalent to:
trigger('fadeIn', [
  transition(':enter', [
    style({ opacity: 0 }),
    animate('150ms ease-out', style({ opacity: 1 })),
  ]),
])
```

**CSS mới:**
```css
.tooltip-fade-enter { animation: fadeIn 150ms ease-out forwards; }
```

---

## 🔧 animation.utils.ts - Functions cần migrate

File này chứa 337 dòng helper functions. Cần refactor thành CSS utility classes:

### Functions hiện có:
1. `fadeIn()` → `.fade-in`
2. `fadeOut()` → `.fade-out`
3. `slideInUp()` → `.slide-in-up`
4. `slideInDown()` → `.slide-in-down`
5. `slideInLeft()` → `.slide-in-left`
6. `slideInRight()` → `.slide-in-right`
7. `scaleIn()` → `.scale-in`
8. `scaleOut()` → `.scale-out`
9. `fadeScaleAnimation` → `.fade-scale-enter` / `.fade-scale-leave`
10. `slideFade()` → `.slide-fade-{direction}`
11. `staggerChildren()` → CSS animation-delay utilities
12. `rotateAnimation` → `.rotate`
13. `expandCollapseAnimation` → `.expand-enter` / `.collapse-leave`
14. `backdropAnimation` → `.backdrop-enter` / `.backdrop-leave`

### Constants:
- `timingFunctions` → CSS custom properties
- `durations` → CSS custom properties

---

## 📝 Kế hoạch thực hiện (10 bước)

### ✅ Task 1: Tạo file CSS animations
**File:** `projects/olkit/src/lib/shared/styles/animations.css`
- Tạo tất cả @keyframes animations
- Tạo CSS utility classes
- Định nghĩa CSS custom properties cho timing và duration

### ✅ Task 2: Migrate BackdropComponent
- Xóa `animations: [fadeInOut]`
- Thêm `animate.enter="fade-in"` và `animate.leave="fade-out"`
- Xóa import `@angular/animations`

### ✅ Task 3: Migrate OlBannerComponent
- Xóa `animations: [slideDown]`
- Thêm `animate.enter="slide-down-enter"` và `animate.leave="slide-down-leave"`
- Xóa trigger definition

### ✅ Task 4: Migrate OlAlertComponent
- Xóa `animations: [fadeOut]`
- Thêm `animate.leave="alert-fade-out"`
- Update dismiss logic nếu cần

### ✅ Task 5: Migrate OlToastComponent
- Xóa `animations: [slideIn]`
- Thêm `animate.enter="toast-slide-enter"` và `animate.leave="toast-slide-leave"`
- Verify progress bar animation không bị ảnh hưởng

### ✅ Task 6: Migrate OlSpeedDialComponent
- Xóa `animations: [menuAnimation]`
- Thêm `animate.enter="menu-scale-enter"` và `animate.leave="menu-scale-leave"`
- Test hover và click triggers

### ✅ Task 7: Migrate OlTooltipComponent
- Xóa `animations: [fadeIn(150)]`
- Thêm `animate.enter="tooltip-fade-enter"`
- Xóa import animation.utils

### ✅ Task 8: Refactor animation.utils.ts
- Chuyển tất cả functions thành CSS classes
- Document migration guide
- Mark file as deprecated hoặc xóa hoàn toàn

### ✅ Task 9: Xóa @angular/animations imports
- Search toàn bộ dự án: `from '@angular/animations'`
- Xóa tất cả unused imports
- Xóa `provideAnimations()` nếu có trong app config

### ✅ Task 10: Test và verify
- Visual regression testing cho tất cả components
- Verify animation timing giống như cũ
- Test dark mode compatibility
- Test browser compatibility (Chrome, Firefox, Safari, Edge)
- Verify animation với screen readers (accessibility)

---

## 🎨 CSS Architecture

### File structure mới:
```
projects/olkit/src/lib/shared/styles/
├── animations.css           # Core animation classes
├── animations-vars.css      # CSS custom properties
└── animations-utils.css     # Helper utilities
```

### CSS Variables:
```css
:root {
  /* Durations */
  --anim-duration-fast: 150ms;
  --anim-duration-normal: 300ms;
  --anim-duration-slow: 500ms;
  
  /* Timing functions */
  --anim-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --anim-ease-out: cubic-bezier(0, 0, 0.2, 1);
  --anim-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --anim-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

---

## ⚠️ Breaking Changes & Migration Notes

### Không có breaking changes cho user API
- Component APIs giữ nguyên (inputs, outputs)
- Animation timing và easing giữ nguyên
- Visual behavior giữ nguyên

### Internal changes:
- Xóa `@angular/animations` dependency
- Animation logic chuyển từ TypeScript sang CSS
- Animation utils deprecated

### Performance improvements:
- Bundle size giảm ~30KB (gzipped)
- Animation sử dụng GPU acceleration
- Không cần Angular animation engine runtime

---

## 📚 References

- [Angular Animation Migration Guide](https://angular.dev/guide/animations/migration)
- [animate.enter/leave Documentation](https://angular.dev/guide/animations)
- [CSS Animations Guide](https://angular.dev/guide/animations/css)
- [Angular 20.2 Deprecation Announcement](https://www.npmjs.com/package/@angular/animations)

---

## ✅ Checklist tổng hợp

- [ ] Task 1: Tạo file CSS animations
- [ ] Task 2: Migrate BackdropComponent
- [ ] Task 3: Migrate OlBannerComponent
- [ ] Task 4: Migrate OlAlertComponent
- [ ] Task 5: Migrate OlToastComponent
- [ ] Task 6: Migrate OlSpeedDialComponent
- [ ] Task 7: Migrate OlTooltipComponent
- [ ] Task 8: Refactor animation.utils.ts
- [ ] Task 9: Xóa @angular/animations imports
- [ ] Task 10: Test và verify
- [ ] Update documentation
- [ ] Code review
- [ ] Merge to main branch

---

**Người thực hiện:** [Tên người thực hiện]  
**Ngày hoàn thành dự kiến:** [Ngày dự kiến]  
**Ngày hoàn thành thực tế:** [Ngày thực tế]
