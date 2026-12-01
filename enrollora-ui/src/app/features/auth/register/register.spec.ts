import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from '../../../core/auth/auth.service';
import { RegisterStudentRequest } from '../../../core/auth/auth.models';
import { Register } from './register';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let authService: { register: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(async () => {
    authService = {
      register: vi.fn().mockReturnValue(of({ message: 'Registration successful.' })),
    };

    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        { provide: AuthService, useValue: authService },
        provideRouter([]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should submit the registration and navigate to login after success', async () => {
    const request: RegisterStudentRequest = {
      name: 'Test Student',
      email: 'student@example.com',
      password: 'password123',
      department: 'Engineering',
      age: 20,
      cgpa: 8.5,
    };
    component.registerRequest = request;
    vi.useFakeTimers();

    component.onRegister();

    expect(authService.register).toHaveBeenCalledWith(request);
    expect(component.successMessage).toContain('Registration successful!');
    expect(component.isLoading).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(4000);

    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should show the registration error and stop loading when registration fails', () => {
    authService.register.mockReturnValue(
      throwError(() => ({ error: { detail: 'Email is already registered.' } })),
    );
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    component.onRegister();

    expect(component.errorMessage).toBe('Email is already registered.');
    expect(component.isLoading).toBe(false);
    expect(component.successMessage).toBe('');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should disable account creation while the registration form is invalid', () => {
    fixture.detectChanges();

    const submitButton = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    expect(submitButton.disabled).toBe(true);
    expect(authService.register).not.toHaveBeenCalled();
  });
});
