import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CLASS_ACTIVITIES } from '../../../../../core/data/home-teacher-data';
import { ClassActivities, type ClassActivityView } from './class-activities';

const ACTIVITIES: ClassActivityView[] = CLASS_ACTIVITIES.map((item) => ({
  ...item,
  route: '/onluyenv4/homeroom',
}));

describe('ClassActivities', () => {
  async function setup(activities: ClassActivityView[] = ACTIVITIES) {
    await TestBed.configureTestingModule({
      imports: [ClassActivities],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(ClassActivities);
    fixture.componentRef.setInput('activities', activities);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: vẽ đủ 4 hoạt động với tiêu đề khác nhau', async () => {
    const fixture = await setup();
    const titles = fixture.nativeElement.querySelectorAll('[data-testid="activity-title"]');
    expect(titles.length).toBe(4);
    expect(new Set([...titles].map((el: Element) => el.textContent?.trim())).size).toBe(4);
    expect(titles[0].textContent).toContain('Chấm điểm thi đua');
  });

  it('danh sách rỗng thì vẽ trạng thái rỗng, không vẽ thẻ', async () => {
    const fixture = await setup([]);
    expect(fixture.nativeElement.querySelector('[data-testid="activity-card"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('ol-empty')).not.toBeNull();
  });

  it('bấm “Xem ngay” phát đúng hoạt động đã chọn', async () => {
    const fixture = await setup();
    const emitted: ClassActivityView[] = [];
    fixture.componentInstance.selectActivity.subscribe((item) => emitted.push(item));
    const hosts = fixture.nativeElement.querySelectorAll('ol-button');
    hosts[0].querySelector('button')?.click();
    fixture.detectChanges();
    expect(emitted[0]?.id).toBe('race-score');
  });
});
