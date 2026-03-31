import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { DepartmentService } from '../../../core/services/department.service';
import { RoleService } from '../../../core/services/role.service';
import { Department } from '../../../core/models/department.model';
import { Role } from '../../../core/models/role.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss']
})
export class UserFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly departmentService = inject(DepartmentService);
  private readonly roleService = inject(RoleService);

  editId: string | null = null;
  loading = false;
  submitting = false;
  error = '';
  departments: Department[] = [];
  roles: Role[] = [];

  form = this.fb.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    role: ['', Validators.required],
    isActive: [true],
    departmentId: [null as string | null]
  });

  get isEditMode(): boolean { return !!this.editId; }
  get title(): string { return this.isEditMode ? 'Edit User' : 'New User'; }

  ngOnInit(): void {
    this.departmentService.getDepartments().subscribe({
      next: (depts) => { this.departments = depts; },
      error: () => {}
    });

    this.roleService.getRoles().subscribe({
      next: (roles) => {
        this.roles = roles;
        if (!this.isEditMode && roles.length > 0) {
          this.form.patchValue({ role: roles[0].name });
        }
      },
      error: () => {}
    });

    this.editId = this.route.snapshot.paramMap.get('id');
    if (this.editId) {
      this.loading = true;
      this.userService.getUserById(this.editId).subscribe({
        next: (user) => {
          this.form.patchValue({ ...user, departmentId: user.departmentId ?? null });
          this.loading = false;
        },
        error: () => { this.error = 'Failed to load user.'; this.loading = false; }
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting = true;
    this.error = '';

    const value = this.form.value as any;
    const deptId = value.departmentId || undefined;

    const request$ = this.isEditMode
      ? this.userService.updateUser(this.editId!, { ...value, departmentId: deptId } as any)
      : this.userService.createUser({ firstName: value.firstName!, lastName: value.lastName!, email: value.email!, role: value.role, departmentId: deptId });

    request$.subscribe({
      next: () => this.router.navigate(['/users']),
      error: () => { this.error = 'Failed to save user.'; this.submitting = false; }
    });
  }

  onCancel(): void {
    this.router.navigate(['/users']);
  }

  hasError(field: string, error: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.touched && ctrl?.hasError(error));
  }
}
