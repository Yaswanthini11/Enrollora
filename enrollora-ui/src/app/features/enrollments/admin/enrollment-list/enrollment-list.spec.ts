import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CourseService } from '../../../admin/courses/course.service';
import { EnrollmentService } from '../../enrollment.service';
import { EnrollmentListComponent } from './enrollment-list';

describe('EnrollmentList', () => {
  let component: EnrollmentListComponent;
  let fixture: ComponentFixture<EnrollmentListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnrollmentListComponent],
      providers: [
        {
          provide: CourseService,
          useValue: {
            getCourses: () =>
              of({
                items: [],
                pageNumber: 1,
                pageSize: 100,
                totalRecords: 0,
                totalPages: 0,
              }),
          },
        },
        {
          provide: EnrollmentService,
          useValue: {
            getEnrollments: () =>
              of({
                items: [],
                pageNumber: 1,
                pageSize: 10,
                totalRecords: 0,
                totalPages: 0,
              }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EnrollmentListComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});