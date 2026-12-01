import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiMessage, LoginRequest, LoginResponse, RegisterStudentRequest } from './auth.models';
import { AuthService } from './auth.service';
import { TokenService } from './token.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpTestingController: HttpTestingController;
  let tokenService: TokenService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
    tokenService = TestBed.inject(TokenService);
    tokenService.removeToken();
  });

  afterEach(() => {
    httpTestingController.verify();
    tokenService.removeToken();
  });

  it('should log in and store the token and role', async () => {
    const request: LoginRequest = {
      email: 'student@example.com',
      password: 'password',
    };
    const response: LoginResponse = {
      token: 'test-token',
      role: 'Student',
      name: 'Test Student',
      email: request.email,
      expiresAt: '2026-12-01T12:00:00Z',
    };

    const login = firstValueFrom(service.login(request, 'Student'));
    const httpRequest = httpTestingController.expectOne(`${environment.apiUrl}/auth/login`);

    expect(httpRequest.request.method).toBe('POST');
    expect(httpRequest.request.body).toEqual(request);
    httpRequest.flush(response);

    await expect(login).resolves.toEqual(response);
    expect(tokenService.getToken()).toBe(response.token);
    expect(tokenService.getRole()).toBe(response.role);
  });

  it('should reject a login response with the wrong role without storing credentials', async () => {
    const request: LoginRequest = {
      email: 'student@example.com',
      password: 'password',
    };
    const response: LoginResponse = {
      token: 'test-token',
      role: 'Admin',
      name: 'Test Admin',
      email: request.email,
      expiresAt: '2026-12-01T12:00:00Z',
    };

    const login = firstValueFrom(service.login(request, 'Student'));
    httpTestingController.expectOne(`${environment.apiUrl}/auth/login`).flush(response);

    await expect(login).rejects.toThrow(
      'Please select the correct login type for this account.',
    );
    expect(tokenService.getToken()).toBeNull();
    expect(tokenService.getRole()).toBeNull();
  });

  it('should register a student', async () => {
    const request: RegisterStudentRequest = {
      name: 'Test Student',
      email: 'student@example.com',
      password: 'password',
      department: 'Engineering',
      age: 20,
      cgpa: 8.5,
    };
    const response: ApiMessage = { message: 'Registration successful.' };

    const registration = firstValueFrom(service.register(request));
    const httpRequest = httpTestingController.expectOne(`${environment.apiUrl}/auth/register`);

    expect(httpRequest.request.method).toBe('POST');
    expect(httpRequest.request.body).toEqual(request);
    httpRequest.flush(response);

    await expect(registration).resolves.toEqual(response);
  });

  it('should remove stored credentials on logout', () => {
    tokenService.setToken('test-token');
    tokenService.setRole('Student');

    service.logout();

    expect(tokenService.getToken()).toBeNull();
    expect(tokenService.getRole()).toBeNull();
  });
});
