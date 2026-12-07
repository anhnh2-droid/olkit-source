import { Routes } from '@angular/router';
import { LayoutComponent } from './modules/layout/layout';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'bat-dau',
        loadComponent: () =>
          import('./modules/docs/getting-started-doc/getting-started-doc.component').then(
            (m) => m.GettingStartedDocComponent,
          ),
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./modules/docs/dashboard-doc/dashboard-doc.component').then(
            (m) => m.DashboardDocComponent,
          ),
      },
      {
        path: 'colors',
        loadComponent: () =>
          import('./modules/docs/colors-doc/colors-doc.component').then(
            (m) => m.ColorsDocComponent,
          ),
      },
      {
        path: 'typography',
        loadComponent: () =>
          import('./modules/docs/typography-doc/typography-doc.component').then(
            (m) => m.TypographyDocComponent,
          ),
      },
      {
        path: 'spacing',
        loadComponent: () =>
          import('./modules/docs/spacing-doc/spacing-doc.component').then(
            (m) => m.SpacingDocComponent,
          ),
      },
      {
        path: 'radius-shadow',
        loadComponent: () =>
          import('./modules/docs/radius-shadow-doc/radius-shadow-doc.component').then(
            (m) => m.RadiusShadowDocComponent,
          ),
      },
      {
        path: 'grid',
        loadComponent: () =>
          import('./modules/docs/grid-doc/grid-doc.component').then((m) => m.GridDocComponent),
      },
      {
        path: 'icons',
        loadComponent: () =>
          import('./modules/docs/icons-doc/icons-doc.component').then((m) => m.IconsDocComponent),
      },
      {
        path: 'patterns',
        loadComponent: () =>
          import('./modules/docs/patterns-doc/patterns-doc.component').then(
            (m) => m.PatternsDocComponent,
          ),
      },
      {
        path: 'illustrations',
        loadComponent: () =>
          import('./modules/docs/illustrations-doc/illustrations-doc.component').then(
            (m) => m.IllustrationsDocComponent,
          ),
      },
      {
        path: 'logo',
        loadComponent: () =>
          import('./modules/docs/logo-doc/logo-doc.component').then((m) => m.LogoDocComponent),
      },
      {
        path: 'alerts',
        loadChildren: () =>
          import('./modules/docs/alert-doc/alert-doc.routes').then((m) => m.ALERT_DOC_ROUTES),
      },
      {
        path: 'app-header',
        loadComponent: () =>
          import('./modules/docs/app-header-doc/app-header-doc.component').then(
            (m) => m.AppHeaderDocComponent,
          ),
      },
      {
        path: 'banner',
        loadChildren: () =>
          import('./modules/docs/banner-doc/banner-doc.routes').then((m) => m.BANNER_DOC_ROUTES),
      },
      {
        path: 'accordion',
        loadChildren: () =>
          import('./modules/docs/accordion-doc/accordion-doc.routes').then(
            (m) => m.ACCORDION_DOC_ROUTES,
          ),
      },
      {
        path: 'avatar',
        loadComponent: () =>
          import('./modules/docs/avatar-doc/avatar-doc.component').then(
            (m) => m.AvatarDocComponent,
          ),
      },
      {
        path: 'badge',
        loadComponent: () =>
          import('./modules/docs/badge-doc/badge-doc.component').then((m) => m.BadgeDocComponent),
      },
      {
        path: 'buttons',
        loadComponent: () =>
          import('./modules/docs/buttons-doc/buttons-doc.component').then(
            (m) => m.ButtonsDocComponent,
          ),
      },
      {
        path: 'button-group',
        loadComponent: () =>
          import('./modules/docs/button-group-doc/button-group-doc.component').then(
            (m) => m.ButtonGroupDocComponent,
          ),
      },
      {
        path: 'breadcrumb',
        loadComponent: () =>
          import('./modules/docs/breadcrumb-doc/breadcrumb-doc.component').then(
            (m) => m.BreadcrumbDocComponent,
          ),
      },
      {
        path: 'bottom-nav',
        loadComponent: () =>
          import('./modules/docs/bottom-nav-doc/bottom-nav-doc.component').then(
            (m) => m.BottomNavDocComponent,
          ),
      },
      {
        path: 'card',
        loadComponent: () =>
          import('./modules/docs/card-doc/card-doc.component').then((m) => m.CardDocComponent),
      },
      {
        path: 'dropdown',
        loadComponent: () =>
          import('./modules/docs/dropdown-doc/dropdown-doc.component').then(
            (m) => m.DropdownDocComponent,
          ),
      },
      {
        path: 'drawer',
        loadComponent: () =>
          import('./modules/docs/drawer-doc/drawer-doc.component').then(
            (m) => m.DrawerDocComponent,
          ),
      },
      {
        path: 'datepicker',
        loadComponent: () =>
          import('./modules/docs/datepicker-doc/datepicker-doc.component').then(
            (m) => m.DatepickerDocComponent,
          ),
      },
      {
        path: 'collapse',
        loadComponent: () =>
          import('./modules/docs/collapse-doc/collapse-doc.component').then(
            (m) => m.CollapseDocComponent,
          ),
      },
      {
        path: 'clipboard',
        loadComponent: () =>
          import('./modules/docs/clipboard-doc/clipboard-doc.component').then(
            (m) => m.ClipboardDocComponent,
          ),
      },
      {
        path: 'footer',
        loadComponent: () =>
          import('./modules/docs/footer-doc/footer-doc.component').then(
            (m) => m.FooterDocComponent,
          ),
      },
      {
        path: 'forms',
        loadComponent: () =>
          import('./modules/docs/forms-doc/forms-doc.component').then((m) => m.FormsDocComponent),
      },
      {
        path: 'file-upload',
        loadChildren: () =>
          import('./modules/docs/file-upload-doc/file-upload-doc.routes').then(
            (m) => m.FILE_UPLOAD_DOC_ROUTES,
          ),
      },
      {
        path: 'floating-label',
        loadComponent: () =>
          import('./modules/docs/floating-label-doc/floating-label-doc.component').then(
            (m) => m.FloatingLabelDocComponent,
          ),
      },
      {
        path: 'blocks',
        loadChildren: () =>
          import('./modules/docs/blocks-doc/blocks-doc.routes').then((m) => m.BLOCKS_DOC_ROUTES),
      },
      {
        path: 'checkbox-radio',
        loadComponent: () =>
          import('./modules/docs/checkbox-radio-doc/checkbox-radio-doc.component').then(
            (m) => m.CheckboxRadioDocComponent,
          ),
      },
      {
        path: 'toggle',
        loadComponent: () =>
          import('./modules/docs/toggle-doc/toggle-doc.component').then(
            (m) => m.ToggleDocComponent,
          ),
      },
      {
        path: 'range-slider',
        loadComponent: () =>
          import('./modules/docs/range-slider-doc/range-slider-doc.component').then(
            (m) => m.RangeSliderDocComponent,
          ),
      },
      {
        path: 'timepicker',
        loadComponent: () =>
          import('./modules/docs/timepicker-doc/timepicker-doc.component').then(
            (m) => m.TimepickerDocComponent,
          ),
      },
      {
        path: 'autocomplete',
        loadComponent: () =>
          import('./modules/docs/autocomplete-doc/autocomplete-doc.component').then(
            (m) => m.AutocompleteDocComponent,
          ),
      },
      {
        path: 'select',
        loadComponent: () =>
          import('./modules/docs/select-doc/select-doc.component').then(
            (m) => m.SelectDocComponent,
          ),
      },
      {
        path: 'icon-shape',
        loadComponent: () =>
          import('./modules/docs/icon-shape-doc/icon-shape-doc.component').then(
            (m) => m.IconShapeDocComponent,
          ),
      },
      {
        path: 'kbd',
        loadComponent: () =>
          import('./modules/docs/kbd-doc/kbd-doc.component').then((m) => m.KbdDocComponent),
      },
      {
        path: 'modal',
        loadComponent: () =>
          import('./modules/docs/modal-doc/modal-doc.component').then((m) => m.ModalDocComponent),
      },
      {
        path: 'navbar',
        loadComponent: () =>
          import('./modules/docs/navbar-doc/navbar-doc.component').then(
            (m) => m.NavbarDocComponent,
          ),
      },
      {
        path: 'pagination',
        loadComponent: () =>
          import('./modules/docs/pagination-doc/pagination-doc.component').then(
            (m) => m.PaginationDocComponent,
          ),
      },
      {
        path: 'popover',
        loadComponent: () =>
          import('./modules/docs/popover-doc/popover-doc.component').then(
            (m) => m.PopoverDocComponent,
          ),
      },
      {
        path: 'progress',
        loadComponent: () =>
          import('./modules/docs/progress-doc/progress-doc.component').then(
            (m) => m.ProgressDocComponent,
          ),
      },
      {
        path: 'utilities',
        loadComponent: () =>
          import('./modules/docs/utilities-doc/utilities-doc.component').then(
            (m) => m.UtilitiesDocComponent,
          ),
      },
      {
        path: 'cascade-select',
        loadComponent: () =>
          import('./modules/docs/cascade-select-doc/cascade-select-doc.component').then(
            (m) => m.CascadeSelectDocComponent,
          ),
      },
      {
        path: 'rating',
        loadComponent: () =>
          import('./modules/docs/rating-doc/rating-doc.component').then(
            (m) => m.RatingDocComponent,
          ),
      },
      {
        path: 'sidebar',
        loadComponent: () =>
          import('./modules/docs/sidebar-doc/sidebar-doc.component').then(
            (m) => m.SidebarDocComponent,
          ),
      },
      {
        path: 'skeleton',
        loadChildren: () =>
          import('./modules/docs/skeleton-doc/skeleton-doc.routes').then(
            (m) => m.SKELETON_DOC_ROUTES,
          ),
      },
      {
        path: 'speed-dial',
        loadChildren: () =>
          import('./modules/docs/speed-dial-doc/speed-dial-doc.routes').then(
            (m) => m.SPEED_DIAL_DOC_ROUTES,
          ),
      },
      {
        path: 'spinner',
        loadChildren: () =>
          import('./modules/docs/spinner-doc/spinner-doc.routes').then((m) => m.SPINNER_DOC_ROUTES),
      },
      {
        path: 'stepper',
        loadComponent: () =>
          import('./modules/docs/stepper-doc/stepper-doc.component').then(
            (m) => m.StepperDocComponent,
          ),
      },
      {
        path: 'tabs',
        loadComponent: () =>
          import('./modules/docs/tabs-doc/tabs-doc.component').then((m) => m.TabsDocComponent),
      },
      {
        path: 'toast',
        loadChildren: () =>
          import('./modules/docs/toast-doc/toast-doc.routes').then((m) => m.TOAST_DOC_ROUTES),
      },
      {
        path: 'tooltip',
        loadChildren: () =>
          import('./modules/docs/tooltip-doc/tooltip-doc.routes').then((m) => m.TOOLTIP_DOC_ROUTES),
      },
      {
        path: 'menubar',
        loadChildren: () =>
          import('./modules/docs/menubar-doc/menubar-doc.routes').then((m) => m.MENUBAR_DOC_ROUTES),
      },
      {
        path: 'resizable',
        loadChildren: () =>
          import('./modules/docs/resizable-doc/resizable-doc.routes').then(
            (m) => m.RESIZABLE_DOC_ROUTES,
          ),
      },
      {
        path: 'table',
        loadComponent: () =>
          import('./modules/docs/table-doc/table-doc.component').then((m) => m.TableDocComponent),
      },
      {
        path: 'data-table',
        loadChildren: () =>
          import('./modules/docs/data-table-doc/data-table-doc.routes').then(
            (m) => m.DATA_TABLE_DOC_ROUTES,
          ),
      },
      {
        path: 'chart',
        loadComponent: () =>
          import('./modules/docs/chart-doc/chart-doc.component').then((m) => m.ChartDocComponent),
      },
      {
        path: 'list-group',
        loadComponent: () =>
          import('./modules/docs/list-group-doc/list-group-doc.component').then(
            (m) => m.ListGroupDocComponent,
          ),
      },
      {
        path: 'tree',
        loadComponent: () =>
          import('./modules/docs/tree-doc/tree-doc.component').then((m) => m.TreeDocComponent),
      },
      {
        path: 'timeline',
        loadComponent: () =>
          import('./modules/docs/timeline-doc/timeline-doc.component').then(
            (m) => m.TimelineDocComponent,
          ),
      },
      {
        path: 'gallery',
        loadComponent: () =>
          import('./modules/docs/gallery-doc/gallery-doc.component').then(
            (m) => m.GalleryDocComponent,
          ),
      },
      {
        path: 'carousel',
        loadComponent: () =>
          import('./modules/docs/carousel-doc/carousel-doc.component').then(
            (m) => m.CarouselDocComponent,
          ),
      },
      {
        path: 'jumbotron',
        loadComponent: () =>
          import('./modules/docs/jumbotron-doc/jumbotron-doc.component').then(
            (m) => m.JumbotronDocComponent,
          ),
      },
      {
        path: 'device-mockup',
        loadComponent: () =>
          import('./modules/docs/device-mockup-doc/device-mockup-doc.component').then(
            (m) => m.DeviceMockupDocComponent,
          ),
      },
      {
        path: 'chat-bubble',
        loadComponent: () =>
          import('./modules/docs/chat-bubble-doc/chat-bubble-doc.component').then(
            (m) => m.ChatBubbleDocComponent,
          ),
      },
    ],
  },
  /**
   * Khu ỨNG DỤNG Ôn Luyện v4 — NGOÀI `children` của `LayoutComponent`.
   *
   * Đặt ở cấp này nên các trang demo render thẳng vào `<router-outlet />` gốc,
   * không có sidebar và header của docs. Cần vậy vì màn đăng nhập phải chiếm
   * trọn màn như sản phẩm thật.
   *
   * Cố ý KHÔNG thêm vào sidebar ở `layout.ts`. `sidebar-matches-routes.spec.ts`
   * gác hai chiều; chiều "route không lên sidebar" đặt ngưỡng ≤ 11, hiện mới 1
   * (`dashboard`) nên vẫn dưới ngưỡng.
   */
  {
    path: 'onluyenv4',
    loadChildren: () =>
      import('./modules/onluyenv4/onluyenv4.routes').then((m) => m.ONLUYENV4_ROUTES),
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
