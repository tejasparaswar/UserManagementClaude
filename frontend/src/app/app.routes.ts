import { Routes } from '@angular/router';
import { UserListComponent } from './features/users/user-list/user-list.component';
import { UserFormComponent } from './features/users/user-form/user-form.component';
import { InactiveUserListComponent } from './features/users/inactive-user-list/inactive-user-list.component';
import { DepartmentListComponent } from './features/departments/department-list/department-list.component';
import { DepartmentFormComponent } from './features/departments/department-form/department-form.component';
import { RoleListComponent } from './features/roles/role-list/role-list.component';
import { RoleFormComponent } from './features/roles/role-form/role-form.component';

export const routes: Routes = [
  { path: '', redirectTo: 'users', pathMatch: 'full' },
  { path: 'users', component: UserListComponent },
  { path: 'users/new', component: UserFormComponent },
  { path: 'users/inactive', component: InactiveUserListComponent },
  { path: 'users/:id/edit', component: UserFormComponent },
  { path: 'departments', component: DepartmentListComponent },
  { path: 'departments/new', component: DepartmentFormComponent },
  { path: 'departments/:id/edit', component: DepartmentFormComponent },
  { path: 'roles', component: RoleListComponent },
  { path: 'roles/new', component: RoleFormComponent },
  { path: 'roles/:id/edit', component: RoleFormComponent }
];
