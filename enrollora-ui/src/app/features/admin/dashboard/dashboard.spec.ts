import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DashboardService } from './dashboard.service';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        {
          provide: DashboardService,
          useValue: {
            getSummary: () => of({
              totalStudents: 0,
              pendingApprovals: 0,
              approvedStudents: 0,
              rejectedStudents: 0,
              totalCourses: 0,
              activeCourses: 0,
              activeEnrollments: 0,
              cancelledEnrollments: 0,
              pendingCancellationRequests: 0,
              averageCgpa: 0,
              totalAvailableSeats: 0,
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
