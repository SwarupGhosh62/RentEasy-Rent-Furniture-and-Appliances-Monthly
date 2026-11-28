
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context';

function AuthForm({ mode }) {
  const reg = mode === 'register';
  const { login } = useApp();
  const nav = useNavigate();

  const [f, setF] = useState({
    name: '',
    email: '',
    countryCode: '+91',
    phone: '',
    password: ''
  });

  const [err, setErr] = useState('');

  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.value });
  };

  // Allow only numeric digits, maximum 10
  const handlePhone = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setF({ ...f, phone: value });
  };

  async function submit(e) {
    e.preventDefault();
    setErr('');

    if (reg && f.phone.length !== 10) {
      setErr('Phone number must contain exactly 10 digits');
      return;
    }

    try {
      const body = reg
        ? f
        : { email: f.email, password: f.password };

      const d = await api(
        reg ? '/auth/register' : '/auth/login',
        {
          method: 'POST',
          body
        }
      );

      login(d);
      nav(d.user.role === 'admin' ? '/admin' : '/');
    } catch (e2) {
      setErr(e2.message);
    }
  }

  return (
    <form className="panel narrow" onSubmit={submit}>
      <h1>{reg ? 'Create your account' : 'Log in'}</h1>

      {reg && (
        <label>
          Full name
          <input
            required
            value={f.name}
            onChange={set('name')}
          />
        </label>
      )}

      <label>
        Email
        <input
          type="email"
          required
          value={f.email}
          onChange={set('email')}
        />
      </label>

      {reg && (
        <label>
          Phone number
          <div style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'center'
          }}>
            <select
              value={f.countryCode}
              onChange={set('countryCode')}
              style={{
                width: '115px',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid #ccc'
              }}
            >
              <option value="+91">🇮🇳 +91</option>
              <option value="+1">🇺🇸 +1</option>
              <option value="+44">🇬🇧 +44</option>
              <option value="+61">🇦🇺 +61</option>
              <option value="+971">🇦🇪 +971</option>
              <option value="+65">🇸🇬 +65</option>
            </select>

            <input
              type="tel"
              placeholder="10-digit phone number"
              value={f.phone}
              onChange={handlePhone}
              inputMode="numeric"
              maxLength={10}
              minLength={10}
              pattern="[0-9]{10}"
              required
              style={{ flex: 1, minWidth: 0 }}
            />
          </div>
        </label>
      )}

      <label>
        Password
        <input
          type="password"
          required
          minLength={6}
          value={f.password}
          onChange={set('password')}
        />
      </label>

      {err && <p className="err">{err}</p>}

      <button className="btn">
        {reg ? 'Create account' : 'Log in'}
      </button>

      <p className="muted">
        {reg ? (
          <>Already registered? <Link to="/login">Log in</Link></>
        ) : (
          <>New here? <Link to="/register">Create an account</Link></>
        )}
      </p>
    </form>
  );
}

export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;
