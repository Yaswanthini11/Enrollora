import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { EnrollmentService } from '../../enrollment.service';
import { MyEnrollments } from './my-enrollments';

describe('MyEnrollments', () => {
  let component: MyEnrollments;
  let fixture: ComponentFixture<MyEnrollments>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyEnrollments],
      providers: [
        {
          provide: EnrollmentService,
          useValue: {
            getMyEnrollments: () =>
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

    fixture = TestBed.createComponent(MyEnrollments);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
