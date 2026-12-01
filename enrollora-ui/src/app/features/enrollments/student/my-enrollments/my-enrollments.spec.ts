import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { PagedResult } from '../../../../shared/models/paged-result.model';
import { EnrollmentResponse } from '../../enrollment.models';
import { EnrollmentService } from '../../enrollment.service';
import { MyEnrollments } from './my-enrollments';

describe('MyEnrollments', () => {
  let component: MyEnrollments;
  let fixture: ComponentFixture<MyEnrollments>;
  let enrollmentService: { getMyEnrollments: ReturnType<typeof vi.fn> };

  const createEnrollment = (
    overrides: Partial<EnrollmentResponse> = {},
  ): EnrollmentResponse => ({
    enrollmentId: 1,
    studentId: 10,
    studentName: 'Test Student',
    studentEmail: 'student@example.com',
    courseId: 5,
    courseName: 'Angular Fundamentals',
    enrolledAt: '2026-11-20T00:00:00Z',
    status: 0,
    ...overrides,
  });

  const createPage = (
    items: EnrollmentResponse[],
    pageNumber = 1,
    totalPages = 1,
  ): PagedResult<EnrollmentResponse> => ({
    items,
    pageNumber,
    pageSize: 10,
    totalRecords: items.length,
    totalPages,
  });

  beforeEach(async () => {
    enrollmentService = {
      getMyEnrollments: vi.fn().mockReturnValue(of(createPage([]))),
    };

    await TestBed.configureTestingModule({
      imports: [MyEnrollments],
      providers: [
        { provide: EnrollmentService, useValue: enrollmentService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MyEnrollments);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load enrollments and render their statuses and pagination', () => {
    const enrollments = [
      createEnrollment(),
      createEnrollment({
        enrollmentId: 2,
        courseId: 6,
        courseName: 'TypeScript Essentials',
        status: 1,
      }),
    ];
    enrollmentService.getMyEnrollments.mockReturnValue(
      of(createPage(enrollments, 1, 2)),
    );

    fixture.detectChanges();

    expect(enrollmentService.getMyEnrollments).toHaveBeenCalledWith(1, 10);
    expect(component.enrollments()).toEqual(enrollments);
    expect(component.totalRecords()).toBe(2);
    expect(component.totalPages()).toBe(2);
    expect(component.isLoading()).toBe(false);

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(2);
    expect(rows[0].querySelector('.status-badge')?.classList.contains('active')).toBe(true);
    expect(rows[1].querySelector('.status-badge')?.classList.contains('cancelled')).toBe(true);

    const paginationButtons = fixture.nativeElement.querySelectorAll(
      '.pagination button',
    ) as NodeListOf<HTMLButtonElement>;
    expect(paginationButtons[0].disabled).toBe(true);
    expect(paginationButtons[1].disabled).toBe(false);

    paginationButtons[1].click();
    fixture.detectChanges();

    expect(component.pageNumber()).toBe(2);
    expect(paginationButtons[0].disabled).toBe(false);
    expect(paginationButtons[1].disabled).toBe(true);

    paginationButtons[0].click();
    fixture.detectChanges();

    expect(component.pageNumber()).toBe(1);
  });

  it('should show an API error when enrollments fail to load', () => {
    enrollmentService.getMyEnrollments.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            error: { detail: 'Unable to retrieve enrollments.' },
          }),
      ),
    );

    component.loadEnrollments();
    fixture.detectChanges();

    expect(component.errorMessage()).toBe('Unable to retrieve enrollments.');
    expect(component.isLoading()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain(
      'Unable to retrieve enrollments.',
    );
  });

  it('should render a loading state while enrollments are being fetched', () => {
    fixture.detectChanges();
    component.isLoading.set(true);

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Loading your enrollments...',
    );
  });

  it('should render the empty state when there are no enrollments', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No enrollments yet');
    expect(fixture.nativeElement.querySelector('table')).toBeNull();
  });

  it('should retry loading enrollments from the error state', () => {
    fixture.detectChanges();
    component.errorMessage.set('Temporary error.');
    fixture.detectChanges();

    const retryButton = fixture.nativeElement.querySelector(
      '.retry-btn',
    ) as HTMLButtonElement;
    retryButton.click();
    fixture.detectChanges();

    expect(enrollmentService.getMyEnrollments).toHaveBeenCalledTimes(2);
    expect(component.errorMessage()).toBe('');
    expect(fixture.nativeElement.textContent).toContain('No enrollments yet');
  });

  it('should return the correct label for active and cancelled enrollments', () => {
    expect(component.statusLabel(0)).toBe('Active');
    expect(component.statusLabel(1)).toBe('Cancelled');
  });

  it('should paginate only within the available page range', () => {
    component.totalPages.set(2);

    component.nextPage();

    expect(component.pageNumber()).toBe(2);
    expect(enrollmentService.getMyEnrollments).toHaveBeenCalledWith(2, 10);

    component.nextPage();
    component.previousPage();

    expect(component.pageNumber()).toBe(1);
    expect(enrollmentService.getMyEnrollments).toHaveBeenCalledTimes(2);

    component.previousPage();

    expect(component.pageNumber()).toBe(1);
    expect(enrollmentService.getMyEnrollments).toHaveBeenCalledTimes(2);
  });
});
