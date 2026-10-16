import { Component } from '@angular/core';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_accessibility_outline, solar_home_2_linear } from '@edmicro/olkit-icons/solar';

// ✅ Import trực tiếp từ barrel file nhờ tsconfig paths
/**
 * Test component để verify tree-shaking với shorthand syntax
 * Chỉ import 2 icons từ 13,890 icons
 */
@Component({
  selector: 'app-test-tree-shaking',
  standalone: true,
  imports: [OlIcon],
  providers: [provideOlIcons({ solar_accessibility_outline, solar_home_2_linear })],
  template: `
    <div class="p-4 space-y-4">
      <h2 class="text-xl font-bold">Tree-shaking Test</h2>
      <p>Nếu tree-shaking hoạt động, bundle chỉ chứa 2 icons này:</p>
      
      <div class="flex gap-4">
        <ol-icon name="solar_accessibility_outline" [size]="48" />
        <ol-icon name="solar_home_2_linear" [size]="48" />
      </div>
      
      <p class="text-sm text-gray-600">
        Kiểm tra bundle size trong DevTools → Network tab
      </p>
    </div>
  `
})
export class TestTreeShakingComponent {}

