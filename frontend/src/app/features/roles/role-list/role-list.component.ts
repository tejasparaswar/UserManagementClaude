import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RoleService } from '../../../core/services/role.service';
import { Role } from '../../../core/models/role.model';
import { RoleTileComponent } from '../role-tile/role-tile.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [CommonModule, RoleTileComponent, ConfirmDialogComponent],
  templateUrl: './role-list.component.html',
  styleUrls: ['./role-list.component.scss']
})
export class RoleListComponent implements OnInit {
  private readonly roleService = inject(RoleService);
  private readonly router = inject(Router);

  roles: Role[] = [];
  loading = false;
  error = '';
  showConfirm = false;
  roleToDelete: Role | null = null;

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.loading = true;
    this.roleService.getRoles().subscribe({
      next: (roles) => { this.roles = roles; this.loading = false; },
      error: () => { this.error = 'Failed to load roles.'; this.loading = false; }
    });
  }

  onNew(): void {
    this.router.navigate(['/roles/new']);
  }

  onEdit(role: Role): void {
    this.router.navigate(['/roles', role.id, 'edit']);
  }

  onDeleteClick(role: Role): void {
    this.roleToDelete = role;
    this.showConfirm = true;
  }

  onConfirmDelete(): void {
    if (!this.roleToDelete) return;
    this.roleService.deleteRole(this.roleToDelete.id).subscribe({
      next: () => { this.showConfirm = false; this.roleToDelete = null; this.loadRoles(); },
      error: () => { this.error = 'Failed to delete role.'; this.showConfirm = false; }
    });
  }

  onCancelDelete(): void {
    this.showConfirm = false;
    this.roleToDelete = null;
  }
}
