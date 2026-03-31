import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as XLSX from 'xlsx';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { UserService } from '../../../core/services/user.service';
import { DepartmentService } from '../../../core/services/department.service';
import { Department } from '../../../core/models/department.model';
import { UserRole, CreateUserRequest } from '../../../core/models/user.model';

const VALID_ROLES: UserRole[] = ['Admin', 'User', 'Viewer'];

interface ImportRow {
  rowNum: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  departmentName: string;
  isActive: boolean;
  errors: string[];
  status: 'valid' | 'invalid' | 'success' | 'failed';
  apiError?: string;
}

type ModalState = 'idle' | 'parsed' | 'importing' | 'done';

@Component({
  selector: 'app-import-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './import-users.component.html',
  styleUrls: ['./import-users.component.scss']
})
export class ImportUsersComponent implements OnChanges {
  private readonly userService = inject(UserService);
  private readonly deptService = inject(DepartmentService);

  @Input() visible = false;
  @Output() closed = new EventEmitter<void>();
  @Output() imported = new EventEmitter<void>();

  state: ModalState = 'idle';
  rows: ImportRow[] = [];
  departments: Department[] = [];
  existingEmails = new Set<string>();
  fileName = '';
  loadingData = false;
  importProgress = 0;

  get validRows(): ImportRow[] { return this.rows.filter(r => r.status === 'valid'); }
  get invalidRows(): ImportRow[] { return this.rows.filter(r => r.status === 'invalid'); }
  get successRows(): ImportRow[] { return this.rows.filter(r => r.status === 'success'); }
  get failedRows(): ImportRow[] { return this.rows.filter(r => r.status === 'failed'); }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible']?.currentValue === true) {
      this.reset();
      this.loadReferenceData();
    }
  }

  private loadReferenceData(): void {
    this.loadingData = true;
    forkJoin({
      departments: this.deptService.getDepartments(),
      users: this.userService.getUsers()
    }).subscribe({
      next: ({ departments, users }) => {
        this.departments = departments;
        this.existingEmails = new Set(users.map(u => u.email.toLowerCase()));
        this.loadingData = false;
      },
      error: () => { this.loadingData = false; }
    });
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.fileName = file.name;
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target!.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rawRows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

      // Track emails seen within this file to catch duplicates across rows
      const seenInFile = new Set<string>();
      this.rows = rawRows.map((raw, i) => this.parseRow(raw, i + 2, seenInFile));
      this.state = 'parsed';
    };
    reader.readAsArrayBuffer(file);
    input.value = '';
  }

  private parseRow(raw: Record<string, unknown>, rowNum: number, seenInFile: Set<string>): ImportRow {
    const get = (key: string): string =>
      String(raw[key] ?? raw[key.toLowerCase()] ?? raw[key.toUpperCase()] ?? '').trim();

    const firstName = get('First Name');
    const lastName = get('Last Name');
    const email = get('Email');
    const role = get('Role');
    const departmentName = get('Department');
    const activeRaw = get('Active').toLowerCase();
    const isActive = activeRaw === '' || activeRaw === 'true' || activeRaw === 'yes' || activeRaw === '1';

    const errors: string[] = [];

    if (!firstName) errors.push('First Name is required');
    if (!lastName) errors.push('Last Name is required');

    if (!email) {
      errors.push('Email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Email is invalid');
    } else {
      const emailLower = email.toLowerCase();
      if (this.existingEmails.has(emailLower)) {
        errors.push(`Email "${email}" already exists`);
      } else if (seenInFile.has(emailLower)) {
        errors.push(`Email "${email}" is duplicated in this file`);
      } else {
        seenInFile.add(emailLower);
      }
    }

    if (!role) errors.push('Role is required');
    else if (!VALID_ROLES.includes(role as UserRole)) errors.push(`Role "${role}" is invalid — must be Admin, User or Viewer`);

    if (departmentName) {
      const match = this.departments.find(
        d => d.name.toLowerCase() === departmentName.toLowerCase()
      );
      if (!match) errors.push(`Department "${departmentName}" does not exist`);
    }

    return {
      rowNum,
      firstName,
      lastName,
      email,
      role,
      departmentName,
      isActive,
      errors,
      status: errors.length === 0 ? 'valid' : 'invalid'
    };
  }

  onImport(): void {
    if (!this.validRows.length) return;
    this.state = 'importing';
    this.importProgress = 0;

    const requests = this.validRows.map(row => {
      const dept = this.departments.find(
        d => d.name.toLowerCase() === row.departmentName.toLowerCase()
      );
      const request: CreateUserRequest = {
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        role: row.role as UserRole,
        departmentId: dept?.id
      };
      return this.userService.createUser(request).pipe(
        catchError(err => {
          row.status = 'failed';
          row.apiError = err?.error?.message ?? err?.message ?? 'Upload failed';
          return of(null);
        })
      );
    });

    let completed = 0;
    const total = requests.length;

    forkJoin(requests).subscribe({
      next: (results) => {
        results.forEach((res, i) => {
          if (res !== null) {
            this.validRows[i].status = 'success';
          }
          completed++;
          this.importProgress = Math.round((completed / total) * 100);
        });
        this.state = 'done';
        if (this.successRows.length > 0) this.imported.emit();
      }
    });
  }

  onClose(): void {
    this.reset();
    this.closed.emit();
  }

  private reset(): void {
    this.state = 'idle';
    this.rows = [];
    this.fileName = '';
    this.importProgress = 0;
  }
}
