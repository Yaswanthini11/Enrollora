import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { CourseService } from '../../admin/courses/course.service';
import { EnrollmentService } from '../../enrollments/enrollment.service';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        {
          provide: CourseService,
          useValue: {
            getCourses: () =>
              of({
                items: [],
                pageNumber: 1,
                pageSize: 6,
                totalRecords: 0,
                totalPages: 0,
              }),
          },
        },
        {
          provide: EnrollmentService,
          useValue: {
            getMyEnrollments: () =>
              of({
                items: [],
                pageNumber: 1,
                pageSize: 6,
                totalRecords: 0,
                totalPages: 0,
              }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
