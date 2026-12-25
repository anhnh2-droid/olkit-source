# Hướng dẫn dùng Theme `tieu-hoc` / `thpt` & nâng cấp cho `cf-app`

## 1. Bật theme

Đặt thuộc tính `data-theme` trên `<html>` (kết hợp class `.dark` khi bật chế độ tối):

```html
<!-- Tiểu học (sáng / tối) -->
<html data-theme="tieu-hoc">
<html data-theme="tieu-hoc" class="dark">

<!-- THPT (sáng / tối) -->
<html data-theme="thpt">
<html data-theme="thpt" class="dark">
```

Các biến nền sáng được bọc bằng `:not(.dark)` nên không ghi đè `.dark`.

## 2. Bảng token `--ol-*`

| Token | Mặc định (`:root`) | `tieu-hoc` | Công dụng |
|---|---|---|---|
| `--ol-btn-min-h` | `auto` | `48px` | Chiều cao tối thiểu cho `ol-button` (cả desktop) |
| `--ol-pagination-size` | `2.25rem` (36px) | `44px` | Kích thước nút phân trang `ol-pagination` |
| `--ol-pagination-active-bg` | `var(--bg-brand)` | `#ffc022` | Nền nút trang hiện tại (`aria-current="page"`) |
| `--ol-pagination-active-color` | `#ffffff` | `#182c58` | Màu chữ nút trang hiện tại |
| `--ol-field-bg` | `var(--bg-secondary-medium)` | `var(--bg-primary)` (sáng) | Nền khung `ol-input` / `ol-select` |
| `--ol-field-border` | `var(--border-default-medium)` | `#b9c7e2` (sáng) | Viền khung `ol-input` / `ol-select` |

## 3. Ví dụ sử dụng các bổ sung mới

### `ol-button` với `popoverTarget`

```html
<ol-button [popoverTarget]="'user-menu'" color="secondary">
  <img src="avatar.png" class="w-5 h-5 rounded-full" alt="" />
  Tài khoản
</ol-button>
<div id="user-menu" popover>...</div>
```

### `ol-modal` với `mobileSheet` (breakpoint `max-md`, 767px) và `[modalHero]`

```html
<ol-modal [(isOpen)]="open" [mobileSheet]="true" title="Hoàn thành bài tập">
  <img modalHero src="/assets/mascot.png" class="mx-auto -mb-6 h-24" alt="" />
  <p>Chúc mừng em đã đạt 10 điểm!</p>
</ol-modal>
```

### `ol-app-nav` cỡ lớn (`size="lg"`, ô cao 48px)

```html
<ol-app-nav [config]="navConfig" [size]="isPrimary() ? 'lg' : 'base'" footerPlacement="bottom" />
```

### `ol-chart` không khung card & tắt nút phóng to

```html
<ol-chart type="bar" [categories]="cats" [series]="series" [bare]="true" [expandable]="false" />
```

### `ol-segmented` cỡ lớn (`size="lg"`) & dạng viên thuốc (`pill`)

```html
<ol-segmented [options]="tabs" [(value)]="tab" size="lg" [pill]="true" />
```
