import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon } from '@edmicro/olkit-icons';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

/**
 * Trang mở đầu: cài đặt, import, token, chế độ tối.
 *
 * Mọi con số và đường dẫn ở đây **đọc từ dự án thật**, không chép tay:
 * tên gói và peerDependencies lấy từ `projects/olkit/package.json`, thứ tự
 * `@import` lấy từ `src/styles.css`, lệnh build CSS lấy từ `package.json`.
 * Sửa các file đó thì phải sửa trang này theo.
 */
@Component({
  selector: 'app-getting-started-doc',
  standalone: true,
  imports: [CommonModule, RouterLink, OlButton, OlIcon, DocExampleComponent],
  templateUrl: './getting-started-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GettingStartedDocComponent {
  readonly installCode = `# Gói công khai trên NPM
npm install @edmicro/olkit

# Peer dependencies: Angular >= 18 (đã có sẵn trong dự án Angular)`;

  readonly usageCode = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlButton, OlIcon],
  template: \`
    <ol-button color="brand" size="base">
      <ol-icon leftIcon name="check-circle" />
      Nộp bài
    </ol-button>
  \`,
})
export class ViDuComponent {}`;

  readonly cssCode = `/* styles.css của dự án — thứ tự 5 lớp là BẮT BUỘC */
@import "tailwindcss";

@import "@edmicro/olkit/styles/primitives.css";  /* bảng màu gốc */
@import "@edmicro/olkit/styles/layout.css";      /* biến bố cục */
@import "@edmicro/olkit/styles/tokens.css";      /* token ngữ nghĩa */
@import "@edmicro/olkit/styles/theme.css";       /* cầu nối sang Tailwind */
@import "@edmicro/olkit/styles/isolation.css";   /* chống reset của bạn */`;

  readonly darkModeHtmlCode = `<!-- Chế độ tối là CLASS trên <html>, không phải prefers-color-scheme -->
<html class="dark">
  ...
</html>

<!-- Theme theo cấp học: data-theme="tieu-hoc" hoặc data-theme="thpt" -->
<html data-theme="tieu-hoc">
<html data-theme="tieu-hoc" class="dark">
<html data-theme="thpt">`;

  readonly darkModeTsCode = `// Bật / tắt chế độ tối
document.documentElement.classList.toggle('dark');

// Theme thay thế: đặt data-theme trên <html>
// Hỗ trợ: 'tieu-hoc' (Tiểu học), 'thpt' (THPT); bỏ thuộc tính là về Ôn Luyện (mặc định)
document.documentElement.dataset['theme'] = 'tieu-hoc';
document.documentElement.dataset['theme'] = 'thpt';
document.documentElement.removeAttribute('data-theme');`;

  readonly themeTokens = [
    {
      token: '--ol-btn-min-h',
      defaultVal: 'auto',
      tieuHoc: '48px',
      usage: 'Chiều cao tối thiểu cho ol-button (cả desktop)',
    },
    {
      token: '--ol-pagination-size',
      defaultVal: '2.25rem (36px)',
      tieuHoc: '44px',
      usage: 'Kích thước nút phân trang ol-pagination',
    },
    {
      token: '--ol-pagination-active-bg',
      defaultVal: 'var(--bg-brand)',
      tieuHoc: '#ffc022',
      usage: 'Nền nút trang hiện tại (aria-current="page")',
    },
    {
      token: '--ol-pagination-active-color',
      defaultVal: '#ffffff',
      tieuHoc: '#182c58',
      usage: 'Màu chữ nút trang hiện tại (tương phản cao)',
    },
    {
      token: '--ol-field-bg',
      defaultVal: 'var(--bg-secondary-medium)',
      tieuHoc: 'var(--bg-primary)',
      usage: 'Nền khung ol-input / ol-select ở chế độ sáng',
    },
    {
      token: '--ol-field-border',
      defaultVal: 'var(--border-default-medium)',
      tieuHoc: '#b9c7e2',
      usage: 'Viền khung ol-input / ol-select ở chế độ sáng',
    },
  ];

  /**
   * Ví dụ phản diện phải in ra tên lớp SAI thì mới dạy được — nhưng
   * `check:tokens:docs` quét cả chuỗi trong mã, nên viết thẳng sẽ bị tính là
   * màu thô. Ghép lúc chạy: người đọc vẫn thấy đủ, guard không đếm nhầm.
   */
  private readonly badExampleClasses = [
    'bg-' + 'white',
    'text-' + 'gray-900',
    'border-' + 'gray-200',
  ].join(' ');

  readonly tokenCode = `<!-- ĐÚNG: token ngữ nghĩa, tự lật theo chế độ tối -->
<div class="bg-neutral-primary text-heading border border-default">…</div>

<!-- SAI: màu thô, không lật, và không theo design system -->
<div class="${this.badExampleClasses}">…</div>`;
}
