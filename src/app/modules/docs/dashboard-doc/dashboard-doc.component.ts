import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../../../../projects/olkit/src/lib/icon/icon.component';

export interface ComponentCard {
  name: string;
  path: string;
  description: string;
  badge?: string;
  icon: string;
  category: string;
}

@Component({
  selector: 'app-dashboard-doc',
  standalone: true,
  imports: [CommonModule, RouterLink, IconComponent],
  templateUrl: './dashboard-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardDocComponent {
  readonly stats = [
    { label: 'UI Components', value: '21+', desc: 'Accessible & standalone' },
    { label: 'Design Tokens', value: '150+', desc: 'Mapped to Figma Variables' },
    { label: 'Theme Modes', value: '5 Presets', desc: 'Default, Minimal, Enterprise, ...' },
    { label: 'Tech Stack', value: 'NG 22 + TW 4', desc: 'Modern reactive signals' },
  ];

  readonly categories = [
    { id: 'all', name: 'All Components' },
    { id: 'primitives', name: 'General & Primitives' },
    { id: 'navigation', name: 'Navigation' },
    { id: 'feedback', name: 'Feedback & Status' },
    { id: 'overlay', name: 'Overlays & Popups' },
    { id: 'forms', name: 'Form Inputs' },
  ];

  selectedCategory = 'all';

  readonly components: ComponentCard[] = [
    {
      name: 'Buttons',
      path: '/buttons',
      description: 'Solid, outline, soft, ghost & size variants with full state styling.',
      badge: 'Core',
      icon: 'plus-circle',
      category: 'primitives',
    },
    {
      name: 'Button Group',
      path: '/button-group',
      description: 'Group multiple related buttons together seamlessly.',
      icon: 'users-group-two-rounded',
      category: 'primitives',
    },
    {
      name: 'Badge',
      path: '/badge',
      description: 'Pill and square badges for counts, tags and status indicators.',
      badge: 'Updated',
      icon: 'medal-star',
      category: 'primitives',
    },
    {
      name: 'Avatar',
      path: '/avatar',
      description: 'Image, placeholder, initials, online status indicator and avatar groups.',
      icon: 'user-circle',
      category: 'primitives',
    },
    {
      name: 'Card',
      path: '/card',
      description: 'Flexible content container with header, body, footer and hover effects.',
      icon: 'case',
      category: 'primitives',
    },
    {
      name: 'Icon Shape',
      path: '/icon-shape',
      description: 'Nền tròn hoặc vuông bọc quanh biểu tượng để làm nổi bật.',
      badge: 'New',
      icon: 'widget',
      category: 'primitives',
    },
    {
      name: 'KBD',
      path: '/kbd',
      description: 'Keyboard key badges for shortcut guides and documentation.',
      icon: 'code-file',
      category: 'primitives',
    },
    {
      name: 'Skeleton',
      path: '/skeleton',
      description: 'Animated pulse placeholders for content during loading states.',
      icon: 'widget-3',
      category: 'primitives',
    },
    {
      name: 'Spinner',
      path: '/spinner',
      description: 'Circular and SVG loading indicators with customizable sizes.',
      icon: 'refresh-circle',
      category: 'primitives',
    },
    {
      name: 'Navbar',
      path: '/navbar',
      description: 'Top navigation bars with responsive mobile menus and brand logos.',
      badge: 'Layout',
      icon: 'menu-dots-square',
      category: 'navigation',
    },
    {
      name: 'Tabs',
      path: '/tabs',
      description: 'Underline, pill, box and segmented tab switchers.',
      icon: 'file-text',
      category: 'navigation',
    },
    {
      name: 'Pagination',
      path: '/pagination',
      description: 'Page selector with previous/next controls, jump to page and sizes.',
      icon: 'square-sort-horizontal',
      category: 'navigation',
    },
    {
      name: 'Alerts',
      path: '/alerts',
      description: 'Info, success, warning, danger notification banners with dismiss action.',
      badge: 'Figma 3284',
      icon: 'danger-triangle',
      category: 'feedback',
    },
    {
      name: 'Toast',
      path: '/toast',
      description: 'Temporary notification alerts with animated progress countdowns.',
      icon: 'bell-bing',
      category: 'feedback',
    },
    {
      name: 'Progress',
      path: '/progress',
      description: 'Linear bars and circular meters with percentage labels and colors.',
      icon: 'tuning',
      category: 'feedback',
    },
    {
      name: 'Rating',
      path: '/rating',
      description: 'Interactive star rating component with half-star ratings.',
      icon: 'star',
      category: 'feedback',
    },
    {
      name: 'Modal',
      path: '/modal',
      description: 'Dialog window with backdrop blur, size options and ESC dismiss.',
      badge: 'Interactive',
      icon: 'maximize-square',
      category: 'overlay',
    },
    {
      name: 'Dropdown',
      path: '/dropdown',
      description: 'Context menu with icons, dividers, search filter and keyboard support.',
      icon: 'alt-arrow-down',
      category: 'overlay',
    },
    {
      name: 'Tooltip',
      path: '/tooltip',
      description: 'Floating helper text on hover or focus with dynamic arrow placements.',
      icon: 'info-circle',
      category: 'overlay',
    },
    {
      name: 'Accordion',
      path: '/accordion',
      description:
        'Collapsible content panels with smooth transitions and multiple expansion modes.',
      icon: 'menu-dots',
      category: 'overlay',
    },
    {
      name: 'Speed Dial',
      path: '/speed-dial',
      description:
        'Floating action buttons that expand into a menu of shortcuts with rich animations.',
      badge: 'New',
      icon: 'plus-circle',
      category: 'overlay',
    },
    {
      name: 'Datepicker',
      path: '/datepicker',
      description: 'Modern date and range selector with month/year navigation and quick presets.',
      badge: 'New',
      icon: 'calendar',
      category: 'forms',
    },
    {
      name: 'Forms & Controls',
      path: '/forms',
      description: 'Inputs, selects, textareas, checkboxes, toggles, OTP & rich text editors.',
      badge: 'Rich Suite',
      icon: 'document',
      category: 'forms',
    },
  ];

  filterCategory(catId: string): void {
    this.selectedCategory = catId;
  }

  get filteredComponents(): ComponentCard[] {
    if (this.selectedCategory === 'all') {
      return this.components;
    }
    return this.components.filter((c) => c.category === this.selectedCategory);
  }
}
