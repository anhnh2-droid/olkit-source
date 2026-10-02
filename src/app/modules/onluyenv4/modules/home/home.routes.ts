import { Routes } from '@angular/router';
import { HomeStudentComponent } from './home-student/home-student.component';
import { HomeComponent } from './home';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    children: [
      { path: '', redirectTo: 'home-students', pathMatch: 'full' },
      { path: 'home-students', component: HomeStudentComponent },
    ],
  },
];
