import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxExtendedPdfViewerModule, NgxExtendedPdfViewerService } from 'ngx-extended-pdf-viewer';
import { UserService } from '../../../core/services/user.service';
import { UserDocumentService } from '../../../core/services/user-document.service';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';
import { UserDocument } from '../../../core/models/user-document.model';

@Component({
  selector: 'app-user-docs',
  standalone: true,
  imports: [CommonModule, NgxExtendedPdfViewerModule],
  providers: [NgxExtendedPdfViewerService],
  templateUrl: './user-docs.component.html',
  styleUrls: ['./user-docs.component.scss']
})
export class UserDocsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  readonly docService = inject(UserDocumentService);
  readonly auth = inject(AuthService);
  private readonly pdfViewerService = inject(NgxExtendedPdfViewerService);

  user: User | null = null;
  documents: UserDocument[] = [];
  loading = true;
  uploading = false;
  error = '';
  uploadError = '';
  successMsg = '';
  savingAnnotations = false;

  viewerDoc: UserDocument | null = null;
  viewerBlobUrl = '';
  viewerLoading = false;
  showViewer = false;

  confirmDeleteDoc: UserDocument | null = null;

  get isAdmin(): boolean { return this.auth.isAdmin; }

  get initials(): string {
    if (!this.user) return '';
    return `${this.user.firstName.charAt(0)}${this.user.lastName.charAt(0)}`.toUpperCase();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.userService.getUserById(id).subscribe({
      next: (u) => { this.user = u; this.loadDocuments(); },
      error: () => { this.error = 'User not found.'; this.loading = false; }
    });
  }

  loadDocuments(): void {
    if (!this.user) return;
    this.docService.getDocuments(this.user.id).subscribe({
      next: (docs) => { this.documents = docs; this.loading = false; },
      error: () => { this.error = 'Failed to load documents.'; this.loading = false; }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length || !this.user) return;
    const file = input.files[0];
    input.value = '';

    this.uploading = true;
    this.uploadError = '';
    this.successMsg = '';

    this.docService.uploadDocument(this.user.id, file).subscribe({
      next: (doc) => {
        this.documents = [doc, ...this.documents];
        this.successMsg = `"${doc.fileName}" uploaded successfully.`;
        this.uploading = false;
      },
      error: (err) => {
        this.uploadError = err?.error ?? 'Failed to upload document.';
        this.uploading = false;
      }
    });
  }

  openViewer(doc: UserDocument): void {
    this.viewerDoc = doc;
    this.viewerBlobUrl = '';
    this.viewerLoading = true;
    this.showViewer = true;

    this.docService.getFileBlob(this.user!.id, doc.id).subscribe({
      next: (blob) => {
        this.viewerBlobUrl = URL.createObjectURL(blob);
        this.viewerLoading = false;
      },
      error: () => {
        this.viewerLoading = false;
        this.error = 'Failed to load document for preview.';
        this.showViewer = false;
      }
    });
  }

  closeViewer(): void {
    this.showViewer = false;
    this.viewerDoc = null;
    if (this.viewerBlobUrl) {
      URL.revokeObjectURL(this.viewerBlobUrl);
      this.viewerBlobUrl = '';
    }
  }

  async saveAnnotatedPdf(): Promise<void> {
    if (!this.viewerDoc || !this.user) return;
    this.savingAnnotations = true;
    this.successMsg = '';
    this.uploadError = '';
    try {
      const blob = await this.pdfViewerService.getCurrentDocumentAsBlob();
      if (!blob) { this.uploadError = 'Could not export annotated PDF.'; return; }
      const baseName = this.getBaseFileName(this.viewerDoc.fileName);
      const escaped = baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const existingVersions = this.documents.filter(d =>
        new RegExp(`^${escaped}_v\\d+\\.pdf$`, 'i').test(d.fileName)
      ).length;
      const fileName = `${baseName}_v${existingVersions + 1}.pdf`;
      const file = new File([blob], fileName, { type: 'application/pdf' });
      this.docService.uploadDocument(this.user.id, file).subscribe({
        next: (doc) => {
          this.documents = [doc, ...this.documents];
          this.successMsg = `Annotated PDF saved as "${doc.fileName}".`;
          this.savingAnnotations = false;
          this.closeViewer();
        },
        error: () => {
          this.uploadError = 'Failed to save annotated PDF.';
          this.savingAnnotations = false;
        }
      });
    } catch {
      this.uploadError = 'Failed to export annotated PDF.';
      this.savingAnnotations = false;
    }
  }

  getBaseFileName(fileName: string): string {
    return fileName.replace(/(_v\d+)?\.pdf$/i, '');
  }

  getVersionNumber(fileName: string): number | null {
    const match = fileName.match(/_v(\d+)\.pdf$/i);
    return match ? parseInt(match[1], 10) : null;
  }

  isLatestVersion(doc: UserDocument): boolean {
    const ver = this.getVersionNumber(doc.fileName);
    if (ver === null) return false;
    const base = this.getBaseFileName(doc.fileName);
    const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return !this.documents.some(d => {
      const dVer = this.getVersionNumber(d.fileName);
      return dVer !== null && dVer > ver && new RegExp(`^${escaped}_v\\d+\\.pdf$`, 'i').test(d.fileName);
    });
  }

  promptDelete(doc: UserDocument): void {
    this.confirmDeleteDoc = doc;
  }

  confirmDelete(): void {
    if (!this.confirmDeleteDoc || !this.user) return;
    const docId = this.confirmDeleteDoc.id;
    const docName = this.confirmDeleteDoc.fileName;
    this.confirmDeleteDoc = null;

    this.docService.deleteDocument(this.user.id, docId).subscribe({
      next: () => {
        this.documents = this.documents.filter(d => d.id !== docId);
        this.successMsg = `"${docName}" deleted.`;
      },
      error: () => { this.error = 'Failed to delete document.'; }
    });
  }

  cancelDelete(): void {
    this.confirmDeleteDoc = null;
  }

  isPreviewable(doc: UserDocument): boolean {
    return doc.contentType === 'application/pdf' || doc.contentType.startsWith('image/');
  }

  isImage(doc: UserDocument): boolean {
    return doc.contentType.startsWith('image/');
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  getFileIcon(contentType: string): string {
    if (contentType === 'application/pdf') return 'pdf';
    if (contentType.startsWith('image/')) return 'image';
    if (contentType.includes('word')) return 'word';
    if (contentType.includes('excel') || contentType.includes('spreadsheet')) return 'excel';
    return 'file';
  }

  onBack(): void {
    this.router.navigate(['/users']);
  }
}
