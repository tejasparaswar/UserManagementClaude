import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DepartmentService } from '../../../core/services/department.service';

@Component({
  selector: 'app-department-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './department-form.component.html',
  styleUrls: ['./department-form.component.scss']
})
export class DepartmentFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly departmentService = inject(DepartmentService);

  editId: string | null = null;
  loading = false;
  submitting = false;
  error = '';

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', Validators.maxLength(500)]
  });

  get isEditMode(): boolean { return !!this.editId; }
  get title(): string { return this.isEditMode ? 'Edit Department' : 'New Department'; }

  ngOnInit(): void {
    this.editId = this.route.snapshot.paramMap.get('id');
    if (this.editId) {
      this.loading = true;
      this.departmentService.getDepartmentById(this.editId).subscribe({
        next: (dept) => { this.form.patchValue(dept); this.loading = false; },
        error: () => { this.error = 'Failed to load department.'; this.loading = false; }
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
      ? this.departmentService.updateDepartment(this.editId!, payload)
      : this.departmentService.createDepartment(payload);

    request$.subscribe({
      next: () => this.router.navigate(['/departments']),
      error: () => { this.error = 'Failed to save department.'; this.submitting = false; }
    });
  }

  onCancel(): void {
    this.router.navigate(['/departments']);
  }

  hasError(field: string, error: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.touched && ctrl?.hasError(error));
  }
}
