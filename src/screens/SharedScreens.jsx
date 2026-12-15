import React, { useState } from 'react';
import { Send, Phone, MapPin, Award, ShieldCheck, LogOut, ExternalLink, Moon, Sun, Receipt, ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import { COMPANY_INFO } from '../data/mockData';
import { BrandLogo } from '../components/BrandLogo';
import { Button, Card, StatusBadge, EmptyState } from '../components/ui';

export function MessagesScreen({
  projects,
  selectedProjectId,
  onSelectProjectId,
  messages,
  currentUserId,
  onSendMessage,
  onBack,
}) {
  const [draft, setDraft] = useState('');
  const activeProject = projects.find((p) => p.id === selectedProjectId) || projects[0];
  const threadMessages = messages.filter((m) => m.projectId === activeProject?.id);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeProject) return;
    onSendMessage(activeProject.id, draft.trim());
    setDraft('');
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {onBack && (
            <button type="button" className="header-icon-btn" onClick={onBack} aria-label="Back">
              <ChevronLeft size={22} />
            </button>
          )}
          <div>
            <div className="header-title">Inquiries &amp; Messages</div>
            {activeProject && (
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', fontWeight: 600 }}>
                #{activeProject.id} • {activeProject.title}
              </div>
            )}
          </div>
        </div>
        <a
          href="tel:5635051833"
          className="header-icon-btn"
          style={{ background: 'var(--bg-subtle)' }}
          aria-label="Call American Dream Services"
        >
          <Phone size={18} />
        </a>
      </div>

      {/* Project Thread Selector */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: '8px 16px',
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border-light)',
          overflowX: 'auto',
          scrollbarWidth: 'none',
          flexShrink: 0,
        }}
      >
        {projects.map((p) => {
          const active = p.id === activeProject?.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectProjectId(p.id)}
              style={{
                minHeight: 34,
                padding: '0 12px',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                fontFamily: 'var(--font-sans)',
                background: active ? 'var(--orange-500)' : 'var(--bg-subtle)',
                color: active ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              #{p.id} {p.serviceName}
            </button>
          );
        })}
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {threadMessages.length === 0 ? (
          <EmptyState
            title={`No messages for #${activeProject?.id || ''}`}
            description="Start a conversation about this project below."
          />
        ) : (
          threadMessages.map((msg) => {
            const isOwn = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                style={{
                  alignSelf: isOwn ? 'flex-end' : 'flex-start',
                  maxWidth: '84%',
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginBottom: 4,
                    textAlign: isOwn ? 'right' : 'left',
                  }}
                >
                  {msg.senderName} • {msg.senderRole}
                </div>
                <div
                  style={{
                    background: isOwn ? 'var(--navy-800)' : 'var(--bg-card)',
                    color: isOwn ? '#FFFFFF' : 'var(--text-primary)',
                    border: isOwn ? 'none' : '1px solid var(--border-light)',
                    padding: '12px 14px',
                    borderRadius: isOwn ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    fontSize: 'var(--text-sm)',
                    lineHeight: 1.45,
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  {msg.text}
                </div>
                <div
                  style={{
                    fontSize: 10.5,
                    color: 'var(--text-muted)',
                    marginTop: 4,
                    textAlign: isOwn ? 'right' : 'left',
                  }}
                >
                  {msg.timestamp}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          padding: '10px 16px',
          background: 'var(--bg-card)',
          borderTop: '1px solid var(--border-light)',
          display: 'flex',
          gap: 8,
          alignItems: 'center',
        }}
      >
        <input
          type="text"
          placeholder={`Message on #${activeProject?.id || ''}...`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          style={{
            flex: 1,
            minHeight: 48,
            background: 'var(--bg-subtle)',
            color: 'var(--text-primary)',
            border: 'none',
            borderRadius: 'var(--radius-pill)',
            padding: '0 16px',
            fontSize: 'var(--text-base)',
            outline: 'none',
            fontFamily: 'var(--font-sans)',
          }}
        />
        <button
          type="submit"
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'var(--orange-500)',
            border: 'none',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}

export function AccountScreen({
  user,
  payments = [],
  messageCount = 0,
  onOpenMessages,
  darkMode,
  onToggleDarkMode,
  onSignOut,
}) {
  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <span className="header-title">Account</span>
        <StatusBadge tone="warning">{user.roleLabel}</StatusBadge>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card
          padding={18}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            textAlign: 'center',
          }}
        >
          <BrandLogo compact />
          <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginTop: 4 }}>
            {user.name}
          </div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            {user.email}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
            <StatusBadge tone="warning" icon={<Award size={12} />}>
              {COMPANY_INFO.experienceYears}+ Years Exp.
            </StatusBadge>
            <StatusBadge tone="success" icon={<ShieldCheck size={12} />}>
              {COMPANY_INFO.rating}
            </StatusBadge>
          </div>
        </Card>

        {/* Inquiries & Messages Row */}
        {onOpenMessages && (
          <Card
            onClick={onOpenMessages}
            padding="12px 16px"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <MessageSquare size={20} color="var(--orange-500)" />
              <div>
                <div style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Inquiries &amp; Messages</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                  Chat with Bryan Deaver &amp; your crew
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {messageCount > 0 && <StatusBadge tone="warning">{messageCount}</StatusBadge>}
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>
          </Card>
        )}

        <Card
          onClick={onToggleDarkMode}
          padding="12px 16px"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {darkMode ? (
              <Moon size={20} color="var(--orange-500)" />
            ) : (
              <Sun size={20} color="var(--orange-500)" />
            )}
            <div>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Dark Mode</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                {darkMode ? 'On — easier on eyes in low light' : 'Off — high-contrast daylight theme'}
              </div>
            </div>
          </div>
          <div
            style={{
              width: 44,
              height: 26,
              borderRadius: 999,
              background: darkMode ? 'var(--orange-500)' : 'var(--border-strong)',
              padding: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: darkMode ? 'flex-end' : 'flex-start',
              transition: 'background-color 0.2s ease',
            }}
          >
            <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#FFFFFF' }} />
          </div>
        </Card>

        {/* Invoices & Receipts (Customer) */}
        {user.role === 'customer' && payments.length > 0 && (
          <Card padding={16} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 'var(--text-base)' }}>
              <Receipt size={18} color="var(--orange-500)" />
              Invoices &amp; Receipts
            </div>
            {payments.map((pay, idx) => (
              <div
                key={pay.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: idx > 0 ? 8 : 0,
                  borderTop: idx > 0 ? '1px solid var(--border-light)' : 'none',
                }}
              >
                <div>
                  <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>#{pay.id}</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                    Project #{pay.projectId} • {pay.date || 'Today'}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>
                    ${pay.amount.toLocaleString()}
                  </div>
                  <StatusBadge
                    tone={
                      pay.status === 'Paid'
                        ? 'success'
                        : pay.status === 'Deposit Paid'
                        ? 'info'
                        : 'warning'
                    }
                  >
                    {pay.status}
                  </StatusBadge>
                </div>
              </div>
            ))}
          </Card>
        )}

        <Card padding={16} style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--text-sm)' }}>
          <div style={{ fontWeight: 700, fontSize: 'var(--text-base)' }}>Bettendorf Headquarters</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)' }}>
            <MapPin size={16} color="var(--orange-500)" />
            <span>{COMPANY_INFO.address}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)' }}>
            <Phone size={16} color="var(--orange-500)" />
            <a href="tel:5635051833" style={{ color: 'var(--text-primary)', fontWeight: 600, textDecoration: 'none' }}>
              {COMPANY_INFO.phone}
            </a>
          </div>
          <a
            href={COMPANY_INFO.website}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: 'var(--orange-500)',
              fontWeight: 600,
              textDecoration: 'none',
              marginTop: 2,
              minHeight: 40,
            }}
          >
            Visit americandreamservice.com <ExternalLink size={14} />
          </a>
        </Card>

        <Button variant="outline" onClick={onSignOut}>
          <LogOut size={16} />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
