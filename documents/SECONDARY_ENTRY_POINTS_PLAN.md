# Secondary Entry Points - Implementation Plan

## Mục tiêu
Cho phép tree-shaking bằng cách tách components thành các entry points riêng biệt.

## Nhóm Components theo Category

### 1. Basic Components (Thường dùng nhất)
- **button** - OlButton, OlDownloadAppButton
- **badge** - OlBadge
- **avatar** - OlAvatar, OlAvatarGroup
- **card** - OlCard
- **alert** - OlAlert
- **spinner** - OlSpinner
- **skeleton** - OlSkeleton

### 2. Form Components
- **input** - OlInput
- **textarea** - OlTextarea
- **select** - OlSelect
- **checkbox** - OlCheckbox
- **radio** - OlRadio
- **toggle** - OlToggle, OlToggleInput
- **range** - OlRange
- **file-input** - OlFileInput
- **file-upload** - OlFileUpload, OlFileItem, OlFileDropzone
- **autocomplete** - OlAutocomplete
- **datepicker** - OlDatepicker, OlDateRangePicker
- **timepicker** - OlTimepicker
- **otp-input** - OlOtpInput
- **tag-input** - OlTagInput
- **rich-text-editor** - OlRichTextEditor
- **input-counter** - OlInputCounter
- **segmented** - OlSegmented
- **toggle-group** - OlToggleGroup

### 3. Form Support
- **label** - OlLabel
- **helper** - OlHelper
- **checkbox-radio-form** - OlCheckboxRadioForm
- **checkbox-radio-group** - OlCheckboxRadioGroup
- **field-tokens** - FieldSize, FIELD_HEIGHT (shared constants)

### 4. Navigation Components
- **navbar** - OlNavbar, OlNavbarItem, OlNavDropdown
- **sidebar** - OlSidebar, OlSidebarItem, OlSidebarSubmenu, OlSidebarGroup
- **breadcrumb** - OlBreadcrumb, OlBreadcrumbItem
- **tabs** - OlTabs, OlTabItem
- **stepper** - OlStepper, OlStepItem
- **bottom-nav** - OlBottomNav, OlBottomNavItem
- **pagination** - OlPagination
- **menubar** - OlMenubar

### 5. Overlay Components
- **modal** - OlModal, OlModalHeader, OlModalFooter
- **drawer** - OlDrawer, OlDrawerHeader, OlDrawerFooter
- **dropdown** - OlDropdown, OlDropdownItem, OlDropdownHeader, OlDropdownSearch, OlDropdownState
- **popover** - OlPopover, OlPopoverContent
- **tooltip** - OlTooltip (directive)
- **alert-dialog** - OlAlertDialog

### 6. Display Components
- **table** - OlTable, OlTableRow, OlTableLoading
- **list-group** - OlListGroup, OlListGroupItem
- **timeline** - OlTimeline, OlTimelineItem
- **accordion** - OlAccordion, OlAccordionItem
- **collapse** - OlCollapse
- **carousel** - OlCarousel, OlCarouselSlide
- **gallery** - OlGallery, OlGalleryItem
- **chart** - OlChart
- **empty** - OlEmpty
- **progress** - OlProgress, OlProgressBar, OlProgressBarTop, OlLoadingOverlay

### 7. Feedback Components
- **toast** - OlToast, OlToastService, OlToastContainer
- **banner** - OlBanner

### 8. Layout Components
- **footer** - OlFooter
- **jumbotron** - OlJumbotron
- **frame** - OlFrame
- **separator** - OlSeparator
- **aspect-ratio** - OlAspectRatio
- **scroll-area** - OlScrollArea
- **pattern** - OlPattern
- **resizable** - OlResizable

### 9. Advanced Components
- **app-header** - OlAppHeader
- **app-nav** - OlAppNav
- **logo** - OlLogo
- **image-preview** - OlImagePreview
- **device-mockup** - OlDeviceMockup
- **command** - OlCommand
- **scrollspy** - OlScrollspy
- **speed-dial** - OlSpeedDial, OlSpeedDialItem
- **rating** - OlRating
- **kbd** - OlKbd
- **clipboard** - OlClipboard
- **chat-bubble** - OlChatBubble, OlChatContainer
- **item** - OlItem

### 10. Button Variants
- **button-group** - OlButtonGroup

## Chiến lược Implementation

### Phase 1: Setup cơ bản (Components thường dùng)
Tạo secondary entry points cho top 10 components:
1. button
2. input
3. select
4. checkbox
5. radio
6. modal
7. table
8. dropdown
9. card
10. badge

### Phase 2: Form components đầy đủ
Tạo entry points cho tất cả form-related components.

### Phase 3: Navigation & Display
Tạo entry points cho navigation và display components.

### Phase 4: Advanced & Layout
Hoàn thiện các components còn lại.

## Cấu trúc mỗi secondary entry point

```
projects/olkit/button/
├── public-api.ts           # export * from '../src/lib/button/button.component'
└── ng-package.json         # config cho secondary entry
```

### Template ng-package.json cho secondary entry:
```json
{
  "$schema": "../../../node_modules/ng-packagr/ng-package.schema.json",
  "lib": {
    "entryFile": "public-api.ts"
  }
}
```

### Template public-api.ts:
```typescript
/**
 * Secondary entry point for @edmicro/olkit/button
 */
export * from '../src/lib/button/button.component';
export * from '../src/lib/button/download-app-button.component';
```

## Backward Compatibility

Main entry point (`projects/olkit/src/public-api.ts`) vẫn giữ nguyên, re-export tất cả:
```typescript
/**
 * @deprecated Import from specific entry points for better tree-shaking
 * Example: import { OlButton } from '@edmicro/olkit/button';
 */
export * from './lib/button/button.component';
```

## Expected bundle size improvements

| Usage | Current | After refactor | Reduction |
|-------|---------|----------------|-----------|
| 1 component | 1.9MB | ~50KB | 97% |
| 5 components | 1.9MB | ~150KB | 92% |
| 10 components | 1.9MB | ~300KB | 84% |
| 20 components | 1.9MB | ~600KB | 68% |
| All components | 1.9MB | 1.9MB | 0% |

## Testing Strategy

1. Build library với ng-packagr
2. Test import từ secondary entry points
3. Verify exports đúng với TypeScript
4. Bundle size analysis với webpack-bundle-analyzer
5. Test backward compatibility với main entry point
