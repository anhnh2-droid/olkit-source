import type { AppNavGroup } from '@edmicro/olkit/app-nav';
import { describe, expect, it } from 'vitest';
import { menuTrail } from './menu-trail';

const GROUPS: AppNavGroup[] = [
  {
    section: 'main',
    items: [
      { id: 'home', label: 'Trang chủ', icon: '', route: '/onluyenv4' },
      {
        id: 'self-study',
        label: 'Tự học',
        icon: '',
        children: [
          { id: 'tests', label: 'Kiểm tra', icon: '', route: '/onluyenv4/self-study/tests' },
          { id: 'practice', label: 'Tự luyện', icon: '', route: '/onluyenv4/self-study/practice' },
        ],
      },
      { id: 'ab', label: 'AB', icon: '', route: '/onluyenv4/ab' },
    ],
  },
  {
    section: 'footer',
    items: [{ id: 'support', label: 'Hỗ trợ', icon: '', route: '/onluyenv4/support' }],
  },
];
const labels = (url: string) => menuTrail(GROUPS, url).map((i) => i.label);

describe('menuTrail', () => {
  it('đối chứng dương: mục con trả cả cha › con', () => {
    expect(labels('/onluyenv4/self-study/tests')).toEqual(['Tự học', 'Kiểm tra']);
  });

  it('trang con sâu hơn route của mục vẫn khớp mục đó; bỏ query', () => {
    expect(labels('/onluyenv4/self-study/tests/TOAN-1/attempt?x=1')).toEqual([
      'Tự học',
      'Kiểm tra',
    ]);
  });

  it('route DÀI nhất thắng — "/onluyenv4" là tiền tố của mọi mục', () => {
    expect(labels('/onluyenv4/support')).toEqual(['Hỗ trợ']);
    expect(labels('/onluyenv4')).toEqual(['Trang chủ']);
  });

  it('khớp theo ĐOẠN: "/onluyenv4/ab" không khớp "/onluyenv4/abc"', () => {
    expect(labels('/onluyenv4/abc')).toEqual(['Trang chủ']);
  });

  it('không mục nào khớp thì rỗng', () => {
    expect(labels('/khac')).toEqual([]);
  });
});
