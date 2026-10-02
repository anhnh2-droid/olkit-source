import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { RESUME_TEST_ID, findTest } from '../../../../common/models/test-builder';
import { TestGuideModalComponent } from './test-guide-modal.component';

/** Tên đề thật từ bộ sinh đề — đúng thứ trang truyền vào `testTitle`. */
const TITLE = findTest(RESUME_TEST_ID)!.title;

/**
 * `isOpen` là `model()` — bọc trong host giữ signal hai chiều, đúng cách
 * `tests.component` dùng (`[(isOpen)]="guideOpen"`).
 */
@Component({
  standalone: true,
  imports: [TestGuideModalComponent],
  template: `
    <app-test-guide-modal [(isOpen)]="open" [testTitle]="title()" (start)="starts = starts + 1" />
  `,
})
class Host {
  readonly open = signal(false);
  readonly title = signal('');
  starts = 0;
}

describe('TestGuideModalComponent', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection()],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  function open(title = '') {
    host.title.set(title);
    host.open.set(true);
    fixture.detectChanges();
  }

  const button = (label: string) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(label),
    ) as HTMLButtonElement;

  it('mặc định đóng: không dựng hộp thoại nào', () => {
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(el.textContent).not.toContain('Hướng dẫn làm bài kiểm tra');
  });

  it('đối chứng dương: mở ra đủ 5 luật đánh số #1–#5, luật cuối là mốc 2/3 thời gian', () => {
    open();
    const items = [...el.querySelectorAll('ol > li')].map((li) => li.textContent!.trim());
    expect(items).toHaveLength(5);
    expect(items.map((t) => t.slice(0, 3))).toEqual(['#1:', '#2:', '#3:', '#4:', '#5:']);
    expect(items[4]).toContain('2/3 thời gian');
    expect(el.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe(
      'Hướng dẫn làm bài kiểm tra',
    );
  });

  it('có tên đề thì hiện dòng "Đề: …"; không có thì bỏ hẳn dòng đó', () => {
    open(TITLE);
    expect(el.textContent).toContain(`Đề: ${TITLE}`);

    host.title.set('');
    fixture.detectChanges();
    expect(el.textContent).not.toContain('Đề:');
  });

  it('bấm "Bắt đầu" phát start đúng một lần, việc đóng để trang lo', () => {
    open(TITLE);
    button('Bắt đầu').click();
    fixture.detectChanges();
    expect(host.starts).toBe(1);
    expect(host.open()).toBe(true);
  });

  it('bấm "Thoát" đóng hộp thoại qua hai chiều, không phát start', () => {
    open(TITLE);
    button('Thoát').click();
    fixture.detectChanges();
    expect(host.open()).toBe(false);
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(host.starts).toBe(0);
  });
});
