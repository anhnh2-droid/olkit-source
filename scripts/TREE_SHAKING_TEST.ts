/**
 * Tree-shaking verification test
 * 
 * Để verify tree-shaking hoạt động, tạo một test project và so sánh bundle size:
 * 
 * Test 1: Import từ main entry point (OLD WAY - no tree-shaking)
 * ```typescript
 * import { OlButton } from '@edmicro/olkit';
 * ```
 * Expected: Bundle toàn bộ library (~1.9MB)
 * 
 * Test 2: Import từ secondary entry point (NEW WAY - with tree-shaking)
 * ```typescript
 * import { OlButton } from '@edmicro/olkit/button';
 * ```
 * Expected: Bundle chỉ button + tooltip + core (~50-100KB)
 * 
 * Commands:
 * 1. npm run build:lib
 * 2. Tạo test Angular app: ng new tree-shaking-test --minimal
 * 3. Install local package: npm install ../dist/olkit
 * 4. Tạo component sử dụng OlButton theo cả 2 cách
 * 5. Build production: ng build --configuration production
 * 6. So sánh bundle size trong dist/tree-shaking-test/
 */

// Test Case 1: Main entry point (no tree-shaking)
import { OlButton } from '@edmicro/olkit';

// Test Case 2: Secondary entry point (with tree-shaking)
import { OlButton as OlButtonSecondary } from '@edmicro/olkit/button';

console.log('Button from main:', OlButton);
console.log('Button from secondary:', OlButtonSecondary);
