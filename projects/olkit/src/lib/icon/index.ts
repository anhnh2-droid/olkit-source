export * from './icon.component';
export * from './icon.service';
// icons.registry (1 MB) import tĩnh 9.894 symbol từ collections/ (12,3 MB).
// Không ai tiêu thụ ICONS_REGISTRY: service nạp qua await import('./registries/*').
// export * from './icons.registry';
// icon-metadata (2,4 MB, 10.860 mục) chỉ phục vụ docs; docs app đọc catalog.json
// từ assets chứ không import file này.
// export * from './icon-metadata';
