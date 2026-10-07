import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OlAppHeader } from './app-header.component';
import { OL_APP_HEADER_TEMPLATES } from './app-header-templates';
import type {
  AppHeaderSearchCollapseAt,
  AppHeaderSize,
  AppHeaderVariant,
} from './app-header.types';

@Component({
  standalone: true,
  imports: [OlAppHeader, OL_APP_HEADER_TEMPLATES],
  template: `
    <ol-app-header
      [variant]="variant()"
      [size]="size()"
      [mobileSolid]="mobileSolid()"
      [sticky]="sticky()"
      headerClass="-mx-4 md:mx-0"
      [title]="title()"
      [subtitle]="subtitle()"
      [breadcrumbs]="crumbs()"
      [backLink]="backLink()"
      [showBack]="showBack()"
      backLabel="Danh sách"
      [showSearch]="showSearch()"
      [searchCollapseAt]="collapseAt()"
      [(searchValue)]="query"
      (back)="backs = backs + 1"
      (search)="searched.push($event)"
    >
      @if (customTitle()) {
        <ng-template olAppHeaderTitle><span class="custom-title">Tiêu đề riêng</span></ng-template>
      }
      @if (actions()) {
        <ng-template olAppHeaderActions><button class="custom-action">Chuông</button></ng-template>
      }
      @if (content()) {
        <ng-template olAppHeaderContent><div class="custom-content">00:12:30</div></ng-template>
      }
    </ol-app-header>
  `,
})
class Host {
  readonly variant = signal<AppHeaderVariant>('plain');
  readonly size = signal<AppHeaderSize>('base');
  readonly mobileSolid = signal(true);
  readonly sticky = signal(false);
  readonly title = signal('Trang chủ');
  readonly subtitle = signal('Học sinh · Ôn Luyện');
  readonly crumbs = signal<{ label: string; link?: string }[]>([]);
  readonly backLink = signal('');
  readonly showBack = signal(false);
  readonly showSearch = signal(false);
  readonly collapseAt = signal<AppHeaderSearchCollapseAt>('xl');
  readonly customTitle = signal(false);
  readonly actions = signal(false);
  readonly content = signal(false);
  readonly query = signal('');
  backs = 0;
  readonly searched: string[] = [];
}

