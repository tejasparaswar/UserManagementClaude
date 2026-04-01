import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { UserTileComponent } from '../user-tile/user-tile.component';
import { UserSearchComponent, UserSearchCriteria } from '../user-search/user-search.component';
import { ImportUsersComponent } from '../import-users/import-users.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, ConfirmDialogComponent, UserTileComponent, UserSearchComponent, ImportUsersComponent],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {
  private readonly userService = inject(UserService);
  readonly auth = inject(AuthService);
  readonly router = inject(Router);

  get isAdmin(): boolean { return this.auth.isAdmin; }

  users: User[] = [];
  loading = false;
  error = '';
  showConfirm = false;
  userToDelete: User | null = null;
  criteria: UserSearchCriteria = { query: '', activeOnly: true };
  showImport = false;
  viewMode: 'tiles' | 'grid' = 'tiles';

  get filteredUsers(): User[] {
    const { query, activeOnly } = this.criteria;
    const q = query.toLowerCase();
    return this.users.filter(u => {
      if (activeOnly && !u.isActive) return false;
      if (!q) return true;
      return (
        u.firstName.toLowerCase().includes(q) ||
        u.lastName.toLowerCase().includes(q) ||
        (u.departmentName ?? '').toLowerCase().includes(q)
      );
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getUsers().subscribe({
      next: (users) => { this.users = users; this.loading = false; },
      error: () => { this.error = 'Failed to load users.'; this.loading = false; }
    });
  }

  onNew(): void {
    this.router.navigate(['/users/new']);
  }

  onImportComplete(): void {
    this.showImport = false;
    this.loadUsers();
  }

  onSearchChange(criteria: UserSearchCriteria): void {
    this.criteria = criteria;
  }

  onToggleStatus(user: User): void {
    this.userService.toggleStatus(user).subscribe({
      next: () => { this.loadUsers(); },
      error: () => { this.error = 'Failed to update user status.'; }
    });
  }

  onDeleteClick(user: User): void {
    this.userToDelete = user;
    this.showConfirm = true;
  }

  onConfirmDelete(): void {
    if (!this.userToDelete) return;
    this.userService.deleteUser(this.userToDelete.id).subscribe({
      next: () => { this.showConfirm = false; this.userToDelete = null; this.loadUsers(); },
      error: () => { this.error = 'Failed to delete user.'; this.showConfirm = false; }
    });
  }

  onCancelDelete(): void {
    this.showConfirm = false;
    this.userToDelete = null;
  }
}
