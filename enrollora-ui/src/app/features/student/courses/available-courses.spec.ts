import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { CourseResponse } from '../../admin/courses/course.models';
import { CourseService } from '../../admin/courses/course.service';
import { EnrollmentService } from '../../enrollments/enrollment.service';
import { PagedResult } from '../../../shared/models/paged-result.model';
import { AvailableCourses } from './available-courses';

describe('AvailableCourses', () => {
  let component: AvailableCourses;
  let fixture: ComponentFixture<AvailableCourses>;
  let courseService: { getCourses: ReturnType<typeof vi.fn> };
  let enrollmentService: { createEnrollment: ReturnType<typeof vi.fn> };

  const createCourse = (overrides: Partial<CourseResponse> = {}): CourseResponse => ({
    courseId: 1,
    courseName: 'Angular Fundamentals',
    duration: '8 weeks',
    fees: 500,
    capacity: 30,
    enrolledCount: 20,
    availableSeats: 10,
    isActive: true,
    ...overrides,
  });

  const createPage = (
    items: CourseResponse[],
    pageNumber = 1,
    totalPages = 1,
  ): PagedResult<CourseResponse> => ({
    items,
    pageNumber,
    pageSize: 9,
    totalRecords: items.length,
    totalPages,
  });

  beforeEach(async () => {
    courseService = {
      getCourses: vi.fn().mockReturnValue(of(createPage([]))),
    };
    enrollmentService = {
      createEnrollment: vi.fn().mockReturnValue(of({})),
    };

    await TestBed.configureTestingModule({
      imports: [AvailableCourses],
      providers: [
        { provide: CourseService, useValue: courseService },
        { provide: EnrollmentService, useValue: enrollmentService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AvailableCourses);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load active courses that have seats available on initialization', () => {
    const availableCourse = createCourse();
    const inactiveCourse = createCourse({
      courseId: 2,
      isActive: false,
    });
    const fullCourse = createCourse({
      courseId: 3,
      availableSeats: 0,
    });
    courseService.getCourses.mockReturnValue(
      of(createPage([availableCourse, inactiveCourse, fullCourse])),
    );

    fixture.detectChanges();

    expect(courseService.getCourses).toHaveBeenCalledWith(1, 9, { isActive: true });
    expect(component.courses()).toEqual([availableCourse]);
    expect(component.isLoading()).toBe(false);
    expect(component.totalRecords()).toBe(3);
    expect(component.totalPages()).toBe(1);
  });

  it('should show the API error when courses fail to load', () => {
    courseService.getCourses.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            error: { detail: 'Course list is unavailable.' },
          }),
      ),
    );

    component.loadCourses();

    expect(component.errorMessage()).toBe('Course list is unavailable.');
    expect(component.isLoading()).toBe(false);
  });

  it('should enroll in a course and refresh the available courses', () => {
    const course = createCourse();

    component.enroll(course);

    expect(enrollmentService.createEnrollment).toHaveBeenCalledWith({
      courseId: course.courseId,
    });
    expect(component.successMessage()).toBe(
      `You have successfully enrolled in ${course.courseName}.`,
    );
    expect(component.processingCourseId()).toBeNull();
    expect(courseService.getCourses).toHaveBeenCalledWith(1, 9, { isActive: true });
  });

  it('should show an error and clear processing state when enrollment fails', () => {
    enrollmentService.createEnrollment.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            error: { message: 'Enrollment is not available.' },
          }),
      ),
    );

    component.enroll(createCourse());

    expect(component.enrollmentError()).toBe('Enrollment is not available.');
    expect(component.processingCourseId()).toBeNull();
    expect(courseService.getCourses).not.toHaveBeenCalled();
  });

  it('should not submit an enrollment when the course is full or another enrollment is processing', () => {
    component.enroll(createCourse({ availableSeats: 0 }));
    component.processingCourseId.set(2);
    component.enroll(createCourse({ courseId: 2 }));

    expect(enrollmentService.createEnrollment).not.toHaveBeenCalled();
  });

  it('should move between pages only when a page is available', () => {
    component.totalPages.set(2);

    component.nextPage();

    expect(component.pageNumber()).toBe(2);
    expect(courseService.getCourses).toHaveBeenCalledWith(2, 9, { isActive: true });

    component.nextPage();
    component.previousPage();

    expect(component.pageNumber()).toBe(1);
    expect(courseService.getCourses).toHaveBeenCalledTimes(2);

    component.previousPage();

    expect(component.pageNumber()).toBe(1);
    expect(courseService.getCourses).toHaveBeenCalledTimes(2);
  });
});
