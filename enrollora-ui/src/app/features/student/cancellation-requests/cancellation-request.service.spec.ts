import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { StudentCancellationRequestService } from './cancellation-request.service';
import { CancellationResponse } from './cancellation-request.models';

describe('StudentCancellationRequestService', () => {
  let service: StudentCancellationRequestService;
  let http: HttpTestingController;

  const response: CancellationResponse = {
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

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(StudentCancellationRequestService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should get the current student cancellation requests', async () => {
    const result = firstValueFrom(
      service.getMyCancellationRequests(2, 5),
    );
    const request = http.expectOne(
      `${environment.apiUrl}/cancellation-requests/my?pageNumber=2&pageSize=5`,
    );

    expect(request.request.method).toBe('GET');
    request.flush({ items: [response], totalRecords: 1, totalPages: 1 });

    await expect(result).resolves.toMatchObject({ totalRecords: 1 });
  });

  it('should create a cancellation request', async () => {
    const result = firstValueFrom(
      service.createCancellationRequest(4, {
        reason: 'Schedule conflict',
      }),
    );
    const request = http.expectOne(
      `${environment.apiUrl}/enrollments/4/cancellation-request`,
    );

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ reason: 'Schedule conflict' });
    request.flush(response);

    await expect(result).resolves.toEqual(response);
  });
});
