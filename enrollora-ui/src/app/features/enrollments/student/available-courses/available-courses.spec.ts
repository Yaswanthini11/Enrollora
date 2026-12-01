import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CourseService } from '../../../admin/courses/course.service';
import { EnrollmentService } from '../../enrollment.service';
import { AvailableCourses } from './available-courses';

describe('AvailableCourses', () => {
  let component: AvailableCourses;
  let fixture: ComponentFixture<AvailableCourses>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvailableCourses],
      providers: [
        {
          provide: CourseService,
          useValue: {
            getCourses: () =>
              of({
                items: [],
                pageNumber: 1,
                pageSize: 9,
                totalRecords: 0,
                totalPages: 0,
              }),
          },
        },
        {
          provide: EnrollmentService,
          useValue: {
            createEnrollment: () => of({}),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AvailableCourses);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
