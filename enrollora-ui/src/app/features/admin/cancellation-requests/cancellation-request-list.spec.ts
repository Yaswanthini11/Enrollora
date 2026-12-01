import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { CancellationRequestService } from './cancellation-request.service';
import { CancellationRequestList } from './cancellation-request-list';
import { CancellationResponse } from './cancellation-request.models';

describe('CancellationRequestList', () => {
  let component: CancellationRequestList;
  let fixture: ComponentFixture<CancellationRequestList>;
  let cancellationService: {
    getCancellationRequests: ReturnType<typeof vi.fn>;
    approveCancellationRequest: ReturnType<typeof vi.fn>;
    rejectCancellationRequest: ReturnType<typeof vi.fn>;
  };

  const request: CancellationResponse = {
    cancellationRequestId: 12,
    enrollmentId: 4,
    studentId: 7,
    studentName: 'Test Student',
    studentEmail: 'student@example.com',
    courseName: 'Angular',
    reason: 'Schedule conflict',
    status: 0,
    requestedAt: '2026-12-01T10:00:00Z',
    reviewedAt: null,
    adminRemarks: null,
  };

  beforeEach(async () => {
    cancellationService = {
      getCancellationRequests: vi.fn().mockReturnValue(
        of({
          items: [request],
          pageNumber: 1,
          pageSize: 10,
          totalRecords: 1,
          totalPages: 1,
        }),
      ),
      approveCancellationRequest: vi.fn().mockReturnValue(of(request)),
      rejectCancellationRequest: vi.fn().mockReturnValue(of(request)),
    };

    await TestBed.configureTestingModule({
      imports: [CancellationRequestList],
      providers: [
        { provide: CancellationRequestService, useValue: cancellationService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CancellationRequestList);
    component = fixture.componentInstance;
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load request data on initialization', () => {
    expect(cancellationService.getCancellationRequests).toHaveBeenCalled();
    expect(component.cancellationRequests()).toEqual([request]);
    expect(component.totalRecords).toBe(1);
    expect(component.totalPages).toBe(1);
  });

  it('should show the load error and stop loading', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    cancellationService.getCancellationRequests.mockReturnValue(
      throwError(() => ({ error: { message: 'Unable to load.' } })),
    );

    component.loadCancellationRequests();

    expect(component.errorMessage()).toBe('Unable to load.');
    expect(component.isLoading()).toBe(false);
  });

  it('should search from the first page', () => {
    component.pageNumber = 3;
    component.searchTerm = '  Test  ';

    component.searchRequests();

    expect(component.pageNumber).toBe(1);
    expect(cancellationService.getCancellationRequests).toHaveBeenCalledWith(
      1,
      10,
      { search: 'Test', status: null },
    );
  });

  it('should filter by status from the first page', () => {
    component.pageNumber = 3;
    component.filterByStatus(1);

    expect(component.selectedStatus).toBe(1);
    expect(component.pageNumber).toBe(1);
  });

  it('should not review a request when confirmation is cancelled', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    component.approveRequest(request);
    component.rejectRequest(request);

    expect(cancellationService.approveCancellationRequest).not.toHaveBeenCalled();
    expect(cancellationService.rejectCancellationRequest).not.toHaveBeenCalled();
  });

  it('should approve a confirmed request', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    component.approveRequest(request);

    expect(cancellationService.approveCancellationRequest).toHaveBeenCalledWith(
      12,
      { adminRemarks: '' },
    );
    expect(component.successMessage()).toContain('approved successfully');
    expect(component.processingId()).toBeNull();
  });

  it('should reject a confirmed request', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    component.rejectRequest(request);

    expect(cancellationService.rejectCancellationRequest).toHaveBeenCalledWith(
      12,
      { adminRemarks: '' },
    );
    expect(component.successMessage()).toContain('rejected successfully');
  });

  it('should show review errors and stop processing', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    cancellationService.approveCancellationRequest.mockReturnValue(
      throwError(() => ({ error: { message: 'Review failed.' } })),
    );

    component.approveRequest(request);

    expect(component.errorMessage()).toBe('Review failed.');
    expect(component.processingId()).toBeNull();
  });

  it('should navigate pages and change page size', () => {
    component.totalPages = 3;
    component.pageNumber = 1;
    component.nextPage();
    expect(component.pageNumber).toBe(2);

    component.previousPage();
    expect(component.pageNumber).toBe(1);

    component.previousPage();
    expect(component.pageNumber).toBe(1);

    component.changePageSize(20);
    expect(component.pageSize).toBe(20);
    expect(component.pageNumber).toBe(1);
  });

  it('should return status labels and CSS classes', () => {
    expect(component.getStatusLabel(0)).toBe('Pending');
    expect(component.getStatusLabel(1)).toBe('Approved');
    expect(component.getStatusLabel(2)).toBe('Rejected');
    expect(component.getStatusLabel(9)).toBe('Unknown');
    expect(component.getStatusClass(0)).toBe('status-pending');
    expect(component.getStatusClass(1)).toBe('status-approved');
    expect(component.getStatusClass(2)).toBe('status-rejected');
    expect(component.getStatusClass(9)).toBe('');
  });

  it('should render success, error, loading, and request states', () => {
    component.successMessage.set('Request approved.');
    component.errorMessage.set('Review warning.');
    component.isLoading.set(false);
    component.totalPages = 2;
    component.pageNumber = 1;
    component.cancellationRequests.set([
      request,
      { ...request, cancellationRequestId: 13, status: 1 },
      { ...request, cancellationRequestId: 14, status: 2 },
    ]);

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Request approved.');
    expect(fixture.nativeElement.textContent).toContain('Review warning.');
    expect(fixture.nativeElement.textContent).toContain('Pending');
    expect(fixture.nativeElement.textContent).toContain('Approved');
    expect(fixture.nativeElement.textContent).toContain('Rejected');

    component.isLoading.set(true);
    component.cancellationRequests.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Loading cancellation requests...',
    );

    component.isLoading.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'No cancellation requests found.',
    );
  });
});
