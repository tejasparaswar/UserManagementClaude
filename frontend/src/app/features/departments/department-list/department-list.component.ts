import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DepartmentService } from '../../../core/services/department.service';
import { Department } from '../../../core/models/department.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [CommonModule, ConfirmDialogComponent],
  templateUrl: './department-list.component.html',
  styleUrls: ['./department-list.component.scss']
})
export class DepartmentListComponent implements OnInit {
  private readonly departmentService = inject(DepartmentService);
  private readonly router = inject(Router);

  departments: Department[] = [];
  loading = false;
  error = '';
  showConfirm = false;
  departmentToDelete: Department | null = null;

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.loading = true;
    this.departmentService.getDepartments().subscribe({
      next: (departments) => { this.departments = departments; this.loading = false; },
      error: () => { this.error = 'Failed to load departments.'; this.loading = false; }
    });
  }

  onNew(): void {
    this.router.navigate(['/departments/new']);
  }

  onEdit(department: Department): void {
    this.router.navigate(['/departments', department.id, 'edit']);
  }

  onDeleteClick(department: Department): void {
    this.departmentToDelete = department;
    this.showConfirm = true;
  }

  onConfirmDelete(): void {
    if (!this.departmentToDelete) return;
    this.departmentService.deleteDepartment(this.departmentToDelete.id).subscribe({
      next: () => { this.showConfirm = false; this.departmentToDelete = null; this.loadDepartments(); },
      error: () => { this.error = 'Failed to delete department.'; this.showConfirm = false; }
    });
  }

  onCancelDelete(): void {
    this.showConfirm = false;
    this.departmentToDelete = null;
  }
}
