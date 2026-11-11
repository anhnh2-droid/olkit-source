import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { RESOURCE_CATEGORIES } from '../../../../../core/data/home-teacher-data';
import { ResourceGrid, type ResourceCategoryView } from './resource-grid';

const CATEGORIES: ResourceCategoryView[] = RESOURCE_CATEGORIES.map((item) => ({
  ...item,
  route: '/onluyenv4/material-builder',
}));

describe('ResourceGrid', () => {
  async function setup(categories: ResourceCategoryView[] = CATEGORIES) {
    await TestBed.configureTestingModule({
      imports: [ResourceGrid],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(ResourceGrid);
    fixture.componentRef.setInput('categories', categories);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: vẽ đủ 9 loại với tiêu đề khác nhau và số lượng theo đơn vị riêng', async () => {
    const fixture = await setup();
    const cards = fixture.nativeElement.querySelectorAll('[data-testid="resource-card"]');
    const titles = fixture.nativeElement.querySelectorAll('[data-testid="resource-title"]');
    expect(cards.length).toBe(9);
    expect(new Set([...titles].map((el: Element) => el.textContent?.trim())).size).toBe(9);
    const counts = [
      ...fixture.nativeElement.querySelectorAll('[data-testid="resource-count"]'),
    ].map((el: Element) => el.textContent ?? '');
    expect(counts.some((text: string) => text.includes('412') && text.includes('bài giảng'))).toBe(
      true,
    );
    expect(counts.some((text: string) => text.includes('132') && text.includes('đề thi'))).toBe(
      true,
    );
  });

  it('lưới rỗng thì vẽ trạng thái rỗng, không vẽ thẻ', async () => {
    const fixture = await setup([]);
    expect(fixture.nativeElement.querySelector('[data-testid="resource-card"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('ol-empty')).not.toBeNull();
  });

  it('bấm “Xem ngay” phát đúng loại đã chọn', async () => {
    const fixture = await setup();
    const emitted: ResourceCategoryView[] = [];
    fixture.componentInstance.selectCategory.subscribe((item) => emitted.push(item));
    const hosts = fixture.nativeElement.querySelectorAll('ol-button');
    hosts[0].querySelector('button')?.click();
    fixture.detectChanges();
    expect(emitted[0]?.id).toBe('lecture');
  });
});
