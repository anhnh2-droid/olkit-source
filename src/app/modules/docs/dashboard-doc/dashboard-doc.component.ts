import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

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
  imports: [CommonModule, RouterLink],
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
      icon: '🔘',
      category: 'primitives',
    },
    {
      name: 'Button Group',
      path: '/button-group',
      description: 'Group multiple related buttons together seamlessly.',
      icon: '👥',
      category: 'primitives',
    },
    {
      name: 'Badge',
      path: '/badge',
      description: 'Pill and square badges for counts, tags and status indicators.',
      badge: 'Updated',
      icon: '🏷️',
      category: 'primitives',
    },
    {
      name: 'Avatar',
      path: '/avatar',
      description: 'Image, placeholder, initials, online status indicator and avatar groups.',
      icon: '👤',
      category: 'primitives',
    },
    {
      name: 'Card',
      path: '/card',
      description: 'Flexible content container with header, body, footer and hover effects.',
      icon: '🃏',
      category: 'primitives',
    },
    {
      name: 'KBD',
      path: '/kbd',
      description: 'Keyboard key badges for shortcut guides and documentation.',
      icon: '⌨️',
      category: 'primitives',
    },
    {
      name: 'Skeleton',
      path: '/skeleton',
      description: 'Animated pulse placeholders for content during loading states.',
      icon: '🦴',
      category: 'primitives',
    },
    {
      name: 'Spinner',
      path: '/spinner',
      description: 'Circular and SVG loading indicators with customizable sizes.',
      icon: '⏳',
      category: 'primitives',
    },
    {
      name: 'Navbar',
      path: '/navbar',
      description: 'Top navigation bars with responsive mobile menus and brand logos.',
      badge: 'Layout',
      icon: '🧭',
      category: 'navigation',
    },
    {
      name: 'Tabs',
      path: '/tabs',
      description: 'Underline, pill, box and segmented tab switchers.',
      icon: '📑',
      category: 'navigation',
    },
    {
      name: 'Pagination',
      path: '/pagination',
      description: 'Page selector with previous/next controls, jump to page and sizes.',
      icon: '📄',
      category: 'navigation',
    },
    {
      name: 'Alerts',
      path: '/alerts',
      description: 'Info, success, warning, danger notification banners with dismiss action.',
      badge: 'Figma 3284',
      icon: '⚠️',
      category: 'feedback',
    },
    {
      name: 'Toast',
      path: '/toast',
      description: 'Floating transient notifications with status icons and auto-dismiss.',
      icon: '🍞',
      category: 'feedback',
    },
    {
      name: 'Progress',
      path: '/progress',
      description: 'Linear progress bars with color gradients and percentage labels.',
      icon: '📊',
      category: 'feedback',
    },
    {
      name: 'Rating',
      path: '/rating',
      description: 'Star ratings with half-star support, read-only and interactive states.',
      icon: '⭐',
      category: 'feedback',
    },
    {
      name: 'Modal',
      path: '/modal',
      description: 'Accessible dialog windows with backdrops, header actions and animations.',
      badge: 'Interactive',
      icon: '🪟',
      category: 'overlay',
    },
    {
      name: 'Dropdown',
      path: '/dropdown',
      description: 'Action menus, select pickers and cascading submenus.',
      icon: '📂',
      category: 'overlay',
    },
    {
      name: 'Tooltip',
      path: '/tooltip',
      description: 'Hover popover tooltips with directional positioning.',
      icon: '💬',
      category: 'overlay',
    },
    {
      name: 'Accordion',
      path: '/accordion',
      description: 'Collapsible content sections with smooth expansion animations.',
      icon: '🪗',
      category: 'overlay',
    },
    {
      name: 'Forms',
      path: '/forms',
      description: 'Text inputs, select dropdowns, checkboxes, radios, switches and helper text.',
      badge: 'Forms',
      icon: '📝',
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
