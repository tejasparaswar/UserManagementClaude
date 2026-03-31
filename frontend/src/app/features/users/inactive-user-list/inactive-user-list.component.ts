import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../core/models/user.model';
import { UserTileComponent } from '../user-tile/user-tile.component';

@Component({
  selector: 'app-inactive-user-list',
  standalone: true,
  imports: [CommonModule, UserTileComponent],
  templateUrl: './inactive-user-list.component.html',
  styleUrls: ['./inactive-user-list.component.scss']
})
export class InactiveUserListComponent implements OnInit {
  private readonly userService = inject(UserService);

  users: User[] = [];
  loading = false;
  error = '';

  get inactiveUsers(): User[] {
    return this.users.filter(u => !u.isActive);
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

  onToggleStatus(user: User): void {
    this.userService.toggleStatus(user).subscribe({
      next: () => { this.loadUsers(); },
      error: () => { this.error = 'Failed to activate user.'; }
    });
  }
}
