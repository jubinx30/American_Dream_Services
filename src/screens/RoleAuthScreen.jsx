import React, { useState } from 'react';
import {
  ChevronLeft,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  Shield,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { Button, Card, StatusBadge } from '../components/ui';
import { DEMO_MODE, INITIAL_USERS } from '../data/mockData';

export function RoleAuthScreen({ users = [], onSignIn, onCustomerSignUp, onToast }) {
  const [view, setView] = useState('customer'); // 'customer' | 'staff'
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup'
  const [showPassword, setShowPassword] = useState(false);

  // Customer fields
  const [fullName, setFullName] = useState(DEMO_MODE ? INITIAL_USERS.customer.name : '');
  const [email, setEmail] = useState(DEMO_MODE ? INITIAL_USERS.customer.email : '');
  const [phone, setPhone] = useState(DEMO_MODE ? INITIAL_USERS.customer.phone : '');
  const [password, setPassword] = useState(DEMO_MODE ? 'demo1234' : '');

  // Staff fields
  const [staffEmail, setStaffEmail] = useState(DEMO_MODE ? INITIAL_USERS.crew.email : '');
  const [staffPassword, setStaffPassword] = useState(DEMO_MODE ? 'demo1234' : '');

  const inputRowStyle = {
    background: 'var(--bg-input)',
    border: '1px solid var(--border-light)',
    borderRadius: 'var(--radius-sm)',
    minHeight: 48,
    padding: '0 14px',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  };

  const inputFieldStyle = {
    border: 'none',
    background: 'transparent',
    fontSize: 'var(--text-base)',
    width: '100%',
    outline: 'none',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-sans)',
  };

  const handleCustomerSubmit = (e) => {
    e.preventDefault();
    if (authMode === 'signup') {
      const newUser = onCustomerSignUp({
        name: fullName.trim() || 'New Customer',
        email: email.trim(),
        phone: phone.trim(),
      });
      onToast(`Welcome, ${newUser.name}!`);
      onSignIn(newUser);
      return;
    }

    const existing = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.role === 'customer'
    );
    const resolved = existing || {
      ...INITIAL_USERS.customer,
      email: email.trim() || INITIAL_USERS.customer.email,
      name: fullName.trim() || INITIAL_USERS.customer.name,
    };
    onToast(`Signed in as ${resolved.name}.`);
    onSignIn(resolved);
  };

  const handleStaffSubmit = (e) => {
    e.preventDefault();
    const match = users.find(
      (u) => u.email.toLowerCase() === staffEmail.trim().toLowerCase() && u.role !== 'customer'
    );

    if (!match) {
      onToast('Staff account not found. Ask an Admin to create your account.');
      return;
    }

    if (match.status === 'Pending') {
      onToast('Account is pending Admin approval.');
      return;
    }

    onToast(`Signed in as ${match.roleLabel} (${match.name}).`);
    onSignIn(match);
  };

  const fillDemoStaff = (staffRole) => {
    const target = users.find((u) => u.role === staffRole && u.status === 'Active');
    if (target) {
      setStaffEmail(target.email);
      setStaffPassword('demo1234');
    }
  };

  if (view === 'staff') {
    return (
      <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
        <div className="app-header">
          <button
            type="button"
            className="header-icon-btn"
            onClick={() => setView('customer')}
            aria-label="Back to customer login"
          >
            <ChevronLeft size={22} />
          </button>
          <span className="header-title">Staff Login</span>
          <div style={{ width: 48 }} />
        </div>

        <div className="screen-scroll" style={{ padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <BrandLogo compact />

          <Card padding={14} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'var(--navy-100)',
                color: 'var(--navy-800)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Shield size={20} />
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>Team Access Only</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                Driver, Crew Lead &amp; Admin accounts are provisioned by an Admin.
              </div>
            </div>
          </Card>

          {DEMO_MODE && (
            <div>
              <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                Demo Staff Quick-Fill
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { role: 'driver', label: 'Driver' },
                  { role: 'crew', label: 'Crew Lead' },
                  { role: 'admin', label: 'Admin' },
                ].map((item) => {
                  const active =
                    users.find((u) => u.role === item.role && u.status === 'Active')?.email ===
                    staffEmail;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => fillDemoStaff(item.role)}
                      style={{
                        minHeight: 36,
                        padding: '0 12px',
                        borderRadius: 'var(--radius-pill)',
                        border: active ? '1.5px solid var(--orange-500)' : '1px solid var(--border-light)',
                        background: active ? 'var(--orange-100)' : 'var(--bg-card)',
                        color: active ? 'var(--orange-500)' : 'var(--text-secondary)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: 'var(--font-sans)',
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={handleStaffSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 6 }}>
                Staff Email
              </label>
              <div style={inputRowStyle}>
                <Mail size={18} color="var(--text-secondary)" />
                <input
                  type="email"
                  required
                  placeholder="name@americandreamservice.com"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  style={inputFieldStyle}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 6 }}>
                Password
              </label>
              <div style={inputRowStyle}>
                <Lock size={18} color="var(--text-secondary)" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter staff password"
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  style={inputFieldStyle}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  style={{
                    minWidth: 40,
                    minHeight: 40,
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <Button type="submit" variant="navy" size="xl">
              Sign In to Staff Portal
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-card)' }}>
      {/* Top Hero */}
      <div
        style={{
          position: 'relative',
          height: 215,
          background: 'var(--bg-subtle)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        <div style={{ paddingTop: 14, zIndex: 2 }}>
          <BrandLogo compact />
        </div>
        <div style={{ position: 'relative', height: 140, width: '100%', overflow: 'hidden' }}>
          <img
            src="/images/driveway-hero.jpg"
            alt="American Dream Services concrete driveway"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, var(--bg-subtle) 0%, transparent 40%)',
            }}
          />
        </div>
      </div>

      <div
        className="screen-scroll"
        style={{
          padding: '18px 24px 20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>
              {authMode === 'signin' ? 'Customer Sign In' : 'Create Account'}
            </h1>
            {DEMO_MODE && <StatusBadge tone="warning">Demo</StatusBadge>}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              background: 'var(--bg-subtle)',
              padding: 4,
              borderRadius: 'var(--radius-sm)',
              marginBottom: 16,
            }}
          >
            {['signin', 'signup'].map((mode) => {
              const active = authMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAuthMode(mode)}
                  style={{
                    minHeight: 40,
                    borderRadius: 9,
                    border: 'none',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-sans)',
                    background: active ? 'var(--bg-card)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    boxShadow: active ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  {mode === 'signin' ? 'Sign In' : 'Sign Up'}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleCustomerSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {authMode === 'signup' && (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 6 }}>
                    Full Name
                  </label>
                  <div style={inputRowStyle}>
                    <User size={18} color="var(--text-secondary)" />
                    <input
                      type="text"
                      required
                      placeholder="Enter your name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      style={inputFieldStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 6 }}>
                    Phone Number
                  </label>
                  <div style={inputRowStyle}>
                    <Phone size={18} color="var(--text-secondary)" />
                    <input
                      type="tel"
                      required
                      placeholder="(563) 555-0100"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={inputFieldStyle}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 6 }}>
                Email Address
              </label>
              <div style={inputRowStyle}>
                <Mail size={18} color="var(--text-secondary)" />
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={inputFieldStyle}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 6 }}>
                Password
              </label>
              <div style={inputRowStyle}>
                <Lock size={18} color="var(--text-secondary)" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={inputFieldStyle}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  style={{
                    minWidth: 40,
                    minHeight: 40,
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <Button type="submit" variant="primary" style={{ marginTop: 4 }}>
              {authMode === 'signin' ? 'Sign In' : 'Create Customer Account'}
            </Button>
          </form>
        </div>

        {/* Small Staff Login Link */}
        <div style={{ textAlign: 'center', paddingTop: 4 }}>
          <button
            type="button"
            onClick={() => setView('staff')}
            style={{
              minHeight: 40,
              padding: '0 12px',
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline',
              fontFamily: 'var(--font-sans)',
            }}
          >
            Staff login
          </button>
        </div>
      </div>
    </div>
  );
}
