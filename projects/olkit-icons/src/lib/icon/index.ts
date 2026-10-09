export * from './icon.component';
export * from './icon.service';

// Không xuất icons.registry / icon-metadata: cả hai đã xoá.
// SVG nạp qua await import('./registries/{olkit,solar,mynaui}.registry') trong
// OlIconService, nên collections/ (12 MB) nằm ở chunk lazy, không vào bundle chính.
// Danh mục icon cho docs đọc từ src/assets/iconify/<bộ>/catalog.json.