/** `ol-app-header` — kiểu nhìn, hai hành vi theo bề ngang, quay lại, ô tìm co giãn, khe. */
describe('OlAppHeader', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const el = () => fixture.nativeElement as HTMLElement;
  const header = () => el().querySelector('header') as HTMLElement;
  const render = () => {
    fixture.detectChanges();
    return el();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    render();
  });

  describe('kiểu nhìn', () => {
    it('đối chứng dương: plain trong suốt, cao 64px, tiêu đề + dòng phụ', () => {
      expect(header().className).toContain('bg-transparent');
      expect(header().className).toContain('h-16');
      expect(header().querySelector('h1')!.textContent!.trim()).toBe('Trang chủ');
      expect(header().textContent).toContain('Học sinh · Ôn Luyện');
    });

    it('solid: nền trắng + viền dưới; floating: thẻ bo góc + bóng', () => {
      host.variant.set('solid');
      render();
      expect(header().className).toContain('bg-neutral-primary');
      expect(header().className).toContain('border-b');
      host.variant.set('floating');
      render();
      expect(header().className).toContain('rounded-lg');
      expect(header().className).toContain('shadow-xs');
    });

    it('size sm cao 56px', () => {
      host.size.set('sm');
      render();
      expect(header().className).toContain('h-14');
    });
  });

  describe('hai hành vi theo bề ngang', () => {
    it('mobileSolid (mặc định): dưới md dính đỉnh + nền đặc + viền dưới, hết bo góc/bóng', () => {
      host.variant.set('floating');
      render();
      const cls = header().className;
      for (const c of [
        'max-md:sticky',
        'max-md:top-0',
        'max-md:bg-neutral-primary',
        'max-md:border-b',
        'max-md:rounded-none',
        'max-md:shadow-none',
      ]) {
        expect(cls).toContain(c);
      }
    });

    it('mobileSolid=false: không ép gì ở mobile', () => {
      host.mobileSolid.set(false);
      render();
      expect(header().className).not.toContain('max-md:');
    });

    it('sticky: dính đỉnh cả desktop; plain thì tự có nền đặc', () => {
      host.sticky.set(true);
      render();
      expect(header().className).toContain('sticky');
      expect(header().className).toContain('bg-neutral-secondary');
    });
  });

  it('host là contents (sticky dính theo cột trang); headerClass gắn lên <header>', () => {
    expect(el().querySelector('ol-app-header')!.className).toContain('contents');
    expect(header().className).toContain('-mx-4');
    expect(header().className).toContain('md:mx-0');
  });

  describe('breadcrumb', () => {
    it('đối chứng: < 2 mục thì không vẽ, giữ subtitle', () => {
      host.crumbs.set([{ label: 'Trang chủ' }]);
      render();
      expect(header().querySelector('ol-breadcrumb')).toBeNull();
      expect(header().textContent).toContain('Học sinh · Ôn Luyện');
    });

    it('≥ 2 mục: thay subtitle, mục trước là liên kết, mục cuối là trang hiện tại; ẩn dưới sm', () => {
      host.crumbs.set([
        { label: 'Trang chủ', link: '/' },
        { label: 'Tự học', link: '/tu-hoc' },
        { label: 'Kiểm tra' },
      ]);
      render();
      const bc = header().querySelector('ol-breadcrumb') as HTMLElement;
      expect(bc.className).toContain('hidden');
      expect(bc.className).toContain('sm:block');
      expect(header().textContent).not.toContain('Học sinh · Ôn Luyện');
      const links = [...bc.querySelectorAll('a')].map((a) => a.textContent!.trim());
      expect(links).toEqual(['Trang chủ', 'Tự học']);
      expect(bc.textContent).toContain('Kiểm tra');
    });
  });

  describe('quay lại', () => {
    const backBtn = () =>
      header().querySelector('button[aria-label^="Quay lại"]') as HTMLButtonElement;

    it('không khai thì không có nút', () => {
      expect(backBtn()).toBeNull();
    });

    it('backLink: nút ← có tên đọc, bấm thì điều hướng + phát (back)', () => {
      const nav = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
      host.backLink.set('/danh-sach');
      render();
      expect(backBtn().getAttribute('aria-label')).toBe('Quay lại Danh sách');
      backBtn().click();
      expect(nav).toHaveBeenCalledWith('/danh-sach');
      expect(host.backs).toBe(1);
    });

    it('showBack: chỉ phát (back), không tự điều hướng', () => {
      const nav = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
      host.showBack.set(true);
      render();
      backBtn().click();
      expect(host.backs).toBe(1);
      expect(nav).not.toHaveBeenCalled();
    });
  });

  describe('ô tìm co giãn', () => {
    const forms = () => [...header().querySelectorAll('form[role="search"]')] as HTMLElement[];

    it('đối chứng: tắt thì không có ô, không có nút kính lúp', () => {
      expect(forms()).toHaveLength(0);
    });

    it('xl (mặc định): ô giữa hàng hidden xl:block flex-1; nút kính lúp xl:hidden', () => {
      host.showSearch.set(true);
      render();
      expect(forms()[0].className).toContain('xl:block');
      expect(forms()[0].className).toContain('flex-1');
      expect(header().querySelector('ol-dropdown')!.className).toContain('xl:hidden');
    });

    it('lg: đổi mốc sang lg', () => {
      host.showSearch.set(true);
      host.collapseAt.set('lg');
      render();
      expect(forms()[0].className).toContain('lg:block');
      expect(header().querySelector('ol-dropdown')!.className).toContain('lg:hidden');
    });

    it('Enter phát (search) giá trị đã cắt khoảng trắng; rỗng thì bỏ qua', () => {
      host.showSearch.set(true);
      render();
      const submit = () => forms()[0].dispatchEvent(new Event('submit', { cancelable: true }));
      host.query.set('   ');
      render();
      submit();
      expect(host.searched).toEqual([]);
      host.query.set('  TOAN-12 ');
      render();
      submit();
      expect(host.searched).toEqual(['TOAN-12']);
    });
  });

  describe('khe', () => {
    it('olAppHeaderTitle thay khối tiêu đề; olAppHeaderActions vẽ cụm phải', () => {
      host.customTitle.set(true);
      host.actions.set(true);
      render();
      expect(header().querySelector('.custom-title')).toBeTruthy();
      expect(header().querySelector('h1')).toBeNull();
      expect(header().querySelector('.custom-action')).toBeTruthy();
    });

    it('olAppHeaderContent thay TOÀN BỘ ruột — khung vẫn của component', () => {
      host.content.set(true);
      host.backLink.set('/x');
      host.showSearch.set(true);
      host.actions.set(true);
      host.variant.set('solid');
      render();
      expect(header().querySelector('.custom-content')!.textContent).toBe('00:12:30');
      expect(header().querySelector('h1')).toBeNull();
      expect(header().querySelector('form')).toBeNull();
      expect(header().querySelector('button[aria-label^="Quay lại"]')).toBeNull();
      expect(header().querySelector('.custom-action')).toBeNull();
      expect(header().className).toContain('border-b'); // khung solid vẫn giữ
      expect(header().className).toContain('max-md:sticky');
    });
  });
});
