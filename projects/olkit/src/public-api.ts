/*
 * Public API Surface of @edmicro/olkit
 * Ôn Luyện Design System for Angular
 */

// 1. Accordion
export * from './lib/accordion';

// 2. Alert
export * from './lib/alert';

// 3. Avatar
export * from './lib/command/command.component';
export * from './lib/scroll-area/scroll-area.component';
export * from './lib/scrollspy/scrollspy.component';
export * from './lib/alert-dialog/alert-dialog.component';
export * from './lib/separator/separator.component';
export * from './lib/aspect-ratio/aspect-ratio.component';
export * from './lib/empty/empty.component';
export * from './lib/avatar/avatar.component';
export * from './lib/avatar/avatar-group.component';

// 4. Badge
export * from './lib/badge/badge.component';

// 5. Banner
export * from './lib/banner';

// 6. Breadcrumb
export * from './lib/breadcrumb/breadcrumb.component';
export * from './lib/breadcrumb/breadcrumb-item.component';

// 7. Button & Download App Button
export * from './lib/button/button.component';
export * from './lib/button/download-app-button.component';

// 8. Button Group
export * from './lib/button-group/button-group.component';

// 9. Card
export * from './lib/card/card.component';

// 10. Carousel
export * from './lib/carousel/carousel.component';
export * from './lib/carousel/carousel-slide.component';

// 11. Clipboard
export * from './lib/clipboard/clipboard.component';

// 12. Collapse
export * from './lib/collapse/collapse.component';

// 13. Datepicker
export * from './lib/datepicker';

// 14. Drawer
export * from './lib/drawer/drawer.component';
export * from './lib/drawer/drawer-header.component';
export * from './lib/drawer/drawer-footer.component';

// 15. Dropdown
export * from './lib/dropdown/dropdown.component';
export * from './lib/dropdown/dropdown-item.component';
export * from './lib/dropdown/dropdown-header.component';
export * from './lib/dropdown/dropdown-search.component';
export * from './lib/dropdown/dropdown-state.component';

// 16. Footer
export * from './lib/footer/footer.component';
export * from './lib/frame/frame.component';

// 17. Forms
/**
 * Bảng chuẩn kích thước họ form — chiều cao, đệm ngang, cỡ chữ theo bốn cỡ
 * `sm | base | lg | xl`.
 *
 * Export vì người dùng thư viện cần `FieldSize` để khai biến cỡ dùng chung
 * cho nhiều ô cùng lúc, và cần `FIELD_HEIGHT` khi tự dựng một ô nhập phải
 * cao bằng các ô olkit đặt cạnh. Trước đây nó chỉ dùng nội bộ nên không ai
 * ngoài thư viện chạm tới được.
 */
export * from './lib/forms/shared/field-tokens';
export * from './lib/forms/label/label.component';
export * from './lib/forms/helper/helper.component';
export * from './lib/forms/checkbox-radio-form/checkbox-radio-form.component';
export * from './lib/forms/checkbox-radio-group/checkbox-radio-group.component';
export * from './lib/forms/input/input.component';
export * from './lib/forms/textarea/textarea.component';
export * from './lib/forms/select/select.component';
export * from './lib/forms/checkbox/checkbox.component';
export * from './lib/forms/radio/radio.component';
export * from './lib/forms/toggle/toggle.component';
export * from './lib/forms/toggle-input/toggle-input.component';
export * from './lib/forms/toggle-group/toggle-group.component';
export * from './lib/forms/segmented/segmented.component';
export * from './lib/forms/file-input/file-input.component';
export * from './lib/forms/file-upload/file-kind';
export * from './lib/forms/file-upload/file-item.component';
export * from './lib/forms/file-upload/file-dropzone.component';
export * from './lib/forms/file-upload/file-upload.component';
export * from './lib/image-preview/image-preview.component';
export * from './lib/forms/range/range.component';
export * from './lib/forms/input-counter/input-counter.component';
export * from './lib/forms/otp-input/otp-input.component';
export * from './lib/forms/tag-input/tag-input.component';
export * from './lib/forms/rich-text-editor/rich-text-editor.component';
export * from './lib/forms/timepicker/timepicker.component';
export * from './lib/forms/autocomplete/autocomplete.component';

