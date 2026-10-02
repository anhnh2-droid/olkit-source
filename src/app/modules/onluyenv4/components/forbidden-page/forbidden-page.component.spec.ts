import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ForbiddenPageComponent } from './forbidden-page.component';

/**
 * Trang "không có quyền" — đích của `role.guard.ts`.
 *
 * Chỗ phải khoá là nút "Về trang chủ": người bị chặn chỉ có đúng một lối ra,
 * mất nút thì họ kẹt ở trang trắng có chữ.
 */
describe('ForbiddenPageComponent', () => {
  let fixture: ComponentFixture<ForbiddenPageComponent>;

  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForbiddenPageComponent],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(ForbiddenPageComponent);
    fixture.detectChanges();
  });

  it('đối chứng dương: hiện tiêu đề không có quyền', () => {
    expect(el().textContent).toContain('Bạn không có quyền vào trang này');
  });

  it('có mô tả hướng người dùng quay về', () => {
    expect(el().querySelector('ol-empty')).toBeTruthy();
    expect(el().textContent).toContain('Trang này dành cho vai khác');
  });

  it('nút "Về trang chủ" nằm trong khối rỗng', () => {
    const button = el().querySelector('ol-empty ol-button');
    expect(button).toBeTruthy();
    expect(button!.textContent).toContain('Về trang chủ');
  });

  it('bấm "Về trang chủ" điều hướng về /onluyenv4', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    // `ol-button` phát `btnClick` từ thẻ `<button>` bên trong.
    el().querySelector('ol-button')?.querySelector('button')?.click();

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('/onluyenv4');
  });
});
