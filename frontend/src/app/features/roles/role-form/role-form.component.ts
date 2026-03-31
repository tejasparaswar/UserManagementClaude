import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RoleService } from '../../../core/services/role.service';

@Component({
  selector: 'app-role-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './role-form.component.html',
  styleUrls: ['./role-form.component.scss']
})
export class RoleFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly roleService = inject(RoleService);

  editId: string | null = null;
  loading = false;
  submitting = false;
  error = '';

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', Validators.maxLength(500)]
  });

  get isEditMode(): boolean { return !!this.editId; }
  get title(): string { return this.isEditMode ? 'Edit Role' : 'New Role'; }

  ngOnInit(): void {
    this.editId = this.route.snapshot.paramMap.get('id');
    if (this.editId) {
      this.loading = true;
      this.roleService.getRoleById(this.editId).subscribe({
        next: (role) => { this.form.patchValue(role); this.loading = false; },
        error: () => { this.error = 'Failed to load role.'; this.loading = false; }
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting = true;
    this.error = '';

    const value = this.form.value;
    const payload = { name: value.name!, description: value.description || undefined };

    const request$ = this.isEditMode
      ? this.roleService.updateRole(this.editId!, payload)
      : this.roleService.createRole(payload);

    request$.subscribe({
      next: () => this.router.navigate(['/roles']),
      error: () => { this.error = 'Failed to save role.'; this.submitting = false; }
    });
  }

  onCancel(): void {
    this.router.navigate(['/roles']);
  }

  hasError(field: string, error: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.touched && ctrl?.hasError(error));
  }
}
