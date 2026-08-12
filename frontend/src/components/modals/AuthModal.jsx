import { useMemo, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function AuthModal({ open, mode, onModeChange, onClose, onLogin, onRegister }) {
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const activeForm = mode === 'login' ? loginForm : registerForm;

  const title = useMemo(() => mode === 'login' ? 'Welcome back' : 'Create your account', [mode]);
  const description = useMemo(() => mode === 'login'
    ? 'Sign in to place orders, track delivery, and review your meals.'
    : 'Save your details once and move through checkout much faster next time.', [mode]);

  function resetErrors() {
    setErrors({});
  }

  function updateField(setter, field, value) {
    setter((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (mode === 'login') {
      if (!validateEmail(loginForm.email)) nextErrors.email = 'Enter a valid email address';
      if (!loginForm.password) nextErrors.password = 'Password is required';
    } else {
      if (registerForm.name.trim().length < 2) nextErrors.name = 'Name must be at least 2 characters';
      if (!validateEmail(registerForm.email)) nextErrors.email = 'Enter a valid email address';
      if (registerForm.phone && registerForm.phone.trim().length < 7) nextErrors.phone = 'Enter a valid phone number';
      if (registerForm.password.length < 6) nextErrors.password = 'Password must be at least 6 characters';
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await onLogin({ email: loginForm.email.trim(), password: loginForm.password });
      } else {
        await onRegister({
          name: registerForm.name.trim(),
          email: registerForm.email.trim(),
          phone: registerForm.phone.trim(),
          password: registerForm.password
        });
      }
      onClose();
      resetErrors();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={title} description={description} size="sm">
      <div className="mb-6 inline-flex rounded-full border border-slate-200 bg-white p-1">
        <button type="button" onClick={() => { onModeChange('login'); resetErrors(); }} className={`rounded-full px-4 py-2 text-sm font-medium transition ${mode === 'login' ? 'bg-ink text-white' : 'text-slate-500 hover:text-ink'}`}>
          Sign in
        </button>
        <button type="button" onClick={() => { onModeChange('register'); resetErrors(); }} className={`rounded-full px-4 py-2 text-sm font-medium transition ${mode === 'register' ? 'bg-ink text-white' : 'text-slate-500 hover:text-ink'}`}>
          Register
        </button>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode === 'register' ? (
          <>
            <Input label="Full name" value={registerForm.name} error={errors.name} onChange={(event) => updateField(setRegisterForm, 'name', event.target.value)} autoComplete="name" />
            <Input label="Email" type="email" value={registerForm.email} error={errors.email} onChange={(event) => updateField(setRegisterForm, 'email', event.target.value)} autoComplete="email" />
            <Input label="Phone" type="tel" value={registerForm.phone} error={errors.phone} onChange={(event) => updateField(setRegisterForm, 'phone', event.target.value)} autoComplete="tel" />
            <Input label="Password" type="password" value={registerForm.password} error={errors.password} onChange={(event) => updateField(setRegisterForm, 'password', event.target.value)} autoComplete="new-password" />
          </>
        ) : (
          <>
            <Input label="Email" type="email" value={loginForm.email} error={errors.email} onChange={(event) => updateField(setLoginForm, 'email', event.target.value)} autoComplete="email" />
            <Input label="Password" type="password" value={loginForm.password} error={errors.password} onChange={(event) => updateField(setLoginForm, 'password', event.target.value)} autoComplete="current-password" />
          </>
        )}

        <Button type="submit" loading={loading} className="w-full">
          {mode === 'login' ? 'Sign in' : 'Create account'}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        {mode === 'login' ? 'Need an account?' : 'Already have an account?'}{' '}
        <button type="button" onClick={() => { onModeChange(mode === 'login' ? 'register' : 'login'); resetErrors(); }} className="font-semibold text-brand-600 hover:text-brand-500">
          {mode === 'login' ? 'Register here' : 'Sign in here'}
        </button>
      </p>
    </Modal>
  );
}
