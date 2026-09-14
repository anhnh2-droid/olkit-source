# Accordion Component

Component accordion với parent-child architecture, animations CSS, và đầy đủ accessibility support.

## Features

✅ **Standalone components** với Angular Signals  
✅ **Three variants**: bordered, flush, separated  
✅ **Single & Multiple mode**: Kiểm soát mở một hoặc nhiều items  
✅ **Two-way binding** với `[(isOpen)]`  
✅ **Disabled state** cho từng item  
✅ **Smooth CSS animations** (không dùng @angular/animations deprecated)  
✅ **Full keyboard navigation**: Arrow keys, Home, End  
✅ **ARIA compliant**: Đầy đủ attributes cho screen readers  
✅ **Dark mode support**  
✅ **Programmatic API**: open, close, toggle, openAll, closeAll

## Installation

```bash
npm install @edmicro/olkit
```

## Basic Usage

```typescript
import { Component } from '@angular/core';
import { OlAccordionComponent, OlAccordionItemComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [OlAccordionComponent, OlAccordionItemComponent],
  template: `
    <ol-accordion>
      <ol-accordion-item title="Chương 1"> Nội dung chương 1... </ol-accordion-item>

      <ol-accordion-item title="Chương 2"> Nội dung chương 2... </ol-accordion-item>
    </ol-accordion>
  `,
})
export class ExampleComponent {}
```

## API Reference

### OlAccordion (Parent)

#### Inputs

| Input      | Type                                   | Default      | Description                      |
| ---------- | -------------------------------------- | ------------ | -------------------------------- |
| `multiple` | `boolean`                              | `false`      | Cho phép mở nhiều items cùng lúc |
| `variant`  | `'bordered' \| 'flush' \| 'separated'` | `'bordered'` | Style variant                    |

#### Methods

| Method       | Parameters                    | Description            |
| ------------ | ----------------------------- | ---------------------- |
| `open()`     | `indexOrId: number \| string` | Mở một item            |
| `close()`    | `indexOrId: number \| string` | Đóng một item          |
| `toggle()`   | `indexOrId: number \| string` | Toggle một item        |
| `openAll()`  | -                             | Mở tất cả items        |
| `closeAll()` | -                             | Đóng tất cả items      |
| `getItem()`  | `indexOrId: number \| string` | Lấy reference của item |

### OlAccordionItem (Child)

#### Inputs

| Input      | Type      | Default        | Description                |
| ---------- | --------- | -------------- | -------------------------- |
| `title`    | `string`  | required       | Tiêu đề của accordion item |
| `disabled` | `boolean` | `false`        | Disable item               |
| `itemId`   | `string`  | auto-generated | ID tùy chỉnh               |

#### Model (Two-way Binding)

| Model    | Type      | Default | Description        |
| -------- | --------- | ------- | ------------------ |
| `isOpen` | `boolean` | `false` | Trạng thái mở/đóng |

#### Outputs

| Output   | Type   | Description             |
| -------- | ------ | ----------------------- |
| `opened` | `void` | Emit khi item được mở   |
| `closed` | `void` | Emit khi item được đóng |

#### Methods

| Method     | Description |
| ---------- | ----------- |
| `open()`   | Mở item     |
| `close()`  | Đóng item   |
| `toggle()` | Toggle item |

## Examples

### 1. Single Mode (Default)

Chỉ một item được mở tại một thời điểm:

```html
<ol-accordion>
  <ol-accordion-item title="Item 1">...</ol-accordion-item>
  <ol-accordion-item title="Item 2">...</ol-accordion-item>
  <ol-accordion-item title="Item 3">...</ol-accordion-item>
</ol-accordion>
```

### 2. Multiple Mode

Cho phép mở nhiều items cùng lúc:

```html
<ol-accordion [multiple]="true">
  <ol-accordion-item title="FAQ 1">...</ol-accordion-item>
  <ol-accordion-item title="FAQ 2">...</ol-accordion-item>
</ol-accordion>
```

### 3. Variants

**Bordered (Default):**

```html
<ol-accordion variant="bordered">
  <!-- Items -->
</ol-accordion>
```

**Flush (No outer border):**

```html
<ol-accordion variant="flush">
  <!-- Items -->
</ol-accordion>
```

**Separated (Items with spacing):**

```html
<ol-accordion variant="separated">
  <!-- Items -->
</ol-accordion>
```

### 4. Disabled Items

```html
<ol-accordion>
  <ol-accordion-item title="Available">...</ol-accordion-item>
  <ol-accordion-item title="Coming Soon" [disabled]="true"> ... </ol-accordion-item>
</ol-accordion>
```

### 5. Two-way Binding

```typescript
export class MyComponent {
  itemOpen = true;
}
```

```html
<ol-accordion [multiple]="true">
  <ol-accordion-item title="Controlled Item" [(isOpen)]="itemOpen"> ... </ol-accordion-item>
</ol-accordion>

<button (click)="itemOpen = !itemOpen">Toggle from outside</button>
```

### 6. Programmatic Control

```typescript
@Component({
  template: `
    <ol-accordion #accordion>
      <ol-accordion-item title="Item 1">...</ol-accordion-item>
      <ol-accordion-item title="Item 2">...</ol-accordion-item>
    </ol-accordion>

    <button (click)="accordion.open(0)">Open First</button>
    <button (click)="accordion.openAll()">Open All</button>
    <button (click)="accordion.closeAll()">Close All</button>
  `,
})
export class MyComponent {}
```

### 7. Event Handling

```html
<ol-accordion>
  <ol-accordion-item title="Item" (opened)="onOpened()" (closed)="onClosed()">
    ...
  </ol-accordion-item>
</ol-accordion>
```

```typescript
onOpened() {
  console.log('Item opened');
}

onClosed() {
  console.log('Item closed');
}
```

## Keyboard Navigation

| Key               | Action                     |
| ----------------- | -------------------------- |
| `Space` / `Enter` | Toggle focused item        |
| `ArrowDown`       | Focus next item header     |
| `ArrowUp`         | Focus previous item header |
| `Home`            | Focus first item header    |
| `End`             | Focus last item header     |

## Accessibility

- ✅ Full ARIA support
- ✅ `aria-expanded` trên header buttons
- ✅ `aria-controls` liên kết header với content
- ✅ `role="region"` trên content panels
- ✅ `aria-labelledby` liên kết content với header
- ✅ `aria-disabled` cho disabled items
- ✅ Keyboard navigation compliant
- ✅ Screen reader friendly

## Styling

Component sử dụng Tailwind CSS. Các variants:

### Bordered

- Border và rounded corners
- Dividers giữa items
- Overflow hidden

### Flush

- Không có outer border
- Chỉ có dividers
- Flat appearance

### Separated

- Mỗi item là một card riêng
- Spacing giữa items
- Shadow và border cho mỗi item

### Dark Mode

Tất cả variants đều support dark mode tự động:

- Background colors
- Border colors
- Text colors
- Hover states

## Animation

Sử dụng CSS Grid animation cho smooth expand/collapse:

- Duration: 300ms
- Timing: cubic-bezier(0.4, 0, 0.2, 1)
- Animates: height và opacity
- Không dùng @angular/animations (deprecated trong v22)

## Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers

## Testing

Component có > 80% test coverage với:

- Unit tests cho parent component
- Unit tests cho child component
- Integration tests cho parent-child communication
- Keyboard navigation tests
- Accessibility tests

Run tests:

```bash
npm test
```

## Design System

Component này thuộc **Ôn Luyện Design System**.

Figma Specs: `#3282:18777`

## License

MIT © EDMICRO
