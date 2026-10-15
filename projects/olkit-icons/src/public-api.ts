/*
 * Public API Surface of @edmicro/olkit-icons
 * Ôn Luyện Icon System for Angular
 */

// Icon Component & Service
export * from './lib/icon';
export { provideOlIcons, provideOlIconsByName, appIconsProvider } from './lib/icon/icon.service';

// Icon Shape & Stack
export * from './lib/icon-shape/icon-shape.component';
export * from './lib/icon-stack/icon-stack.component';

// 🚫 KHÔNG export * barrel files ở đây vì sẽ pollute namespace với 13k+ tên
// User import trực tiếp từ subpath (nhờ tsconfig paths):
//   import { solar_home_2_linear } from '@edmicro/olkit-icons/solar';
//   provideOlIcons({ solar_home_2_linear })  // ✅ Shorthand syntax!
// Tree-shaking hoạt động vì có lệnh import trực tiếp từ barrel file
