import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToggleGroupComponent } from './toggle-group.component';

/**
 * Spec khoá `ol-toggle-group` theo Figma #1149:54513 — xếp dọc, cách nhau 16px.
 *
 * Figma khai đúng một trục `Type` và không property nào khác, tức là khung
 * trưng bày chứ không phải API; phần API thật nằm ở `ol-toggle-input`. Spec vì
 * vậy chỉ khoá hai thứ component hoá được: khoảng cách và vai trò nhóm.
 */
describe('ToggleGroupComponent — Figma ol-toggle-group', () => {
  let fixture: ComponentFixture<ToggleGroupComponent>;
  let el: HTMLElement;

  const group = () => el.querySelector('[role=group]') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ToggleGroupComponent] }).compileComponents();
    fixture = TestBed.createComponent(ToggleGroupComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('xếp dọc, cách nhau 16px', () => {
    expect([...group().classList]).toEqual(expect.arrayContaining(['flex', 'flex-col', 'gap-4']));
  });

  it('không có tiêu đề thì không render đoạn chữ, nhưng vẫn giữ role=group', () => {
    expect(el.querySelector('p')).toBeNull();
    expect(group()).not.toBeNull();
    expect(group().hasAttribute('aria-label')).toBe(false);
  });

  it('có tiêu đề thì render và đổ vào aria-label', () => {
    fixture.componentRef.setInput('label', 'Thông báo');
    fixture.detectChanges();

    expect(el.querySelector('p')?.textContent?.trim()).toBe('Thông báo');
    expect(group().getAttribute('aria-label')).toBe('Thông báo');
  });
});
