import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  Car,
  Clock,
  Calendar,
  Phone,
  Check,
  Home,
  Umbrella,
  Wrench,
  Truck,
  Users,
  RotateCcw,
  Navigation,
  BellRing,
  FileEdit,
} from 'lucide-react';
import { QuadCitiesMap } from '../components/QuadCitiesMap';
import { DRIVER_LOADS } from '../data/mockData';
import { getRelativeDayLabel, formatISODate } from '../utils/dates';
import {
  Button,
  Card,
  StatusBadge,
  PhotoUploader,
  EmptyState,
  ApprovalCheckmark,
} from '../components/ui';

const SERVICE_MINI_ICON = {
  driveway: Home,
  patio: Umbrella,
  'concrete-repair': Wrench,
};

function openExternalMaps(address) {
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function DispatcherDashboardScreen({ jobs, crews = [], onOpenJob, onToast }) {
  const [filter, setFilter] = useState('All');
  const [dayFilter, setDayFilter] = useState('all'); // 'all' | -1 | 0 | 1
  const [selectedJobId, setSelectedJobId] = useState(jobs[0]?.id);

  const filters = ['All', 'Scheduled', 'In Progress', 'Completed'];
  const uniqueJobs = useMemo(
    () => Array.from(new Map(jobs.map((j) => [j.id, j])).values()),
    [jobs]
  );

  const filteredJobs = uniqueJobs.filter((j) => {
    const matchesStatus = filter === 'All' || j.status === filter;
    const matchesDay = dayFilter === 'all' || (j.dayOffset ?? 0) === dayFilter;
    return matchesStatus && matchesDay;
  });

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header" style={{ borderBottom: 'none' }}>
        <div style={{ width: 48 }} />
        <span className="header-title">Dispatcher Dashboard</span>
        <button
          type="button"
          className="header-icon-btn"
          onClick={() => onToast('Showing Quad Cities active dispatch')}
          aria-label="Filter options"
        >
          <SlidersHorizontal size={19} />
        </button>
      </div>

      {/* Day / Calendar Switcher */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '4px 16px 8px',
          background: 'var(--bg-card)',
          gap: 8,
        }}
      >
        <button
          type="button"
          onClick={() => setDayFilter((d) => (d === 'all' ? 0 : 'all'))}
          style={{
            minHeight: 34,
            padding: '0 10px',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--border-light)',
            background: dayFilter === 'all' ? 'var(--navy-800)' : 'var(--bg-subtle)',
            color: dayFilter === 'all' ? '#FFFFFF' : 'var(--text-secondary)',
            fontSize: 'var(--text-xs)',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {dayFilter === 'all' ? 'All Days' : 'By Day'}
        </button>

        {dayFilter !== 'all' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="header-icon-btn"
              style={{ minWidth: 36, minHeight: 36 }}
              onClick={() => setDayFilter((d) => Math.max(-1, d - 1))}
              aria-label="Previous day"
            >
              <ChevronLeft size={18} />
            </button>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
              {getRelativeDayLabel(dayFilter)}
            </span>
            <button
              type="button"
              className="header-icon-btn"
              style={{ minWidth: 36, minHeight: 36 }}
              onClick={() => setDayFilter((d) => Math.min(1, d + 1))}
              aria-label="Next day"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        ) : (
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', fontWeight: 600 }}>
            {filteredJobs.length} Active Jobs
          </span>
        )}
      </div>

      {/* Status Filter Pills */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: '4px 16px 12px',
          background: 'var(--bg-card)',
          overflowX: 'auto',
          scrollbarWidth: 'none',
          flexShrink: 0,
        }}
      >
        {filters.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              style={{
                minHeight: 36,
                padding: '0 14px',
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
              {f}
            </button>
          );
        })}
      </div>

      <QuadCitiesMap
        mode="dispatch"
        jobs={filteredJobs}
        selectedJobId={selectedJobId}
        onSelectJob={(job) => {
          setSelectedJobId(job.id);
          onOpenJob(job);
        }}
        height={180}
      />

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filteredJobs.length === 0 ? (
          <EmptyState
            title={`No ${filter.toLowerCase()} jobs`}
            description="Switch day or status filters above to view other Quad Cities jobs."
          />
        ) : (
          filteredJobs.map((job) => {
            const crew = crews.find((c) => c.id === job.crewId);
            const dotColor =
              job.status === 'Scheduled'
                ? 'var(--info-700)'
                : job.status === 'Completed'
                ? 'var(--success-700)'
                : 'var(--orange-500)';

            return (
              <Card
                key={job.id}
                onClick={() => onOpenJob(job)}
                padding="12px 14px"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: dotColor }} />
                    <span style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>#{job.id}</span>
                    <StatusBadge status={job.status}>{job.status}</StatusBadge>
                  </div>
                  <div style={{ fontSize: 'var(--text-sm)', paddingLeft: 16 }}>{job.shortAddress}</div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-secondary)',
                      paddingLeft: 16,
                    }}
                  >
                    {job.status === 'In Progress' ? <Car size={13} /> : <Clock size={13} />}
                    <span>{crew ? crew.name.split('—')[0].trim() : 'Unassigned'} • {job.eta}</span>
                  </div>
                </div>
                <ChevronRight size={18} color="var(--text-muted)" />
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

