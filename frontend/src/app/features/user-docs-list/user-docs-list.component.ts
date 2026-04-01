import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-user-docs-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-docs-list.component.html',
  styleUrls: ['./user-docs-list.component.scss']
})
export class UserDocsListComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  users: User[] = [];
  loading = true;
  error = '';
  searchQuery = '';

  get filteredUsers(): User[] {
    const q = this.searchQuery.toLowerCase();
    if (!q) return this.users;
    return this.users.filter(u =>
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.departmentName ?? '').toLowerCase().includes(q)
    );
  }

  get initials(): (u: User) => string {
    return (u) => `${u.firstName.charAt(0)}${u.lastName.charAt(0)}`.toUpperCase();
  }

  ngOnInit(): void {
    this.userService.getUsers().subscribe({
      next: (users) => { this.users = users; this.loading = false; },
      error: () => { this.error = 'Failed to load users.'; this.loading = false; }
    });
  }

  openDocs(user: User): void {
    this.router.navigate(['/users', user.id, 'docs']);
  }
}
