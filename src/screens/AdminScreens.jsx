import React, { useState } from 'react';
import {
  FileText,
  CheckCircle2,
  Hammer,
  UserPlus,
  X,
  DollarSign,
} from 'lucide-react';
import { Button, Card, StatusBadge } from '../components/ui';

export function AdminOverviewScreen({ projects, estimates }) {
  const requestsThisMonth = projects.length;
  const approvedEstimates = estimates.filter((e) => e.status === 'Approved').length;
  const jobsCompleted = projects.filter((p) => p.status === 'Completed').length;

  const stats = [
    {
      label: 'Requests This Month',
      value: requestsThisMonth,
      icon: FileText,
      tone: 'warning',
    },
    {
      label: 'Approved Estimates',
      value: approvedEstimates,
      icon: CheckCircle2,
      tone: 'info',
    },
    {
      label: 'Jobs Completed',
      value: jobsCompleted,
      icon: Hammer,
      tone: 'success',
    },
  ];

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <span className="header-title">Admin Overview</span>
        <StatusBadge tone="neutral">Quad Cities</StatusBadge>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              padding={18}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {stat.label}
                </div>
                <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginTop: 4 }}>
                  {stat.value}
                </div>
              </div>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: `var(--${stat.tone === 'warning' ? 'orange' : stat.tone}-100)`,
                  color: `var(--${stat.tone === 'warning' ? 'orange-500' : `${stat.tone}-700`})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={24} />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function AdminUsersScreen({ users, onApproveUser, onChangeUserRole, onCreateStaff }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('driver');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onCreateStaff({ name: name.trim(), email: email.trim(), role });
    setName('');
    setEmail('');
    setRole('driver');
    setShowAddModal(false);
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <span className="header-title">Users &amp; Roles</span>
        <StatusBadge tone="info">{users.length} Total</StatusBadge>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Button variant="primary" onClick={() => setShowAddModal(true)}>
          <UserPlus size={18} />
          Add Staff Account
        </Button>

        {users.map((u) => (
          <Card key={u.id} padding={14} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{u.name}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
                  {u.email}
                </div>
              </div>
              <StatusBadge tone={u.status === 'Pending' ? 'warning' : 'success'}>
                {u.status}
              </StatusBadge>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <select
                value={u.role}
                onChange={(e) => onChangeUserRole(u.id, e.target.value)}
                aria-label={`Role for ${u.name}`}
                style={{
                  minHeight: 40,
                  flex: 1,
                  padding: '0 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 600,
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <option value="customer">Customer</option>
                <option value="driver">Driver</option>
                <option value="crew">Crew Lead</option>
                <option value="admin">Admin</option>
              </select>

              {u.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => onApproveUser(u.id)}
                  style={{
                    minHeight: 40,
                    padding: '0 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    background: 'var(--success-700)',
                    color: '#FFFFFF',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Approve
                </button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {showAddModal && (
        <div
          onClick={() => setShowAddModal(false)}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(14, 24, 38, 0.55)',
            display: 'flex',
            alignItems: 'flex-end',
            zIndex: 40,
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreate}
            style={{
              width: '100%',
              background: 'var(--bg-card)',
              borderTopLeftRadius: 'var(--radius-lg)',
              borderTopRightRadius: 'var(--radius-lg)',
              padding: '20px 16px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>New Staff Account</span>
              <button type="button" className="header-icon-btn" onClick={() => setShowAddModal(false)}>
                <X size={20} />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                minHeight: 48,
                padding: '0 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                fontSize: 'var(--text-base)',
              }}
            />

            <input
              type="email"
              required
              placeholder="staff@americandreamservice.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                minHeight: 48,
                padding: '0 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                fontSize: 'var(--text-base)',
              }}
            />

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{
                minHeight: 48,
                padding: '0 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                fontSize: 'var(--text-base)',
              }}
            >
              <option value="driver">Driver</option>
              <option value="crew">Crew Lead</option>
              <option value="admin">Admin</option>
            </select>

            <Button type="submit" variant="primary">
              Create &amp; Approve Account
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminServicesScreen({ services, onUpdatePrice }) {
  const [editingId, setEditingId] = useState(null);
  const [draftPrice, setDraftPrice] = useState('');

  const startEdit = (svc) => {
    setEditingId(svc.id);
    setDraftPrice(String(svc.defaultPrice));
  };

  const saveEdit = (svcId) => {
    const parsed = Number(draftPrice);
    if (!Number.isNaN(parsed) && parsed > 0) {
      onUpdatePrice(svcId, parsed);
    }
    setEditingId(null);
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <span className="header-title">Services &amp; Base Pricing</span>
        <StatusBadge tone="warning">{services.length} Services</StatusBadge>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {services.map((svc) => {
          const isEditing = editingId === svc.id;
          return (
            <Card key={svc.id} padding={14} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{svc.name}</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{svc.subtitle}</div>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => startEdit(svc)}
                    style={{
                      minHeight: 40,
                      padding: '0 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)',
                      background: 'var(--bg-subtle)',
                      color: 'var(--text-primary)',
                      fontSize: 'var(--text-sm)',
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    ${svc.defaultPrice.toLocaleString()}
                  </button>
                )}
              </div>

              {isEditing && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      flex: 1,
                      minHeight: 44,
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <DollarSign size={16} color="var(--text-secondary)" />
                    <input
                      type="number"
                      min="50"
                      value={draftPrice}
                      onChange={(e) => setDraftPrice(e.target.value)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--text-primary)',
                        fontSize: 'var(--text-base)',
                        width: '100%',
                        outline: 'none',
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => saveEdit(svc.id)}
                    style={{
                      minHeight: 44,
                      padding: '0 16px',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      background: 'var(--orange-500)',
                      color: '#FFFFFF',
                      fontSize: 'var(--text-sm)',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Save
                  </button>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