// 18. Kbd
export * from './lib/kbd/kbd.component';

// 19. List Group
export * from './lib/list-group/list-group.component';
export * from './lib/list-group/list-group-item.component';
export * from './lib/logo/logo.component';
export * from './lib/logo/logo.art';

// 20. Modal
export * from './lib/modal/modal.component';
export * from './lib/modal/modal-header.component';
export * from './lib/modal/modal-footer.component';

// 21. Navbar
export * from './lib/navbar/navbar.component';
export * from './lib/navbar/navbar-item.component';
export * from './lib/navbar/nav-dropdown.component';
export * from './lib/menubar/menubar.component';

// 22. Pagination
export * from './lib/pagination/pagination.component';

// 23. Popover
export * from './lib/popover/popover.component';
export * from './lib/popover/popover-content.component';

// 24. Progress
export * from './lib/progress/progress.component';
export * from './lib/progress/progress-bar.service';
export * from './lib/progress/progress-bar-top.component';
export * from './lib/progress/loading-overlay.component';

// 25. Rating
export * from './lib/rating/rating.component';
export * from './lib/resizable/resizable.component';

// 26. Sidebar
export * from './lib/app-nav/app-nav.component';
export * from './lib/app-nav/app-nav.types';
export * from './lib/app-nav/app-nav-templates';
export * from './lib/app-header/app-header.component';
export * from './lib/app-header/app-header-templates';
export * from './lib/app-header/app-header.types';
export * from './lib/pattern/pattern.component';
export * from './lib/sidebar/sidebar.component';
export * from './lib/sidebar/sidebar-item.component';
export * from './lib/sidebar/sidebar-group.component';
export * from './lib/sidebar/sidebar-submenu.component';

// 27. Skeleton
export * from './lib/skeleton';

// 28. Speed Dial
export * from './lib/speed-dial';

// 29. Spinner
export * from './lib/spinner';

// 30. Table
export * from './lib/table/table.component';
export * from './lib/table/table-row.component';
export * from './lib/table/table-loading.component';

// 31. Tabs
export * from './lib/tabs/tabs.component';
export * from './lib/tabs/tab-item.component';

// 32. Timeline
export * from './lib/timeline/timeline.component';
export * from './lib/timeline/timeline-item.component';

// 33. Toast
export * from './lib/toast';

// 34. Tooltip
export * from './lib/tooltip';

// 35. Icon & Vector Asset System
// Icons đã được tách sang @edmicro/olkit-icons
// export * from './lib/icon';
// export { provideOlIconsByName } from './lib/icon/icon.service';
// export * from './lib/icon-shape/icon-shape.component';
// export * from './lib/icon-stack/icon-stack.component';
export * from './lib/item/item.component';

// 36. Bottom Navigation
export * from './lib/bottom-nav/bottom-nav.component';
export * from './lib/bottom-nav/bottom-nav-item.component';

// 37. Stepper
export * from './lib/stepper/stepper.component';
export * from './lib/stepper/step-item.component';

// 38. Tree View
export * from './lib/tree/tree.component';
export * from './lib/tree/tree-node.component';
export * from './lib/tree/tree.types';

// 39. Chart
export * from './lib/chart/chart.component';
export * from './lib/chart/chart.types';

// 40. Chat Bubble
export * from './lib/chat-bubble/chat-bubble.component';
export * from './lib/chat-bubble/chat-container.component';

// 41. Device Mockup
export * from './lib/device-mockup/device-mockup.component';

// 42. Gallery
export * from './lib/gallery/gallery.component';
export * from './lib/gallery/gallery-item.component';

// 43. Jumbotron
export * from './lib/jumbotron/jumbotron.component';

// 44. Hạ tầng dùng chung — trước đây không export nên ol-backdrop,
// OlFocusTrapService và OlPositioningService không dùng được từ ngoài.
export * from './lib/shared';
