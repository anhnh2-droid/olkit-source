#!/usr/bin/env node
/**
 * Tạo khung một trang (hoặc mảnh) mới của onluyenv4 — ĐÚNG chỗ, đúng bộ ba.
 *
 *   npm run new:onluyenv4 -- <feature> <tên>                 trang: features/<feature>/pages/<tên>/
 *   npm run new:onluyenv4 -- <feature> <tên> --parent <trang>   mảnh của 1 trang: pages/<trang>/<tên>/
 *   npm run new:onluyenv4 -- <feature> <tên> --shared          mảnh ≥ 2 trang: features/<feature>/components/<tên>/
 *
 * Sinh `<tên>.ts` (class PascalCase, selector `app-<tên>`, OnPush,
 * `templateUrl`), `<tên>.html`, `<tên>.spec.ts` (kiểm tạo được). Feature chưa
 * có thì sinh thêm `<feature>.routes.ts`.
 *
 * KHÔNG sửa `onluyenv4.routes.ts` hay `<feature>.routes.ts` đã có: route cấp
 * một phải chọn vai (`canMatch: [roleGuard([...])]`) — script chỉ in dòng
 * cần dán. Không ghi đè thư mục đã có. Chạy guard cấu trúc ở cuối.
 *
 * Luồng đầy đủ: `src/app/modules/onluyenv4/docs/structure.md` mục 7.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.env.ONLUYENV4_ROOT || 'src/app/modules/onluyenv4';
const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const v = args[i + 1];
  args.splice(i, v && !v.startsWith('--') ? 2 : 1);
  return v && !v.startsWith('--') ? v : true;
};
const parent = flag('--parent');
const shared = flag('--shared') === true;
const [feature, name] = args;

if (!feature || !name)
  fail('cách dùng: npm run new:onluyenv4 -- <feature> <tên> [--parent <trang> | --shared]');
for (const [label, v] of [
  ['feature', feature],
  ['tên', name],
  ['--parent', parent],
]) {
  if (v !== undefined && (typeof v !== 'string' || !KEBAB.test(v)))
    fail(`${label} phải là kebab-case tiếng Anh (vd. self-study, practice) — nhận "${v}"`);
}
if (parent && shared) fail('chọn một: --parent hoặc --shared');

const featureDir = path.join(ROOT, 'features', feature);
let dir;
if (shared) dir = path.join(featureDir, 'components', name);
else if (parent) {
  const parentDir = path.join(featureDir, 'pages', parent);
  if (!fs.existsSync(parentDir)) fail(`chưa có trang ${path.relative(ROOT, parentDir)}/`);
  dir = path.join(parentDir, name);
} else dir = path.join(featureDir, 'pages', name);
if (fs.existsSync(dir)) fail(`đã có ${path.relative(ROOT, dir)}/ — không ghi đè`);

const cls = name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const routesFile = path.join(featureDir, `${feature}.routes.ts`);
const isNewFeature = !fs.existsSync(routesFile);
const CONST = `${feature.replace(/-/g, '_').toUpperCase()}_ROUTES`;

fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(
  path.join(dir, `${name}.ts`),
  `import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * TODO: mô tả ${shared || parent ? 'mảnh' : 'trang'} — Figma node, tài liệu \`docs/pages/<slug>.md\`.
 */
@Component({
  selector: 'app-${name}',
  standalone: true,
  imports: [],
  templateUrl: './${name}.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ${cls} {}
`,
);
fs.writeFileSync(
  path.join(dir, `${name}.html`),
  `<section class="flex flex-col gap-4"></section>\n`,
);
fs.writeFileSync(
  path.join(dir, `${name}.spec.ts`),
  `import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ${cls} } from './${name}';

describe('${cls}', () => {
  it('đối chứng dương: tạo được component', () => {
    const fixture = TestBed.createComponent(${cls});
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });
});
`,
);
const created = [`${name}.ts`, `${name}.html`, `${name}.spec.ts`].map((f) =>
  path.relative(ROOT, path.join(dir, f)),
);

if (isNewFeature && !shared && !parent) {
  fs.writeFileSync(
    routesFile,
    `import { Routes } from '@angular/router';

/** Route của chức năng ${feature} — gắn ở \`onluyenv4.routes.ts\` bằng \`loadChildren\`. */
export const ${CONST}: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/${name}/${name}').then((m) => m.${cls}),
  },
];
`,
  );
  created.push(path.relative(ROOT, routesFile));
}

console.log('Đã tạo:');
for (const f of created) console.log(`  ${f}`);

if (shared || parent) {
  console.log(`\nDùng: import { ${cls} } ở trang cha, thêm vào \`imports\`, thẻ <app-${name} />.`);
} else if (isNewFeature) {
  console.log(`\nDán vào onluyenv4.routes.ts (trong children của MainLayout), chọn vai:
      {
        path: '${feature}',
        canMatch: [roleGuard([/* 'student' | 'teacher' | 'parent' */])],
        loadChildren: () =>
          import('./features/${feature}/${feature}.routes').then((m) => m.${CONST}),
      },
và thêm mục menu ở layouts/main-layout/sidebars/menus/nav-menus.ts nếu trang có trên menu.`);
} else {
  console.log(`\nDán vào features/${feature}/${feature}.routes.ts:
  {
    path: '${name}',
    loadComponent: () => import('./pages/${name}/${name}').then((m) => m.${cls}),
  },`);
}

console.log('');
try {
  execFileSync('node', [path.join(__dirname, 'check-onluyenv4-structure.js')], {
    stdio: 'inherit',
    env: { ...process.env, ONLUYENV4_ROOT: ROOT },
  });
} catch {
  process.exit(1);
}
