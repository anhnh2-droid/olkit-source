import { Routes } from '@angular/router';

export const FILE_UPLOAD_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./file-upload-doc.component').then((m) => m.FileUploadDocComponent),
  },
];
