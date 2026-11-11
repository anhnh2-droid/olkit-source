import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../../../core/services/auth.service';
import { DEMO_USERS } from '../../../../shared/models/demo-users';
import { NotifyService } from '../../../../core/services/notify.service';
import { HomeTeacher } from './home-teacher';

describe('HomeTeacher', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [HomeTeacher],
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    TestBed.inject(AuthService).setRole('teacher');
    const fixture = TestBed.createComponent(HomeTeacher);
    fixture.detectChanges();
    return fixture;
  }

  it('lời chào dùng tên giáo viên từ AuthService', async () => {
    const fixture = await setup();
    expect(
      fixture.nativeElement.querySelector('[data-testid="greeting-title"]').textContent,
    ).toContain(DEMO_USERS.teacher.name);
  });

  it('đối chứng dương: banner 2 slide, tab mặc định 9 loại, cột bài tập 4 thẻ', async () => {
    const fixture = await setup();
    expect(fixture.nativeElement.querySelectorAll('[data-testid="banner-title"]').length).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('[data-testid="resource-title"]').length).toBe(9);
    expect(fixture.nativeElement.querySelectorAll('[data-testid="assignment-card"]').length).toBe(
      4,
    );
    expect(fixture.nativeElement.querySelectorAll('[data-testid="creation-row"]').length).toBe(4);
  });

  it('lưới 2 cột chừa mép phải 80px cho nút QR cố định (làm tạm đã báo, xem spec §6)', async () => {
    const fixture = await setup();
    const grid = fixture.nativeElement.querySelector('.grid');
    expect(grid?.className).toContain('@[900px]:pr-20');
  });

  it('nhắc nhở: toast không thừa chữ "bài" khi tên bài đã bắt đầu bằng "Bài"', async () => {
    const fixture = await setup();
    const spy = vi.spyOn(TestBed.inject(NotifyService), 'success');
    const buttons = [...fixture.nativeElement.querySelectorAll('button')].filter((b: Element) =>
      (b.textContent || '').includes('Nhắc nhở'),
    );
    expect(buttons.length).toBeGreaterThan(0);
    (buttons[0] as HTMLElement).click();
    fixture.detectChanges();
    expect(spy).toHaveBeenCalledWith('Đã gửi nhắc nhở cho Bài 1. Tính đơn điệu của hàm số');
    expect(spy.mock.calls[0][0]).not.toContain('bài Bài');
  });

  it('mọi mục đều có đích điều hướng trong /onluyenv4/', async () => {
    const fixture = await setup();
    const instance = fixture.componentInstance;
    const routes = [
      ...instance.bannerForView,
      ...instance.resourceForView,
      ...instance.aiForView,
      ...instance.activityForView,
      ...instance.creationForView,
      ...instance.assignmentForView,
    ].map((item) => item.route);
    expect(routes.length).toBeGreaterThan(0);
    for (const route of routes) {
      expect(route.startsWith('/onluyenv4/')).toBe(true);
    }
  });
});
