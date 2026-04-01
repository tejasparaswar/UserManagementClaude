import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-tile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-tile.component.html',
  styleUrls: ['./user-tile.component.scss']
})
export class UserTileComponent {
  private readonly router = inject(Router);

  @Input() user!: User;
  @Input() navigateOnClick = true;
  @Input() isAdmin = true;
  @Output() deleteUser = new EventEmitter<User>();
  @Output() toggleStatus = new EventEmitter<User>();

  private static readonly KNOWN_ROLE_CLASSES = new Set(['admin', 'user', 'viewer']);

  get initials(): string {
    return `${this.user.firstName.charAt(0)}${this.user.lastName.charAt(0)}`.toUpperCase();
  }

  get roleBadgeClass(): string {
    const lower = this.user.role.toLowerCase();
    return UserTileComponent.KNOWN_ROLE_CLASSES.has(lower) ? `badge-${lower}` : 'badge-custom';
  }

  onTileClick(): void {
    if (this.navigateOnClick && this.isAdmin) {
      this.router.navigate(['/users', this.user.id, 'edit']);
    }
  }

  onToggleClick(event: MouseEvent): void {
    event.stopPropagation();
    this.toggleStatus.emit(this.user);
  }

  onAddressClick(event: MouseEvent): void {
    event.stopPropagation();
    this.router.navigate(['/users', this.user.id, 'address']);
  }

  onDocsClick(event: MouseEvent): void {
    event.stopPropagation();
    this.router.navigate(['/users', this.user.id, 'docs']);
  }

  onDeleteClick(event: MouseEvent): void {
    event.stopPropagation();
    this.deleteUser.emit(this.user);
  }
}
