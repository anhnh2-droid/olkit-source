import { describe, expect, it } from 'vitest';
import * as core from '@edmicro/olkit/core';
import * as dataTable from './index';

// `projects/olkit/src/public-api.ts` gom mọi entry bằng `export *`; hai entry cùng
// export một tên thì ng-packagr báo TS2308 và không build được gói. Đã xảy ra khi
// entry này còn `export *` cả `data-table-client` (có `matchesSearch` trùng core).
describe('entry @edmicro/olkit/data-table', () => {
  it('không export tên nào trùng @edmicro/olkit/core', () => {
    const coreNames = new Set(Object.keys(core));
    expect(Object.keys(dataTable).filter((name) => coreNames.has(name))).toEqual([]);
  });
});
