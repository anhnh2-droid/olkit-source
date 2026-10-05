import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';
import { AuthLayout } from './auth-layout';

@Component({ template: '<p id="page">trang con</p>' })
class ChildPage {}

/** Khung ngoài ứng dụng: hiện trang con, không có menu hay thanh trên. */
describe('AuthLayout', () => {
  async function render() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: AuthLayout, children: [{ path: '', component: ChildPage }] },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create('/');
    return harness.routeNativeElement as HTMLElement;
  }

  it('đối chứng dương: trang con hiện trong khung', async () => {
    const el = await render();

    expect(el.querySelector('#page')?.textContent).toBe('trang con');
  });

  it('không có menu, thanh trên hay navbar', async () => {
    const el = await render();

    expect(
      el.querySelector('app-sidebar, app-headerbar, app-mobile-sidebar, ol-app-nav'),
    ).toBeNull();
  });
});
