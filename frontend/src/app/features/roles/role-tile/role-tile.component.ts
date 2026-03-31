import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Role } from '../../../core/models/role.model';

@Component({
  selector: 'app-role-tile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './role-tile.component.html',
  styleUrls: ['./role-tile.component.scss']
})
export class RoleTileComponent {
  @Input() role!: Role;
  @Output() editRole = new EventEmitter<Role>();
  @Output() deleteRole = new EventEmitter<Role>();

  get initials(): string {
    return this.role.name
      .split(/\s+/)
      .slice(0, 2)
      .map(w => w.charAt(0).toUpperCase())
      .join('');
  }

  onEdit(event: MouseEvent): void {
    event.stopPropagation();
    this.editRole.emit(this.role);
  }

  onDelete(event: MouseEvent): void {
    event.stopPropagation();
    this.deleteRole.emit(this.role);
  }
}