export function MyTasksScreen({
  jobs,
  onOpenJob,
  onDriverStatusChange,
  onNotifyOnWay,
  onToast,
}) {
  const [dayOffset, setDayOffset] = useState(0);

  const dayTasks = useMemo(() => {
    const deduped = Array.from(new Map(jobs.map((j) => [j.id, j])).values());
    return deduped.filter((j) => (j.dayOffset ?? 0) === dayOffset);
  }, [jobs, dayOffset]);

  const activeTask = dayTasks[0];

  const getNextDriverStatus = (current) => {
    if (current === 'En Route') return 'Arrived';
    if (current === 'Arrived') return 'Done';
    if (current === 'Done') return 'Done';
    return 'En Route';
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <div style={{ width: 48 }} />
        <span className="header-title">My Tasks</span>
        <div className="header-icon-btn">
          <Calendar size={19} />
        </div>
      </div>

      <div
        style={{
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border-light)',
          padding: '4px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <button
          type="button"
          className="header-icon-btn"
          onClick={() => setDayOffset((d) => Math.max(-1, d - 1))}
          aria-label="Previous day"
        >
          <ChevronLeft size={19} />
        </button>
        <span style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
          {getRelativeDayLabel(dayOffset)}
        </span>
        <button
          type="button"
          className="header-icon-btn"
          onClick={() => setDayOffset((d) => Math.min(1, d + 1))}
          aria-label="Next day"
        >
          <ChevronRight size={19} />
        </button>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {dayTasks.length === 0 ? (
          <EmptyState
            title="No tasks for this day"
            description="Use the arrows above to check Today or Tomorrow's schedule."
          />
        ) : (
          <>
            {dayTasks.map((job) => {
              const SvcIcon = SERVICE_MINI_ICON[job.serviceId] || Home;
              const driverStatus = job.driverStatus || 'Pending';
              const nextStatus = getNextDriverStatus(driverStatus);

              return (
                <Card key={job.id} padding={16} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div
                    onClick={() => onOpenJob(job)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && onOpenJob(job)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
                        #{job.id} • {job.timeSlot}
                      </span>
                      <StatusBadge
                        tone={
                          driverStatus === 'Done'
                            ? 'success'
                            : driverStatus === 'Arrived'
                            ? 'warning'
                            : driverStatus === 'En Route'
                            ? 'info'
                            : 'neutral'
                        }
                      >
                        {driverStatus}
                      </StatusBadge>
                    </div>

                    <div style={{ fontSize: 'var(--text-sm)', marginBottom: 4 }}>{job.shortAddress}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                      <SvcIcon size={14} color="var(--orange-500)" />
                      <span>{job.serviceName}</span>
                    </div>
                  </div>

                  {/* Large Driver Quick Actions */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <Button
                      variant="outline"
                      onClick={() => {
                        openExternalMaps(job.address);
                        onToast(`Opening Maps for ${job.shortAddress}`);
                      }}
                    >
                      <Navigation size={16} />
                      Navigate
                    </Button>
                    <Button
                      variant={driverStatus === 'Done' ? 'success' : 'primary'}
                      disabled={driverStatus === 'Done'}
                      onClick={() => onDriverStatusChange(job.id, nextStatus)}
                    >
                      {driverStatus === 'Done' ? 'Done ✓' : `Mark ${nextStatus}`}
                    </Button>
                  </div>
                </Card>
              );
            })}

            {activeTask && (
              <Button
                variant="navy"
                size="xl"
                onClick={() => onNotifyOnWay(activeTask.id)}
              >
                <BellRing size={19} />
                Notify Customer I&apos;m On the Way
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function JobDetailScreen({
  role = 'crew',
  job,
  estimate,
  crews = [],
  onBack,
  onToggleChecklist,
  onToggleDeliveryChecklist,
  onDriverStatusChange,
  onNotifyOnWay,
  onAssignCrew,
  onUpdateJobStatus,
  onUpdateCrewNotes,
  onSaveEstimate,
  onRescheduleJob,
  onAddPhoto,
  onProceedToComplete,
  onToast,
}) {
  const isDriver = role === 'driver';
  const [notesDraft, setNotesDraft] = useState(job.crewNotes || '');
  const [showEstimateModal, setShowEstimateModal] = useState(false);
  const [estAmount, setEstAmount] = useState(String(estimate?.amount || 4850));
  const [estScopeText, setEstScopeText] = useState((estimate?.scope || []).join('\n'));
  const [todayISO] = useState(() => formatISODate(new Date()));
  const [rescheduleDate, setRescheduleDate] = useState(() => job.scheduledDate || formatISODate(new Date()));

  const driverSteps = ['En Route', 'Arrived', 'Done'];
  const activeDriverStatus = job.driverStatus || 'Pending';

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <button type="button" className="header-icon-btn" onClick={onBack} aria-label="Back">
          <ChevronLeft size={22} />
        </button>
        <span className="header-title">Job #{job.id}</span>
        <button
          type="button"
          className="header-icon-btn"
          onClick={() => onToast('Calling customer at (563) 505-1833...')}
          aria-label="Call customer"
        >
          <Phone size={19} />
        </button>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <QuadCitiesMap mode="route" jobs={[job]} height={152} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div>
            <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>{job.shortAddress}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 4 }}>
              <Car size={14} />
              <span>{job.scheduledDate} • {job.eta}</span>
            </div>
          </div>
          <StatusBadge status={job.status}>{job.status}</StatusBadge>
        </div>

        {/* DRIVER VIEW */}
        {isDriver ? (
          <>
            {/* Large Driver Status Buttons: En Route -> Arrived -> Done */}
            <Card padding={14} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>Delivery Status</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {driverSteps.map((st) => {
                  const active = activeDriverStatus === st;
                  return (
                    <Button
                      key={st}
                      variant={active ? (st === 'Done' ? 'success' : 'primary') : 'outline'}
                      size="xl"
                      onClick={() => onDriverStatusChange(job.id, st)}
                      style={{ padding: '0 6px', fontSize: 'var(--text-sm)' }}
                    >
                      {st}
                    </Button>
                  );
                })}
              </div>
            </Card>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <Button
                variant="outline"
                size="xl"
                onClick={() => {
                  openExternalMaps(job.address);
                  onToast(`Opening Maps for ${job.shortAddress}`);
                }}
              >
                <Navigation size={18} />
                Navigate
              </Button>
              <Button
                variant="navy"
                size="xl"
                onClick={() => onNotifyOnWay(job.id)}
                style={{ fontSize: 'var(--text-sm)' }}
              >
                <BellRing size={17} />
                On My Way
              </Button>
            </div>

            <Card padding={16}>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 12 }}>
                Delivery Checklist
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(job.deliveryChecklist || []).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleDeliveryChecklist(job.id, item.id)}
                    style={{
                      minHeight: 48,
                      background: 'var(--bg-subtle)',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    <span
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        border: item.done ? 'none' : '2px solid var(--border-strong)',
                        background: item.done ? 'var(--success-700)' : 'var(--bg-card)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF',
                        flexShrink: 0,
                      }}
                    >
                      {item.done && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span
                      style={{
                        fontSize: 'var(--text-base)',
                        color: item.done ? 'var(--text-muted)' : 'var(--text-primary)',
                        textDecoration: item.done ? 'line-through' : 'none',
                      }}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </Card>

            <div>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 10 }}>
                Delivery Proof Photos
              </div>
              <PhotoUploader
                photos={job.photos}
                onAddPhoto={(url) => onAddPhoto(job.id, url)}
              />
            </div>

            <Button variant="primary" size="xl" onClick={() => onProceedToComplete(job)}>
              Complete &amp; Sign-Off
            </Button>
          </>
        ) : (
          /* CREW LEAD / DISPATCHER VIEW */
          <>
            {/* Status Update */}
            <Card padding={14} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>Update Status</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                {['Pending', 'Scheduled', 'In Progress', 'Completed'].map((st) => {
                  const active = job.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateJobStatus(job.id, st)}
                      style={{
                        minHeight: 40,
                        borderRadius: 'var(--radius-sm)',
                        border: active ? 'none' : '1px solid var(--border-light)',
                        background: active ? 'var(--orange-500)' : 'var(--bg-subtle)',
                        color: active ? '#FFFFFF' : 'var(--text-secondary)',
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: '0 4px',
                      }}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Assign / Reassign Crew & Truck */}
            <Card padding={14} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>Assign Crew &amp; Truck</div>
              <select
                value={job.crewId}
                onChange={(e) => {
                  const chosen = crews.find((c) => c.id === e.target.value);
                  onAssignCrew(job.id, e.target.value, chosen?.truck || job.truck);
                }}
                style={{
                  minHeight: 48,
                  padding: '0 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 600,
                }}
              >
                {crews.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.leadName})
                  </option>
                ))}
              </select>
              <select
                value={job.truck || ''}
                onChange={(e) => onAssignCrew(job.id, job.crewId, e.target.value)}
                style={{
                  minHeight: 48,
                  padding: '0 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 600,
                }}
              >
                <option value="Truck #04 • Mixer & Skid Steer">Truck #04 • Mixer &amp; Skid Steer</option>
                <option value="Truck #07 • Stamping Rig">Truck #07 • Stamping Rig</option>
                <option value="Truck #11 • Dump & Plow">Truck #11 • Dump &amp; Plow</option>
              </select>
            </Card>

            {/* Reschedule Job (Notifies Customer) */}
            <Card padding={14} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>Reschedule &amp; Notify Customer</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="date"
                  min={todayISO}
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  style={{
                    flex: 1,
                    minHeight: 48,
                    padding: '0 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    background: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    fontSize: 'var(--text-sm)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => onRescheduleJob(job.id, rescheduleDate)}
                  style={{
                    minHeight: 48,
                    padding: '0 16px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    background: 'var(--navy-800)',
                    color: '#FFFFFF',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Reschedule
                </button>
              </div>
            </Card>

            {/* 5-Step Crew Checklist: Prep, Forms, Pour, Finish, Cleanup */}
            <Card padding={16}>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 12 }}>
                Concrete Checklist
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {job.checklist.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleChecklist(job.id, item.id)}
                    style={{
                      minHeight: 48,
                      background: 'var(--bg-subtle)',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    <span
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        border: item.done ? 'none' : '2px solid var(--border-strong)',
                        background: item.done ? 'var(--success-700)' : 'var(--bg-card)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF',
                        flexShrink: 0,
                      }}
                    >
                      {item.done && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span
                      style={{
                        fontSize: 'var(--text-base)',
                        color: item.done ? 'var(--text-muted)' : 'var(--text-primary)',
                        textDecoration: item.done ? 'line-through' : 'none',
                      }}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </Card>

            {/* Crew Notes */}
            <Card padding={14} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>Job Notes</div>
              <textarea
                rows={2}
                placeholder="Add crew or site notes..."
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                onBlur={() => onUpdateCrewNotes(job.id, notesDraft)}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 10,
                  fontSize: 'var(--text-sm)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-sans)',
                }}
              />
            </Card>

            {/* Create / Edit Estimate before sending */}
            <Button variant="outline" size="xl" onClick={() => setShowEstimateModal(true)}>
              <FileEdit size={18} />
              Edit &amp; Send Estimate (${(estimate?.amount || 0).toLocaleString()})
            </Button>

            <div>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 10 }}>
                Before / After Photos
              </div>
              <PhotoUploader
                photos={job.photos}
                onAddPhoto={(url) => onAddPhoto(job.id, url)}
              />
            </div>

            <Button variant="primary" size="xl" onClick={() => onProceedToComplete(job)}>
              Complete &amp; Sign-Off
            </Button>
          </>
        )}
      </div>

      {/* Edit & Send Estimate Modal */}
      {showEstimateModal && (
        <div
          onClick={() => setShowEstimateModal(false)}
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
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number(estAmount);
              const scopeLines = estScopeText
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean);
              if (!Number.isNaN(parsed) && parsed > 0) {
                onSaveEstimate(job.estimateId, parsed, scopeLines);
              }
              setShowEstimateModal(false);
            }}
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
            <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>
              Edit Estimate #{job.estimateId}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 700, marginBottom: 6 }}>
                Estimate Total ($)
              </label>
              <input
                type="number"
                required
                min="50"
                value={estAmount}
                onChange={(e) => setEstAmount(e.target.value)}
                style={{
                  width: '100%',
                  minHeight: 48,
                  padding: '0 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--text-base)',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 700, marginBottom: 6 }}>
                Scope Items (one per line)
              </label>
              <textarea
                rows={3}
                value={estScopeText}
                onChange={(e) => setEstScopeText(e.target.value)}
                style={{
                  width: '100%',
                  padding: 12,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--text-sm)',
                  fontFamily: 'var(--font-sans)',
                }}
              />
            </div>
            <Button type="submit" variant="primary" size="xl">
              Send Estimate to Customer
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}

