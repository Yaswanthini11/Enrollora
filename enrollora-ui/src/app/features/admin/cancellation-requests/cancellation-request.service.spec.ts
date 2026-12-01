import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CancellationRequestService } from './cancellation-request.service';
import { CancellationResponse } from './cancellation-request.models';

describe('CancellationRequestService', () => {
  let service: CancellationRequestService;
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
    service = TestBed.inject(CancellationRequestService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should get filtered cancellation requests', async () => {
    const result = firstValueFrom(
      service.getCancellationRequests(2, 5, {
        search: 'Test',
        courseId: 3,
        status: 0,
        fromDate: '2026-12-01',
        toDate: '2026-12-31',
      }),
    );
    const request = http.expectOne((req) =>
      req.url.startsWith(`${environment.apiUrl}/cancellation-requests`) &&
      req.params.get('pageNumber') === '2',
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('pageSize')).toBe('5');
    expect(request.request.params.get('search')).toBe('Test');
    expect(request.request.params.get('courseId')).toBe('3');
    expect(request.request.params.get('status')).toBe('0');
    expect(request.request.params.get('fromDate')).toBe('2026-12-01');
    expect(request.request.params.get('toDate')).toBe('2026-12-31');
    request.flush({ items: [response], totalRecords: 1, totalPages: 1 });

    await expect(result).resolves.toMatchObject({ totalRecords: 1 });
  });

  it('should approve a cancellation request', async () => {
    const result = firstValueFrom(
      service.approveCancellationRequest(12, { adminRemarks: 'Approved' }),
    );
    const request = http.expectOne(
      `${environment.apiUrl}/cancellation-requests/12/approve`,
    );

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ adminRemarks: 'Approved' });
    request.flush(response);

    await expect(result).resolves.toEqual(response);
  });

  it('should reject a cancellation request', async () => {
    const result = firstValueFrom(
      service.rejectCancellationRequest(12, { adminRemarks: 'Rejected' }),
    );
    const request = http.expectOne(
      `${environment.apiUrl}/cancellation-requests/12/reject`,
    );

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ adminRemarks: 'Rejected' });
    request.flush(response);

    await expect(result).resolves.toEqual(response);
  });
});
