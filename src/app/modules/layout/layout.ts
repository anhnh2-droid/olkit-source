import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

export interface ComponentMenuItem {
  id: string;
  name: string;
  path: string;
  badge?: string;
}

export interface ThemeOption {
  id: string;
  name: string;
  icon: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutComponent {
  readonly isDarkMode = signal<boolean>(false);
  readonly sidebarOpen = signal<boolean>(false);
  readonly selectedTheme = signal<string>('default');

  readonly themes: ThemeOption[] = [
    { id: 'default', name: 'Default (Figma)', icon: '🎨' },
    { id: 'minimal', name: 'Minimal (0px radius)', icon: '▫️' },
    { id: 'enterprise', name: 'Enterprise (Compact)', icon: '🏢' },
    { id: 'playful', name: 'Playful (Rounded/Purple)', icon: '🎈' },
    { id: 'mono', name: 'Mono (High Contrast)', icon: '⚫' },
  ];

  readonly gettingStartedList: ComponentMenuItem[] = [
    { id: 'dashboard', name: 'Overview / Dashboard', path: '/dashboard', badge: 'Start' },
    { id: 'colors', name: 'Figma Color Tokens', path: '/colors', badge: '0:1' },
  ];

  readonly componentsList: ComponentMenuItem[] = [
    { id: 'alerts', name: 'Alerts', path: '/alerts', badge: '3284' },
    { id: 'accordion', name: 'Accordion', path: '/accordion' },
    { id: 'avatar', name: 'Avatar', path: '/avatar' },
    { id: 'badge', name: 'Badge', path: '/badge' },
    { id: 'buttons', name: 'Buttons', path: '/buttons' },
    { id: 'button-group', name: 'Button Group', path: '/button-group' },
    { id: 'card', name: 'Card', path: '/card' },
    { id: 'dropdown', name: 'Dropdown', path: '/dropdown' },
    { id: 'datepicker', name: 'Datepicker', path: '/datepicker', badge: 'New' },
    { id: 'forms', name: 'Forms', path: '/forms' },
    { id: 'kbd', name: 'KBD (Keyboard)', path: '/kbd' },
    { id: 'modal', name: 'Modal', path: '/modal' },
    { id: 'navbar', name: 'Navbar', path: '/navbar' },
    { id: 'pagination', name: 'Pagination', path: '/pagination' },
    { id: 'progress', name: 'Progress', path: '/progress' },
    { id: 'rating', name: 'Rating', path: '/rating' },
    { id: 'skeleton', name: 'Skeleton', path: '/skeleton' },
    { id: 'spinner', name: 'Spinner', path: '/spinner' },
    { id: 'tabs', name: 'Tabs', path: '/tabs' },
    { id: 'toast', name: 'Toast', path: '/toast' },
    { id: 'tooltip', name: 'Tooltip', path: '/tooltip' },
  ];

  constructor() {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('olkit-theme') || 'default';
      this.setTheme(savedTheme, false);

      const savedDark = localStorage.getItem('olkit-dark') === 'true';
      this.isDarkMode.set(savedDark);
      if (savedDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }

  onThemeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    if (target) {
      this.setTheme(target.value);
    }
  }

  setTheme(themeId: string, save = true): void {
    this.selectedTheme.set(themeId);
    if (typeof document !== 'undefined') {
      if (themeId === 'default') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', themeId);
      }
    }
    if (save && typeof localStorage !== 'undefined') {
      localStorage.setItem('olkit-theme', themeId);
    }
  }

  toggleDarkMode(): void {
    this.isDarkMode.update((v) => !v);
    const isDark = this.isDarkMode();
    if (typeof document !== 'undefined') {
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('olkit-dark', String(isDark));
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}
