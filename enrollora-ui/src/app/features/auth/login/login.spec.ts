import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from '../../../core/auth/auth.service';
import { LoginResponse } from '../../../core/auth/auth.models';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let authService: { login: ReturnType<typeof vi.fn> };
  let router: Router;

  const loginResponse: LoginResponse = {
    token: 'test-token',
    role: 'Student',
    name: 'Test Student',
    email: 'student@example.com',
    expiresAt: '2026-12-01T12:00:00Z',
  };

  beforeEach(async () => {
    authService = {
      login: vi.fn().mockReturnValue(of(loginResponse)),
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: AuthService, useValue: authService },
        provideRouter([]),
      ],
    }).compileComponents();   

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should send the selected role and navigate a student to the student dashboard', () => {
    component.loginRequest = {
      email: 'student@example.com',
      password: 'password',
    };

    component.onLogin();

    expect(authService.login).toHaveBeenCalledWith(component.loginRequest, 'Student');
    expect(router.navigate).toHaveBeenCalledWith(['/student/dashboard']);
    expect(component.isLoading).toBe(false);
  });

  it('should navigate an administrator to the admin dashboard', () => {
    authService.login.mockReturnValue(
      of({ ...loginResponse, role: 'Administrator' }),
    );
    component.selectRole('Administrator');
    component.loginRequest = {
      email: 'admin@example.com',
      password: 'password',
    };

    component.onLogin();

    expect(authService.login).toHaveBeenCalledWith(component.loginRequest, 'Administrator');
    expect(router.navigate).toHaveBeenCalledWith(['/admin/dashboard']);
    expect(component.isLoading).toBe(false);
  });

  it('should show the login error and stop loading when authentication fails', () => {
    authService.login.mockReturnValue(
      throwError(() => ({ error: { message: 'Invalid credentials.' } })),
    );
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    component.onLogin();

    expect(component.errorMessage).toBe('Invalid credentials.');
    expect(component.isLoading).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

 
  it('should clear the displayed error when the account type changes', () => {
    component.errorMessage = 'Please select the correct login type.';

    component.selectRole('Administrator');

    expect(component.selectedRole).toBe('Administrator');
    expect(component.errorMessage).toBe('');
  
  });

  

});
