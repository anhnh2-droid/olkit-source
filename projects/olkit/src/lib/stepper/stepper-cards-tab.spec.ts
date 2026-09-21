import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlStepper } from './stepper.component';
import { OlStepItem } from './step-item.component';

/**
 * `ol-stepper variant="cards"` khai `role="tablist"` ở khung ngoài nhưng bên
 * trong dựng `<div (click)>`. Đo 2026-09-17: **0 `role="tab"`, 0 phần tử tab
 * tới được**, chỉ 3 `<div>` mang `cursor-pointer`.
 *
 * Hai hệ quả: `tablist` rỗng vai trò (trình đọc màn hình công bố một danh sách
 * tab không có tab nào), và bàn phím không chọn nổi bước nào.
 *
 * Ba biến thể stepper còn lại đã dùng `<button>` sẵn — chỉ `cards` lệch, nên
 * đây là bỏ sót chứ không phải lựa chọn thiết kế.
 */
@Component({
  standalone: true,
  imports: [OlStepper, OlStepItem],
  template: `
    <ol-stepper variant="cards" [currentStep]="1">
      <ol-step-item title="Một">A</ol-step-item>
      <ol-step-item title="Hai">B</ol-step-item>
      <ol-step-item title="Ba" [disabled]="true">C</ol-step-item>
    </ol-stepper>
  `,
})
class Host {}

describe('OlStepper variant=cards — vai trò tab và bàn phím', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
  });

  const tabs = () => [...el.querySelectorAll('[role=tab]')] as HTMLButtonElement[];

  it('đối chứng dương: có đúng một tablist', () => {
    expect(el.querySelectorAll('[role=tablist]').length).toBe(1);
  });

  it('tablist KHÔNG rỗng — mỗi bước là một role=tab', () => {
    expect(tabs().length).toBe(3);
  });

  it('mỗi tab là <button> thật, tab tới được', () => {
    for (const t of tabs()) expect(t.tagName).toBe('BUTTON');
    const focusableTabs = [...el.querySelectorAll('button')].filter((b) => !b.disabled);
    expect(focusableTabs.length).toBeGreaterThan(0);
  });

  it('bước disabled thì nút cũng disabled — không tab tới được', () => {
    const t = tabs();
    expect(t[2].disabled).toBe(true);
    expect(t[0].disabled).toBe(false);
  });

  it('aria-selected theo đúng bước đang mở', () => {
    expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
  });

  it('giữ aria-current="step" cho bước đang mở', () => {
    expect(tabs().map((t) => t.getAttribute('aria-current'))).toEqual([null, 'step', null]);
  });

  /** `<button>` không tự giãn như `<div>` — thiếu `w-full` là thẻ co lại. */
  it('BẪY: giữ w-full để thẻ không co lại', () => {
    for (const t of tabs()) expect([...t.classList]).toContain('w-full');
  });

  it('nội dung bước vẫn hiện đủ', () => {
    expect(el.textContent).toContain('Một');
    expect(el.textContent).toContain('Hai');
    expect(el.textContent).toContain('Ba');
  });
});