export function JobCompleteScreen({ job, payment, onBack, onMarkComplete }) {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#182940';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(78, 72);
    ctx.bezierCurveTo(62, 34, 118, 22, 102, 68);
    ctx.bezierCurveTo(96, 84, 128, 82, 146, 60);
    ctx.bezierCurveTo(158, 48, 174, 72, 194, 58);
    ctx.bezierCurveTo(212, 46, 232, 68, 258, 62);
    ctx.stroke();
  }, []);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    setDrawing(true);
    setHasSigned(true);
  };

  const moveDraw = (e) => {
    if (!drawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const endDraw = () => setDrawing(false);

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <button type="button" className="header-icon-btn" onClick={onBack} aria-label="Back">
          <ChevronLeft size={22} />
        </button>
        <span className="header-title">Job #{job.id} Complete</span>
        <div style={{ width: 48 }} />
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <img
            src={job.beforeImage}
            alt="Before concrete work"
            style={{ width: '100%', height: 108, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
          />
          <img
            src={job.afterImage}
            alt="After concrete work"
            style={{ width: '100%', height: 108, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
          />
        </div>

        <Card padding={16}>
          <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 10 }}>
            Work Summary
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ApprovalCheckmark size={24} />
            <span style={{ fontSize: 'var(--text-base)' }}>{job.title} completed.</span>
          </div>
        </Card>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>Customer Sign-Off</span>
            <button
              type="button"
              onClick={clearSignature}
              style={{
                minHeight: 36,
                padding: '0 8px',
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                cursor: 'pointer',
              }}
            >
              <RotateCcw size={13} />
              Clear
            </button>
          </div>

          <canvas
            ref={canvasRef}
            width={340}
            height={112}
            onMouseDown={startDraw}
            onMouseMove={moveDraw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={moveDraw}
            onTouchEnd={endDraw}
            style={{
              width: '100%',
              height: 112,
              borderRadius: 'var(--radius-md)',
              border: '1.5px solid var(--border-light)',
              background: '#FFFFFF',
              touchAction: 'none',
              cursor: 'crosshair',
            }}
          />
        </div>

        <Card
          padding={14}
          style={{
            background: 'var(--success-100)',
            borderColor: 'transparent',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <ApprovalCheckmark size={24} />
          <div>
            <div style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
              Invoice #{payment.id}
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--success-700)', fontWeight: 600 }}>
              {payment.status} • ${payment.amount.toLocaleString()}
            </div>
          </div>
        </Card>

        <Button
          variant="primary"
          size="xl"
          disabled={!hasSigned}
          onClick={() => onMarkComplete(job.id)}
        >
          Mark Complete
        </Button>
      </div>
    </div>
  );
}

export function CrewsScreen({ crews, projects }) {
  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <span className="header-title">Active Crews</span>
        <StatusBadge tone="info">{crews.length} Active</StatusBadge>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {crews.map((crew) => {
          const currentProject = projects.find((p) => p.id === crew.currentProjectId);
          return (
            <Card key={crew.id} padding={16}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{crew.name}</span>
                <StatusBadge status={crew.status}>{crew.status}</StatusBadge>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 4 }}>
                <Users size={14} />
                <span>Lead: {crew.leadName} ({crew.members} members)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 6 }}>
                <Truck size={14} />
                <span>{crew.truck}</span>
              </div>
              {currentProject && (
                <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                  #{currentProject.id} • {currentProject.shortAddress}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function CrewQuotesScreen({ projects, estimates, onOpenJob }) {
  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <span className="header-title">Customer Quotes</span>
        <StatusBadge tone="warning">{estimates.length} Quotes</StatusBadge>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {projects.map((proj) => {
          const est = estimates.find((e) => e.id === proj.estimateId);
          return (
            <Card
              key={proj.id}
              onClick={() => onOpenJob(proj)}
              padding={14}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>#{proj.id}</span>
                  <StatusBadge status={est?.status || 'Estimate Ready'}>
                    {est?.status || 'Estimate Ready'}
                  </StatusBadge>
                </div>
                <div style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{proj.title}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 2 }}>
                  {proj.shortAddress} • ${(est?.amount || 0).toLocaleString()}
                </div>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function DriverLoadsScreen({ projects, onOpenJob }) {
  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <span className="header-title">Loads &amp; Materials</span>
        <StatusBadge tone="info">{DRIVER_LOADS.length} Manifests</StatusBadge>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {DRIVER_LOADS.map((load) => {
          const proj = projects.find((p) => p.id === load.projectId);
          return (
            <Card
              key={load.id}
              onClick={() => proj && onOpenJob(proj)}
              padding={16}
              style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
                  Job #{load.projectId} • {load.quantity}
                </span>
                <StatusBadge
                  tone={
                    load.status === 'Loaded'
                      ? 'success'
                      : load.status === 'Staged'
                      ? 'info'
                      : 'neutral'
                  }
                >
                  {load.status}
                </StatusBadge>
              </div>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{load.material}</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                {load.truck} {proj ? `• ${proj.shortAddress}` : ''}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
