import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ApiError } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import FormField from '../FormField/FormField';
import Notice from '../Notice/Notice';
import './AuthCard.css';

type Mode = 'signin' | 'create';
type Values = { name: string; email: string; password: string };
type Field = keyof Values;
type Errors = Partial<Record<Field, string>>;

const EMPTY: Values = { name: '', email: '', password: '' };

const MODES: { value: Mode; label: string }[] = [
  { value: 'signin', label: 'Sign in' },
  { value: 'create', label: 'Create account' },
];

/** Returns an error message for one field, or undefined when it is fine */
function validateField(field: Field, values: Values, mode: Mode): string | undefined {
  switch (field) {
    case 'name':
      return values.name.trim() ? undefined : 'Enter your name.';

    case 'email': {
      const email = values.email.trim();
      if (!email) return 'Enter your email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? undefined
        : 'Enter a valid email address, like name@example.com.';
    }

    case 'password':
      if (!values.password) return 'Enter your password.';
      return mode === 'create' && values.password.length < 8
        ? 'Use at least 8 characters.'
        : undefined;
  }
}

/** Opens and closes its content smoothly. While closed, the content cannot be reached with the keyboard. */
function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div className={`auth-collapse ${open ? 'auth-collapse--open' : ''}`} inert={!open}>
      <div className="auth-collapse__inner">{children}</div>
    </div>
  );
}

/** Sign in and create account in one card, with a sliding switch at the top */
export default function AuthCard() {
  const signIn = useAuthStore((state) => state.signIn);
  const register = useAuthStore((state) => state.register);

  const [mode, setMode] = useState<Mode>('signin');
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isCreate = mode === 'create';
  const fields: Field[] = isCreate ? ['name', 'email', 'password'] : ['email', 'password'];

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setFormError('');
    setShowPassword(false);
  };

  const updateField = (field: Field, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // Messages only appear after the button was pressed. Once one is showing,
    // it is re-checked as the person types, so it disappears as soon as the field is fixed.
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: validateField(field, next, mode) }));
    }
  };

  // Props shared by the text inputs
  const controlProps = (field: Field) => ({
    value: values[field],
    onChange: (event: ChangeEvent<HTMLInputElement>) => updateField(field, event.target.value),
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const found: Errors = {};
    for (const field of fields) {
      const message = validateField(field, values, mode);
      if (message) found[field] = message;
    }
    setErrors(found);
    setFormError('');
    const firstInvalid = fields.find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(`auth-${firstInvalid}`)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      if (isCreate) {
        await register(values.name.trim(), values.email.trim(), values.password);
      } else {
        await signIn(values.email.trim(), values.password);
      }
      // On success the panel switches to the signed-in view by itself
    } catch (error) {
      setIsSubmitting(false);

      if (error instanceof ApiError && error.status === 409) {
        // The email is already taken
        setErrors({ email: error.message });
        document.getElementById('auth-email')?.focus();
      } else if (error instanceof ApiError && error.fields) {
        setErrors(error.fields as Errors);
      } else {
        setFormError(
          error instanceof ApiError ? error.message : 'Something went wrong. Please try again.',
        );
      }
    }
  };

  return (
    <div className="auth-card">
      {/* A black pill glides between the two choices */}
      <div className="auth-card__switch" role="group" aria-label="Account options" data-mode={mode}>
        <span className="auth-card__switch-indicator" aria-hidden="true" />
        {MODES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className="auth-card__switch-button"
            aria-pressed={mode === value}
            onClick={() => switchMode(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <h2 className="auth-card__title">{isCreate ? 'Create your account' : 'Welcome back'}</h2>
      <p className="auth-card__intro">
        {isCreate
          ? 'We only ask for what we need. All fields are required.'
          : 'Sign in to see your details and orders.'}
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="auth-card__fields">
          <Collapse open={isCreate}>
            <FormField id="auth-name" label="Name" error={errors.name} className="auth-card__field">
              {(control) => (
                <input
                  {...control}
                  {...controlProps('name')}
                  type="text"
                  autoComplete="name"
                  className="form-control"
                />
              )}
            </FormField>
          </Collapse>

          <FormField
            id="auth-email"
            label="Email address"
            error={errors.email}
            className="auth-card__field"
          >
            {(control) => (
              <input
                {...control}
                {...controlProps('email')}
                type="email"
                autoComplete="email"
                className="form-control"
              />
            )}
          </FormField>

          <FormField id="auth-password" label="Password" error={errors.password}>
            {(control) => (
              <div className="password-field">
                <input
                  {...control}
                  {...controlProps('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isCreate ? 'new-password' : 'current-password'}
                  className="form-control password-field__input"
                />
                <button
                  type="button"
                  className="password-field__toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
            )}
          </FormField>

          <Collapse open={isCreate}>
            <p className="auth-card__hint">At least 8 characters</p>
          </Collapse>
        </div>

        {formError && (
          <div className="auth-card__notice">
            <Notice>{formError}</Notice>
          </div>
        )}

        <button
          type="submit"
          className="button-primary auth-card__submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting
            ? isCreate
              ? 'Creating account…'
              : 'Signing in…'
            : isCreate
              ? 'Create account'
              : 'Sign in'}
        </button>
      </form>

      <p className="auth-card__switch-text">
        {isCreate ? 'Already have an account? ' : 'New here? '}
        <button
          type="button"
          className="auth-card__link"
          onClick={() => switchMode(isCreate ? 'signin' : 'create')}
        >
          {isCreate ? 'Sign in' : 'Create an account'}
        </button>
      </p>
    </div>
  );
}
