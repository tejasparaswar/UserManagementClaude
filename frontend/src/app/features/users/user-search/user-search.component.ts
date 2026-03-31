import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';

export interface UserSearchCriteria {
  query: string;
  activeOnly: boolean;
}

@Component({
  selector: 'app-user-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-search.component.html',
  styleUrls: ['./user-search.component.scss']
})
export class UserSearchComponent implements OnInit, OnDestroy {
  @Output() searchChange = new EventEmitter<UserSearchCriteria>();

  readonly searchControl = new FormControl('', { nonNullable: true });
  activeOnly = true;

  private readonly destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => this.emit());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setActiveOnly(value: boolean): void {
    this.activeOnly = value;
    this.emit();
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  private emit(): void {
    this.searchChange.emit({
      query: this.searchControl.value.trim(),
      activeOnly: this.activeOnly
    });
  }
}
