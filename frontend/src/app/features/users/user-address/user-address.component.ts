import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { UserAddressService } from '../../../core/services/user-address.service';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';
import { UserAddress, UpsertUserAddressRequest } from '../../../core/models/user-address.model';

@Component({
  selector: 'app-user-address',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-address.component.html',
  styleUrls: ['./user-address.component.scss']
})
export class UserAddressComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly addressService = inject(UserAddressService);
  readonly auth = inject(AuthService);

  user: User | null = null;
  address: UserAddress | null = null;
  loading = true;
  saving = false;
  error = '';
  successMsg = '';

  form: UpsertUserAddressRequest = { fullAddress: '', city: '', country: '' };

  get isAdmin(): boolean { return this.auth.isAdmin; }

  get initials(): string {
    if (!this.user) return '';
    return `${this.user.firstName.charAt(0)}${this.user.lastName.charAt(0)}`.toUpperCase();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.userService.getUserById(id).subscribe({
      next: (user) => {
        this.user = user;
        this.loadAddress(id);
      },
      error: () => {
        this.error = 'User not found.';
        this.loading = false;
      }
    });
  }

  private loadAddress(userId: string): void {
    this.addressService.getAddress(userId).subscribe({
      next: (addr) => {
        this.address = addr;
        if (addr) {
          this.form = { fullAddress: addr.fullAddress, city: addr.city, country: addr.country };
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onSave(): void {
    if (!this.user) return;
    this.saving = true;
    this.error = '';
    this.successMsg = '';
    this.addressService.saveAddress(this.user.id, this.form).subscribe({
      next: (addr) => {
        this.address = addr;
        this.successMsg = 'Address saved successfully.';
        this.saving = false;
      },
      error: () => {
        this.error = 'Failed to save address.';
        this.saving = false;
      }
    });
  }

  onBack(): void {
    this.router.navigate(['/users']);
  }
}
