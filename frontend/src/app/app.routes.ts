import { Routes } from '@angular/router';
import { UserListComponent } from './features/users/user-list/user-list.component';
import { UserFormComponent } from './features/users/user-form/user-form.component';
import { InactiveUserListComponent } from './features/users/inactive-user-list/inactive-user-list.component';
import { DepartmentListComponent } from './features/departments/department-list/department-list.component';
import { DepartmentFormComponent } from './features/departments/department-form/department-form.component';
import { RoleListComponent } from './features/roles/role-list/role-list.component';
import { RoleFormComponent } from './features/roles/role-form/role-form.component';
import { LoginComponent } from './features/login/login.component';
import { UserAddressComponent } from './features/users/user-address/user-address.component';
import { UserDocsComponent } from './features/users/user-docs/user-docs.component';
import { UserDocsListComponent } from './features/user-docs-list/user-docs-list.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', redirectTo: 'users', pathMatch: 'full' },

  // All authenticated users
  { path: 'users',              component: UserListComponent,        canActivate: [authGuard] },
  { path: 'users/inactive',     component: InactiveUserListComponent, canActivate: [authGuard] },
  { path: 'users/:id/address',  component: UserAddressComponent,     canActivate: [authGuard] },
  { path: 'users/:id/docs',     component: UserDocsComponent,        canActivate: [authGuard] },

  // Admin only
  { path: 'user-docs',         component: UserDocsListComponent, canActivate: [authGuard, adminGuard] },
  { path: 'users/new',         component: UserFormComponent,    canActivate: [authGuard, adminGuard] },
  { path: 'users/:id/edit',    component: UserFormComponent,    canActivate: [authGuard, adminGuard] },
  { path: 'departments',       component: DepartmentListComponent, canActivate: [authGuard, adminGuard] },
  { path: 'departments/new',   component: DepartmentFormComponent, canActivate: [authGuard, adminGuard] },
  { path: 'departments/:id/edit', component: DepartmentFormComponent, canActivate: [authGuard, adminGuard] },
  { path: 'roles',             component: RoleListComponent,    canActivate: [authGuard, adminGuard] },
  { path: 'roles/new',         component: RoleFormComponent,    canActivate: [authGuard, adminGuard] },
  { path: 'roles/:id/edit',    component: RoleFormComponent,    canActivate: [authGuard, adminGuard] },
];
