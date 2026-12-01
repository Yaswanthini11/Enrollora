import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { EnrollmentService } from '../../enrollments/enrollment.service';
import { StudentCancellationRequestService } from './cancellation-request.service';
import { CancellationRequestList } from './cancellation-request-list';
import { CancellationResponse } from './cancellation-request.models';

describe('StudentCancellationRequestList', () => {
  let component: CancellationRequestList;
  let fixture: ComponentFixture<CancellationRequestList>;
  let enrollmentService: { getMyEnrollments: ReturnType<typeof vi.fn> };
  let cancellationService: {
    getMyCancellationRequests: ReturnType<typeof vi.fn>;
    createCancellationRequest: ReturnType<typeof vi.fn>;
  };

  const enrollment = {
    enrollmentId: 4,
    studentId: 7,
    studentName: 'Test Student',
    courseId: 3,
    courseName: 'Angular',
    status: 0,
    enrolledAt: '2026-12-01T10:00:00Z',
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
    enrollmentService = {
      getMyEnrollments: vi.fn().mockReturnValue(
        of({
          items: [enrollment, { ...enrollment, enrollmentId: 5, status: 1 }],
          pageNumber: 1,
          pageSize: 100,
          totalRecords: 2,
          totalPages: 1,
        }),
      ),
    };
    cancellationService = {
      getMyCancellationRequests: vi.fn().mockReturnValue(
        of({
          items: [request],
          pageNumber: 1,
          pageSize: 10,
          totalRecords: 1,
          totalPages: 1,
        }),
      ),
      createCancellationRequest: vi.fn().mockReturnValue(of(request)),
    };

    await TestBed.configureTestingModule({
      imports: [CancellationRequestList],
      providers: [
        { provide: EnrollmentService, useValue: enrollmentService },
        { provide: StudentCancellationRequestService, useValue: cancellationService },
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

  it('should load active enrollments and cancellation requests', () => {
    expect(enrollmentService.getMyEnrollments).toHaveBeenCalledWith(1, 100);
    expect(cancellationService.getMyCancellationRequests).toHaveBeenCalled();
    expect(component.enrollments()).toEqual([enrollment]);
    expect(component.cancellationRequests()).toEqual([request]);
  });

  it('should detect a pending request for an enrollment', () => {
    expect(component.hasPendingRequest(4)).toBe(true);
    expect(component.hasPendingRequest(5)).toBe(false);
  });

  it('should validate missing enrollment and reason', () => {
    component.submitRequest();
    expect(component.errorMessage()).toBe('Please select an enrollment.');

    component.selectedEnrollmentId = 4;
    component.reason = '   ';
    component.submitRequest();
    expect(component.errorMessage()).toBe('Please enter a reason for cancellation.');
  });

  it('should reject reasons longer than 1000 characters', () => {
    component.selectedEnrollmentId = 5;
    component.reason = 'x'.repeat(1001);
    component.submitRequest();

    expect(component.errorMessage()).toBe(
      'The reason cannot exceed 1000 characters.',
    );
  });

  it('should reject duplicate pending requests', () => {
    component.selectedEnrollmentId = 4;
    component.reason = 'Schedule conflict';
    component.submitRequest();

    expect(component.errorMessage()).toBe(
      'A pending cancellation request already exists for this enrollment.',
    );
  });

  it('should submit a cancellation request successfully', () => {
    component.selectedEnrollmentId = 5;
    component.reason = '  Schedule conflict  ';
    component.submitRequest();

    expect(cancellationService.createCancellationRequest).toHaveBeenCalledWith(
      5,
      { reason: 'Schedule conflict' },
    );
    expect(component.successMessage()).toContain('submitted successfully');
    expect(component.reason).toBe('');
    expect(component.selectedEnrollmentId).toBeNull();
  });

  it('should show enrollment and cancellation load errors', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    enrollmentService.getMyEnrollments.mockReturnValue(
      throwError(() => ({ error: { detail: 'Enrollment unavailable.' } })),
    );
    cancellationService.getMyCancellationRequests.mockReturnValue(
      throwError(() => ({ error: { message: 'Requests unavailable.' } })),
    );

    component.loadEnrollments();
    component.loadCancellationRequests();

    expect(component.errorMessage()).toBe('Requests unavailable.');
    expect(component.isLoading()).toBe(false);
  });

  it('should show submission errors', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    cancellationService.createCancellationRequest.mockReturnValue(
      throwError(() => ({ error: { title: 'Submission failed.' } })),
    );
    component.selectedEnrollmentId = 5;
    component.reason = 'Schedule conflict';

    component.submitRequest();

    expect(component.errorMessage()).toBe('Submission failed.');
    expect(component.isSubmitting()).toBe(false);
  });

  it('should return status labels and classes', () => {
    expect(component.statusLabel(0)).toBe('Pending');
    expect(component.statusLabel(1)).toBe('Approved');
    expect(component.statusLabel(2)).toBe('Rejected');
    expect(component.statusLabel(9)).toBe('Unknown');
    expect(component.statusClass(0)).toBe('pending');
    expect(component.statusClass(1)).toBe('approved');
    expect(component.statusClass(2)).toBe('rejected');
    expect(component.statusClass(9)).toBe('');
  });

  it('should navigate cancellation request pages', () => {
    component.totalPages.set(3);
    component.pageNumber.set(1);
    component.nextPage();
    expect(component.pageNumber()).toBe(2);

    component.previousPage();
    expect(component.pageNumber()).toBe(1);
    component.previousPage();
    expect(component.pageNumber()).toBe(1);
  });

  it('should render success, error, loading, and request states', () => {
    component.successMessage.set('Request submitted.');
    component.errorMessage.set('Submission warning.');
    component.isLoading.set(false);
    component.totalPages.set(2);
    component.pageNumber.set(1);
    component.cancellationRequests.set([
      request,
      { ...request, cancellationRequestId: 13, status: 1, adminRemarks: 'Approved' },
      { ...request, cancellationRequestId: 14, status: 2, adminRemarks: 'Rejected' },
    ]);

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Request submitted.');
    expect(fixture.nativeElement.textContent).toContain('Submission warning.');
    expect(fixture.nativeElement.textContent).toContain('Pending');
    expect(fixture.nativeElement.textContent).toContain('Approved');
    expect(fixture.nativeElement.textContent).toContain('Rejected');

    component.isLoading.set(true);
    component.cancellationRequests.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Loading your cancellation requests...',
    );

    component.isLoading.set(false);
    component.enrollments.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      "You don't have any active enrollments available for cancellation.",
    );
    expect(fixture.nativeElement.textContent).toContain(
      'No cancellation requests yet',
    );

    component.isSubmitting.set(true);
    fixture.detectChanges();
  });
});
