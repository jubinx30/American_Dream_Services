import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Home,
  Umbrella,
  BrickWall,
  Wrench,
  Snowflake,
  Footprints,
  Car,
  Building2,
  Layers,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Search,
  Award,
  ShieldCheck,
  MapPin,
  Calendar,
  Check,
  X,
  MessageSquare,
  CloudRain,
  Star,
  CreditCard,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SERVICES, GALLERY_ITEMS } from '../data/mockData';
import { addDays, formatISODate, formatMonthDay } from '../utils/dates';
import {
  Button,
  Card,
  StatusBadge,
  Timeline,
  PhotoUploader,
  SkeletonCard,
  EmptyState,
  ApprovalCheckmark,
} from '../components/ui';

const SERVICE_ICONS = {
  driveway: Home,
  patio: Umbrella,
  'retaining-wall': Layers,
  sidewalk: Footprints,
  'parking-lot': Car,
  'room-addition': Building2,
  foundation: BrickWall,
  'concrete-repair': Wrench,
  'snow-removal': Snowflake,
};

function buildProjectTimeline(project, estimate) {
  const estStatus = estimate?.status || 'Estimate Ready';
  const projStatus = project.status;

  const isApproved = estStatus === 'Approved' || projStatus === 'Scheduled' || projStatus === 'In Progress' || projStatus === 'Completed';
  const isScheduled = projStatus === 'Scheduled' || projStatus === 'In Progress' || projStatus === 'Completed';
  const isInProgress = projStatus === 'In Progress' || projStatus === 'Completed';
  const isCompleted = projStatus === 'Completed';

  return [
    { label: 'Requested', state: 'done', caption: project.sizeLabel || 'Submitted' },
    { label: 'Estimate Ready', state: 'done', caption: `#${estimate?.id || project.id} • $${(estimate?.amount || 0).toLocaleString()}` },
    { label: 'Approved', state: isApproved ? 'done' : 'active', caption: isApproved ? 'E-signed & confirmed' : 'Awaiting your approval' },
    { label: 'Scheduled', state: isScheduled ? 'done' : isApproved ? 'active' : 'pending', caption: isScheduled ? project.scheduledDate : undefined },
    { label: 'In Progress', state: isInProgress ? (isCompleted ? 'done' : 'active') : 'pending', caption: isInProgress ? project.timeSlot : undefined },
    { label: 'Completed', state: isCompleted ? 'done' : 'pending', caption: isCompleted ? 'Care & warranty unlocked' : undefined },
  ];
}

const HERO_SLIDES = [
  {
    id: 'h1',
    image: '/images/driveway-hero.jpg',
    badge: 'Quad Cities • 34+ Yrs Exp',
    title: 'What can we help with?',
    subtitle: 'Custom driveways, patios & concrete built to last.',
    serviceId: 'driveway',
  },
  {
    id: 'h2',
    image: '/images/patio-hero.jpg',
    badge: 'Stamped & Decorative',
    title: 'Transform your patio',
    subtitle: 'Ashlar-slate, broom & decorative outdoor living.',
    serviceId: 'patio',
  },
  {
    id: 'h3',
    image: '/images/driveway-before.jpg',
    badge: 'BBB A+ • Free Estimates',
    title: 'Fast concrete repair',
    subtitle: 'Crack sealing, leveling, sidewalks & snow care.',
    serviceId: 'concrete-repair',
  },
];

const SERVICE_CATEGORIES = {
  All: () => true,
  Concrete: (s) => ['driveway', 'sidewalk', 'parking-lot', 'foundation', 'concrete-repair'].includes(s.id),
  Outdoor: (s) => ['patio', 'retaining-wall', 'room-addition'].includes(s.id),
  Seasonal: (s) => ['snow-removal'].includes(s.id),
};

export function CustomerHomeScreen({
  services = SERVICES,
  recentProject,
  notifications = [],
  onSelectService,
  onRequestEstimate,
  onOpenProject,
  onOpenNotifications,
}) {
  const HERO_HEIGHT = 220;
  const COLLAPSED_TOP = 202;

  const unreadCount = notifications.filter((n) => !n.read).length;
  const [activeSlide, setActiveSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sheetTop, setSheetTop] = useState(COLLAPSED_TOP);
  const [isDragging, setIsDragging] = useState(false);

  const carouselRef = useRef(null);
  const sheetRef = useRef(null);
  const sheetScrollRef = useRef(null);
  const dragStartY = useRef(null);
  const dragStartTop = useRef(COLLAPSED_TOP);
  const dragStartedAtTop = useRef(true);
  const sheetTopRef = useRef(COLLAPSED_TOP);

  useEffect(() => {
    sheetTopRef.current = sheetTop;
  }, [sheetTop]);

  const sheetExpanded = sheetTop <= 60;

  const startDrag = (clientY, target) => {
    const tag = target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    dragStartY.current = clientY;
    dragStartTop.current = sheetTopRef.current;
    dragStartedAtTop.current = (sheetScrollRef.current?.scrollTop || 0) <= 2;
    setIsDragging(true);
  };

  const moveDrag = (clientY) => {
    if (dragStartY.current === null) return false;
    const delta = clientY - dragStartY.current;
    const atTopOfScroll = (sheetScrollRef.current?.scrollTop || 0) <= 2;

    if (dragStartTop.current > 0 || (delta > 0 && dragStartedAtTop.current && atTopOfScroll)) {
      const nextTop = Math.max(0, Math.min(COLLAPSED_TOP, dragStartTop.current + delta));
      setSheetTop(nextTop);
      return true;
    }
    return false;
  };

  const endDrag = () => {
    if (dragStartY.current === null) return;
    dragStartY.current = null;
    setIsDragging(false);
    setSheetTop((prev) => {
      if (prev < 16) return 0;
      if (prev > COLLAPSED_TOP - 16) return COLLAPSED_TOP;
      return prev;
    });
  };

  useEffect(() => {
    const onMouseMove = (e) => moveDrag(e.clientY);
    const onMouseUp = () => endDrag();
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  });

  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const onTouchMove = (e) => {
      if (e.touches.length !== 1) return;
      if (moveDrag(e.touches[0].clientY)) {
        e.preventDefault();
      }
    };
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      el.removeEventListener('touchmove', onTouchMove);
    };
  });

  const handleWheel = (e) => {
    const scrollTop = sheetScrollRef.current?.scrollTop || 0;
    if (e.deltaY > 0 && sheetTop > 0) {
      setSheetTop((prev) => Math.max(0, prev - e.deltaY * 0.65));
    } else if (e.deltaY < 0 && scrollTop <= 2 && sheetTop < COLLAPSED_TOP) {
      setSheetTop((prev) => Math.min(COLLAPSED_TOP, prev - e.deltaY * 0.65));
    }
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || !el.clientWidth) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeSlide) setActiveSlide(idx);
  };

  const scrollToSlide = (idx) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
    setActiveSlide(idx);
  };

  const currentSheetTop = sheetTop;
  const swipeProgress = Math.max(0, Math.min(1, (COLLAPSED_TOP - currentSheetTop) / COLLAPSED_TOP));

  const filteredServices = services.filter((svc) => {
    const matchesSearch =
      !searchQuery.trim() ||
      svc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      svc.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = (SERVICE_CATEGORIES[activeCategory] || SERVICE_CATEGORIES.All)(svc);
    return matchesSearch && matchesCat;
  });

  return (
    <div
      className="page-enter"
      style={{
        position: 'relative',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-app)',
        overflow: 'hidden',
      }}
    >
      {/* App Top Bar */}
      <div
        className="app-header"
        style={{
          zIndex: 20,
        }}
      >
        <BrandLogo compact horizontal />

        <button
          type="button"
          className="header-icon-btn"
          onClick={onOpenNotifications}
          aria-label="Notifications"
          style={{
            position: 'relative',
            background: 'var(--bg-subtle)',
          }}
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: 12,
                right: 13,
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: 'var(--orange-500)',
              }}
            />
          )}
        </button>
      </div>

      {/* Main Content Area below Top Bar (Hero + Overlapping Sliding Sheet) */}
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
        {/* Swipable Hero Carousel */}
        <div style={{ position: 'relative', height: HERO_HEIGHT, width: '100%', overflow: 'hidden' }}>

          {/* Horizontal Scroll-Snap Hero Cards */}
          <div
            ref={carouselRef}
            onScroll={handleCarouselScroll}
            style={{
              display: 'flex',
              width: '100%',
              height: '100%',
              overflowX: 'auto',
              scrollSnapType: 'x mandatory',
              scrollbarWidth: 'none',
            }}
          >
            {HERO_SLIDES.map((slide) => (
              <div
                key={slide.id}
                onClick={() => onSelectService(slide.serviceId)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onSelectService(slide.serviceId)}
                style={{
                  flex: '0 0 100%',
                  width: '100%',
                  height: '100%',
                  scrollSnapAlign: 'start',
                  position: 'relative',
                  cursor: 'pointer',
                }}
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, rgba(14,24,38,0.12) 0%, rgba(14,24,38,0.72) 100%)',
                  }}
                />
                {!sheetExpanded && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 18,
                      right: 18,
                      bottom: 34,
                      color: '#FFFFFF',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-block',
                        background: 'rgba(232, 119, 34, 0.92)',
                        color: '#FFFFFF',
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: 999,
                        marginBottom: 6,
                      }}
                    >
                      {slide.badge}
                    </span>
                    <h1 style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.02em' }}>
                      {slide.title}
                    </h1>
                    <div
                      style={{
                        width: 44,
                        height: 3,
                        background: 'var(--orange-500)',
                        borderRadius: 2,
                        marginTop: 6,
                        marginBottom: 5,
                      }}
                    />
                    <p style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.88)', fontWeight: 500 }}>
                      {slide.subtitle}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Dynamic Depth Shadow Scrim cast onto Hero as sheet swipes up */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 8,
              background: `linear-gradient(180deg, rgba(14, 24, 38, ${(swipeProgress * 0.25).toFixed(2)}) 0%, rgba(14, 24, 38, ${(swipeProgress * 0.55).toFixed(2)}) 100%)`,
              transition: isDragging ? 'none' : 'background 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />

          {/* Carousel Pagination Dots */}
          {!sheetExpanded && (
            <div
              style={{
                position: 'absolute',
                bottom: 24,
                right: 18,
                display: 'flex',
                gap: 6,
                zIndex: 10,
              }}
            >
              {HERO_SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Slide ${i + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    scrollToSlide(i);
                  }}
                  style={{
                    width: activeSlide === i ? 18 : 7,
                    height: 7,
                    borderRadius: 999,
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    background: activeSlide === i ? 'var(--orange-500)' : 'rgba(255,255,255,0.55)',
                    transition: 'width 0.2s ease, background-color 0.2s ease',
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Draggable / Sliding Services Sheet */}
        <div
          ref={sheetRef}
          onMouseDown={(e) => startDrag(e.clientY, e.target)}
          onTouchStart={(e) => startDrag(e.touches[0].clientY, e.target)}
          onTouchEnd={endDrag}
          onTouchCancel={endDrag}
          onWheel={handleWheel}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            top: currentSheetTop,
            background: 'var(--bg-app)',
            borderTopLeftRadius: sheetTop <= 6 ? 0 : 24,
            borderTopRightRadius: sheetTop <= 6 ? 0 : 24,
            boxShadow: `0 -${Math.round(8 + swipeProgress * 24)}px ${Math.round(22 + swipeProgress * 26)}px rgba(14, 24, 38, ${(0.12 + swipeProgress * 0.32).toFixed(2)})`,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 15,
            touchAction: sheetTop <= 2 ? 'pan-y' : 'none',
            transition: isDragging ? 'none' : 'top 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.25s ease',
          }}
        >
          {/* Drag Handle Bar */}
          <div
            onClick={() => setSheetTop((t) => (t <= 60 ? COLLAPSED_TOP : 0))}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSheetTop((t) => (t <= 60 ? COLLAPSED_TOP : 0))}
            aria-label={sheetExpanded ? 'Collapse services sheet' : 'Expand services sheet'}
            style={{
              padding: '10px 16px 6px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              cursor: 'grab',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 40,
                height: 4,
                borderRadius: 999,
                background: 'var(--border-strong)',
              }}
            />
            <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text-muted)' }}>
              {sheetExpanded ? 'Swipe down to show hero' : 'Swipe up for pricing & details'}
            </span>
          </div>

          <div
            ref={sheetScrollRef}
            className="screen-scroll"
            style={{
              padding: '6px 16px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              overflowY: sheetTop <= 2 ? 'auto' : 'hidden',
            }}
          >
          {/* Search Services Pill */}
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-pill)',
              minHeight: 46,
              padding: '0 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              boxShadow: 'var(--shadow-card)',
              flexShrink: 0,
            }}
          >
            <Search size={18} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-pill)',
                minHeight: 46,
                padding: '0 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                boxShadow: 'var(--shadow-card)',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Category Filter Chips */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', flexShrink: 0 }}>
            {Object.keys(SERVICE_CATEGORIES).map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    minHeight: 34,
                    padding: '0 12px',
                    borderRadius: 'var(--radius-pill)',
                    border: 'none',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    background: active ? 'var(--orange-500)' : 'var(--bg-card)',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* 3x3 Modern Services Grid */}
          {filteredServices.length === 0 ? (
            <EmptyState
              title="No matching services"
              description={`Request "${searchQuery}" as a custom service instead.`}
              actionLabel={`Request "${searchQuery}"`}
              onAction={() => onSelectService('custom', searchQuery)}
            />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, flexShrink: 0 }}>
              {filteredServices.map((svc) => {
                const Icon = SERVICE_ICONS[svc.id] || Home;
                return (
                  <Card
                    key={svc.id}
                    onClick={() => onSelectService(svc.id)}
                    padding="12px 6px"
                    radius="16px"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 12,
                        background: 'var(--orange-100)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={20} color="var(--orange-500)" strokeWidth={2.1} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>
                      {svc.name}
                    </span>
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-secondary)' }}>
                      From ${svc.defaultPrice.toLocaleString()}
                    </span>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Custom Service Option */}
          <Card
            onClick={() => onSelectService('custom', searchQuery)}
            padding="10px 14px"
            radius="16px"
            style={{
              border: '1.5px dashed var(--border-strong)',
              background: 'var(--bg-card)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: 'var(--bg-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--orange-500)',
                }}
              >
                <Sparkles size={17} />
              </div>
              <div>
                <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>
                  Don&apos;t see your service?
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                  Request a custom concrete or home project
                </div>
              </div>
            </div>
            <ChevronRight size={18} color="var(--text-muted)" />
          </Card>

          {/* Trust Highlights */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, flexShrink: 0 }}>
            <Card subtle padding={12} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award size={18} color="var(--orange-500)" />
              <div>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>34+ Years</div>
                <div style={{ fontSize: 10.5, color: 'var(--text-secondary)' }}>Family Owned</div>
              </div>
            </Card>
            <Card subtle padding={12} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={18} color="var(--success-700)" />
              <div>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>BBB A+ Rated</div>
                <div style={{ fontSize: 10.5, color: 'var(--text-secondary)' }}>Quad Cities</div>
              </div>
            </Card>
          </div>

          {/* Your Recent Project Card */}
          {recentProject && (
            <Card
              onClick={() => onOpenProject(recentProject)}
              padding={10}
              radius="16px"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <img
                  src={recentProject.heroImage}
                  alt={recentProject.title}
                  draggable={false}
                  style={{ width: 64, height: 46, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>
                    Your Recent Project • #{recentProject.id}
                  </div>
                  <div
                    style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {recentProject.serviceName} — {recentProject.city}
                  </div>
                </div>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" style={{ flexShrink: 0 }} />
            </Card>
          )}

          <Button
            variant="primary"
            onClick={onRequestEstimate}
            style={{ borderRadius: 999, flexShrink: 0 }}
          >
            Request an Estimate
            <ArrowRight size={17} />
          </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NewRequestScreen({
  services = SERVICES,
  initialServiceId = 'driveway',
  initialCustomName = '',
  onBack,
  onSubmitRequest,
}) {
  const [todayISO] = useState(() => formatISODate(new Date()));
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [customServiceName, setCustomServiceName] = useState(initialCustomName);
  const [address, setAddress] = useState('123 Maple St, Bettendorf, IA');
  const [preferredDate, setPreferredDate] = useState(() => formatISODate(addDays(new Date(), 3)));
  const [sizeMode, setSizeMode] = useState('preset'); // 'preset' | 'custom'
  const [sizePreset, setSizePreset] = useState('Medium');
  const [lengthFt, setLengthFt] = useState('20');
  const [widthFt, setWidthFt] = useState('24');
  const [siteVisitNeeded, setSiteVisitNeeded] = useState(true);
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState(['/images/driveway-hero.jpg', '/images/driveway-before.jpg']);
  const [showServicePicker, setShowServicePicker] = useState(false);

  const isCustom = serviceId === 'custom';
  const selectedService = isCustom
    ? { id: 'custom', name: 'Custom Service' }
    : services.find((s) => s.id === serviceId) || services[0];
  const SelectedIcon = isCustom ? Sparkles : SERVICE_ICONS[selectedService.id] || Home;

  const sizeLabel =
    sizeMode === 'custom'
      ? `${lengthFt || 20} × ${widthFt || 20} ft`
      : sizePreset;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitRequest({
      serviceId,
      customServiceName: isCustom ? customServiceName.trim() || 'Custom Service' : '',
      address,
      preferredDate,
      sizeLabel,
      sizePreset,
      siteVisitNeeded,
      notes,
      photos,
    });
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <button type="button" className="header-icon-btn" onClick={onBack} aria-label="Back">
          <ChevronLeft size={22} />
        </button>
        <span className="header-title">New Request</span>
        <div style={{ width: 48 }} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="screen-scroll"
        style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <div>
          <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 8 }}>
            Service Type
          </label>
          <Card
            onClick={() => setShowServicePicker(true)}
            padding="12px 16px"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <SelectedIcon size={20} color="var(--orange-500)" />
              <span style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>{selectedService.name}</span>
            </div>
            <ChevronRight size={18} color="var(--text-muted)" />
          </Card>
        </div>

        {isCustom && (
          <div>
            <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 8 }}>
              Custom Service Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Garage floor coating, concrete steps..."
              value={customServiceName}
              onChange={(e) => setCustomServiceName(e.target.value)}
              style={{
                width: '100%',
                minHeight: 48,
                padding: '0 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontSize: 'var(--text-base)',
                fontFamily: 'var(--font-sans)',
              }}
            />
          </div>
        )}

        {/* Approximate Size */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <label style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>Approximate Size</label>
            <button
              type="button"
              onClick={() => setSizeMode((m) => (m === 'preset' ? 'custom' : 'preset'))}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--orange-500)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {sizeMode === 'preset' ? 'Enter L × W (ft)' : 'Use S / M / L'}
            </button>
          </div>

          {sizeMode === 'preset' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {['Small', 'Medium', 'Large'].map((sz) => {
                const active = sizePreset === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSizePreset(sz)}
                    style={{
                      minHeight: 48,
                      borderRadius: 'var(--radius-sm)',
                      border: active ? '1.5px solid var(--orange-500)' : '1px solid var(--border-light)',
                      background: active ? 'var(--orange-100)' : 'var(--bg-card)',
                      color: active ? 'var(--orange-500)' : 'var(--text-primary)',
                      fontSize: 'var(--text-sm)',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  minHeight: 48,
                  padding: '0 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>L (ft)</span>
                <input
                  type="number"
                  min="4"
                  value={lengthFt}
                  onChange={(e) => setLengthFt(e.target.value)}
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
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  minHeight: 48,
                  padding: '0 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>W (ft)</span>
                <input
                  type="number"
                  min="4"
                  value={widthFt}
                  onChange={(e) => setWidthFt(e.target.value)}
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
            </div>
          )}
        </div>

        {/* Site Visit Toggle */}
        <Card
          onClick={() => setSiteVisitNeeded((v) => !v)}
          padding="12px 16px"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div>
            <div style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Site visit needed?</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              {siteVisitNeeded ? 'Yes — crew lead will measure on-site' : 'No — quote from photos & size'}
            </div>
          </div>
          <div
            style={{
              width: 44,
              height: 26,
              borderRadius: 999,
              background: siteVisitNeeded ? 'var(--orange-500)' : 'var(--border-strong)',
              padding: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: siteVisitNeeded ? 'flex-end' : 'flex-start',
            }}
          >
            <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#FFFFFF' }} />
          </div>
        </Card>

        <div>
          <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 8 }}>
            Property Address
          </label>
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-md)',
              minHeight: 48,
              padding: '0 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <MapPin size={19} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                fontSize: 'var(--text-base)',
                color: 'var(--text-primary)',
                width: '100%',
                outline: 'none',
                fontFamily: 'var(--font-sans)',
              }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 8 }}>
            Preferred Date
          </label>
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-md)',
              minHeight: 48,
              padding: '0 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <Calendar size={19} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
            <input
              type="date"
              min={todayISO}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                fontSize: 'var(--text-base)',
                color: 'var(--text-primary)',
                width: '100%',
                outline: 'none',
                fontFamily: 'var(--font-sans)',
              }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 8 }}>
            Project Notes (Optional)
          </label>
          <textarea
            rows={3}
            placeholder="Tell us more about your project..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-md)',
              padding: 14,
              fontSize: 'var(--text-base)',
              color: 'var(--text-primary)',
              resize: 'none',
              fontFamily: 'var(--font-sans)',
              outline: 'none',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 8 }}>
            Add Photos (Optional)
          </label>
          <PhotoUploader
            photos={photos}
            onAddPhoto={(url) => setPhotos((prev) => [...prev, url])}
          />
        </div>

        <Button type="submit" variant="primary">
          Submit Request
        </Button>
      </form>

      {showServicePicker && (
        <div
          onClick={() => setShowServicePicker(false)}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(14, 24, 38, 0.55)',
            display: 'flex',
            alignItems: 'flex-end',
            zIndex: 40,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxHeight: '72%',
              overflowY: 'auto',
              background: 'var(--bg-card)',
              borderTopLeftRadius: 'var(--radius-lg)',
              borderTopRightRadius: 'var(--radius-lg)',
              padding: '20px 16px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: 6 }}>
              Select Service Type
            </div>
            {services.map((svc) => {
              const Icon = SERVICE_ICONS[svc.id] || Home;
              const selected = svc.id === serviceId;
              return (
                <Card
                  key={svc.id}
                  onClick={() => {
                    setServiceId(svc.id);
                    setShowServicePicker(false);
                  }}
                  padding="12px 14px"
                  style={{
                    borderColor: selected ? 'var(--orange-500)' : 'var(--border-light)',
                    background: selected ? 'var(--orange-100)' : 'var(--bg-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Icon size={19} color="var(--orange-500)" />
                    <div>
                      <div style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>{svc.name}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{svc.subtitle}</div>
                    </div>
                  </div>
                  {selected && <Check size={18} color="var(--orange-500)" />}
                </Card>
              );
            })}
            <Card
              onClick={() => {
                setServiceId('custom');
                setShowServicePicker(false);
              }}
              padding="12px 14px"
              style={{
                borderColor: isCustom ? 'var(--orange-500)' : 'var(--border-light)',
                background: isCustom ? 'var(--orange-100)' : 'var(--bg-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Sparkles size={19} color="var(--orange-500)" />
                <div>
                  <div style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Custom Service</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                    Describe a project not listed above
                  </div>
                </div>
              </div>
              {isCustom && <Check size={18} color="var(--orange-500)" />}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export function EstimateDetailsScreen({
  project,
  estimate,
  payment,
  onBack,
  onApproveEstimate,
  onPayDeposit,
  onRequestChanges,
  onDeclineEstimate,
  onRescheduleWeather,
  onSubmitReview,
  onMessageContractor,
}) {
  const [flowStep, setFlowStep] = useState('details'); // 'details' | 'esign' | 'deposit' | 'changes'
  const [typedSignature, setTypedSignature] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [changeNote, setChangeNote] = useState('');
  const [rating, setRating] = useState(project.review?.rating || 0);
  const [reviewComment, setReviewComment] = useState(project.review?.comment || '');

  const isApproved = estimate.status === 'Approved';
  const isDeclined = estimate.status === 'Declined';
  const isCompleted = project.status === 'Completed';
  const depositAmount = payment?.depositAmount || Math.round(estimate.amount * 0.25);

  const timelineSteps = buildProjectTimeline(project, estimate);

  if (flowStep === 'esign') {
    return (
      <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
        <div className="app-header">
          <button type="button" className="header-icon-btn" onClick={() => setFlowStep('details')} aria-label="Back">
            <ChevronLeft size={22} />
          </button>
          <span className="header-title">Sign Estimate #{estimate.id}</span>
          <div style={{ width: 48 }} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onApproveEstimate(estimate.id, typedSignature);
            setFlowStep('deposit');
          }}
          className="screen-scroll"
          style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <Card padding={16}>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{project.title}</div>
            <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginTop: 4 }}>
              ${estimate.amount.toLocaleString()}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
              25% deposit due after signing: <strong>${depositAmount.toLocaleString()}</strong>
            </div>
          </Card>

          <div>
            <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 8 }}>
              Type Your Full Name to E-Sign
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Carla Henderson"
              value={typedSignature}
              onChange={(e) => setTypedSignature(e.target.value)}
              style={{
                width: '100%',
                minHeight: 48,
                padding: '0 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontSize: 'var(--text-base)',
                fontFamily: 'var(--font-sans)',
              }}
            />
          </div>

          <Card
            onClick={() => setAgreedTerms((a) => !a)}
            padding={14}
            style={{ display: 'flex', alignItems: 'center', gap: 12 }}
          >
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                border: agreedTerms ? 'none' : '2px solid var(--border-strong)',
                background: agreedTerms ? 'var(--orange-500)' : 'var(--bg-card)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {agreedTerms && <Check size={14} strokeWidth={3} />}
            </span>
            <span style={{ fontSize: 'var(--text-sm)' }}>
              I agree to the terms, scope of work, and 25% deposit schedule.
            </span>
          </Card>

          <Button type="submit" variant="primary" disabled={!typedSignature.trim() || !agreedTerms}>
            Confirm &amp; Continue to Deposit
          </Button>
        </form>
      </div>
    );
  }

  if (flowStep === 'deposit') {
    return (
      <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
        <div className="app-header">
          <button type="button" className="header-icon-btn" onClick={() => setFlowStep('details')} aria-label="Back">
            <ChevronLeft size={22} />
          </button>
          <span className="header-title">Deposit Payment</span>
          <div style={{ width: 48 }} />
        </div>

        <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card padding={18} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
              25% Booking Deposit • #{estimate.id}
            </div>
            <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginTop: 6 }}>
              ${depositAmount.toLocaleString()}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--success-700)', fontWeight: 600, marginTop: 4 }}>
              Remaining balance (${(estimate.amount - depositAmount).toLocaleString()}) due on completion
            </div>
          </Card>

          <Card padding={16} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <CreditCard size={22} color="var(--orange-500)" />
              <div>
                <div style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>Visa •••• 4242</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Demo payment method</div>
              </div>
            </div>
            <StatusBadge tone="info">Default</StatusBadge>
          </Card>

          <Button
            variant="primary"
            onClick={() => {
              onPayDeposit(project.id);
              setFlowStep('details');
            }}
          >
            Pay ${depositAmount.toLocaleString()} Deposit
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header" style={{ justifyContent: 'flex-start', gap: 4 }}>
        <button type="button" className="header-icon-btn" onClick={onBack} aria-label="Back">
          <ChevronLeft size={22} />
        </button>
        <span className="header-title">Project #{project.id}</span>
      </div>

      <div className="screen-scroll">
        <div style={{ position: 'relative', height: 170, width: '100%' }}>
          <img
            src={project.heroImage}
            alt={project.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <div style={{ position: 'absolute', bottom: 12, left: 16 }}>
            <StatusBadge
              status={isDeclined ? 'Cancelled' : estimate.status}
              icon={isApproved ? <ApprovalCheckmark size={16} /> : <Check size={13} strokeWidth={3} />}
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.22)' }}
            >
              {estimate.status}
            </StatusBadge>
          </div>
        </div>

        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Weather-Delay Banner with 1-tap reschedule */}
          {project.weatherDelay?.active && !isCompleted && (
            <Card
              padding={14}
              style={{
                background: 'var(--warning-100)',
                borderColor: 'var(--orange-400)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--warning-700)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                <CloudRain size={18} />
                <span>{project.weatherDelay.reason}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[2, 4, 7].map((offset) => {
                  const target = addDays(new Date(), offset);
                  return (
                    <button
                      key={offset}
                      type="button"
                      onClick={() => onRescheduleWeather(project.id, formatISODate(target))}
                      style={{
                        minHeight: 36,
                        padding: '0 12px',
                        borderRadius: 'var(--radius-pill)',
                        border: 'none',
                        background: 'var(--bg-card)',
                        color: 'var(--text-primary)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {formatMonthDay(target)}
                    </button>
                  );
                })}
              </div>
            </Card>
          )}

          <div>
            <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>{project.title}</h1>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 4 }}>
              {project.address}
            </p>
            <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginTop: 10 }}>
              ${estimate.amount.toLocaleString()}
            </div>
          </div>

          {/* 6-Step Project Status Timeline */}
          <Card padding={16}>
            <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 12 }}>
              Project Timeline
            </div>
            <Timeline steps={timelineSteps} />
          </Card>

          {/* Progress Photos in Timeline */}
          <Card padding={16}>
            <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 10 }}>
              Progress Photos
            </div>
            <div style={{ display: 'flex', gap: 10, overflowX: 'auto' }}>
              {project.photos.map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt={`Progress ${idx + 1}`}
                  style={{ width: 108, height: 80, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
                />
              ))}
            </div>
          </Card>

          {/* Line-Item Breakdown */}
          {estimate.lineItems && (
            <Card padding={16}>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 10 }}>
                Line-Item Breakdown
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {estimate.lineItems.map((li, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 'var(--text-sm)',
                      paddingBottom: 6,
                      borderBottom: idx < estimate.lineItems.length - 1 ? '1px solid var(--border-light)' : 'none',
                    }}
                  >
                    <span style={{ color: 'var(--text-secondary)' }}>{li.label}</span>
                    <span style={{ fontWeight: 700 }}>${li.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Included / Excluded */}
          {(estimate.included || estimate.excluded) && (
            <Card padding={16} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {estimate.included && (
                <div>
                  <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 6 }}>Included</div>
                  {estimate.included.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', marginBottom: 4 }}>
                      <Check size={15} color="var(--success-700)" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}
              {estimate.excluded && (
                <div>
                  <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 6 }}>Not Included</div>
                  {estimate.excluded.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 4 }}>
                      <X size={15} color="var(--error-700)" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* Completion: Care/Cure, Warranty, 1-5 Star Review */}
          {isCompleted && (
            <>
              <Card padding={16} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 'var(--text-base)' }}>
                  <Sparkles size={18} color="var(--orange-500)" />
                  Care &amp; Cure Instructions
                </div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  Keep vehicles off new concrete for 7 days. Avoid de-icing salts during the first winter to protect the surface finish.
                </p>
              </Card>

              <Card padding={16} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <ShieldCheck size={24} color="var(--success-700)" />
                <div>
                  <div style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>2-Year Workmanship Warranty</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                    Covered by American Dream Services • (563) 505-1833
                  </div>
                </div>
              </Card>

              <Card padding={16} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
                  {project.review ? 'Your Review' : 'Rate Your Experience'}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => !project.review && setRating(star)}
                      style={{
                        minWidth: 44,
                        minHeight: 44,
                        background: 'none',
                        border: 'none',
                        cursor: project.review ? 'default' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      aria-label={`${star} stars`}
                    >
                      <Star
                        size={26}
                        color="var(--orange-500)"
                        fill={star <= rating ? 'var(--orange-500)' : 'none'}
                      />
                    </button>
                  ))}
                </div>
                {!project.review && (
                  <>
                    <textarea
                      rows={2}
                      placeholder="Optional feedback for Bryan & crew..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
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
                    <Button
                      variant="primary"
                      disabled={rating === 0}
                      onClick={() => onSubmitReview(project.id, rating, reviewComment)}
                    >
                      Submit Review
                    </Button>
                  </>
                )}
              </Card>
            </>
          )}

          {/* Request Changes Inline Sheet */}
          {flowStep === 'changes' && (
            <Card padding={14} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>Request Changes</div>
              <textarea
                rows={2}
                placeholder="Describe what you'd like adjusted..."
                value={changeNote}
                onChange={(e) => setChangeNote(e.target.value)}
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
              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="outline" onClick={() => setFlowStep('details')}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  disabled={!changeNote.trim()}
                  onClick={() => {
                    onRequestChanges(estimate.id, changeNote.trim());
                    setChangeNote('');
                    setFlowStep('details');
                  }}
                >
                  Send Note
                </Button>
              </div>
            </Card>
          )}

          {/* Primary Actions */}
          {!isCompleted && !isDeclined && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {!isApproved ? (
                <>
                  <Button variant="primary" onClick={() => setFlowStep('esign')}>
                    Approve &amp; Sign Estimate
                  </Button>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <Button variant="outline" onClick={() => setFlowStep('changes')}>
                      Request Changes
                    </Button>
                    <Button variant="outline" onClick={() => onDeclineEstimate(estimate.id)}>
                      Decline
                    </Button>
                  </div>
                </>
              ) : (
                payment?.status === 'Pending' && (
                  <Button variant="primary" onClick={() => setFlowStep('deposit')}>
                    Pay ${depositAmount.toLocaleString()} Deposit
                  </Button>
                )
              )}

              <Button variant="outline" onClick={() => onMessageContractor(project.id)}>
                <MessageSquare size={17} />
                Message Contractor
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CustomerProjectsScreen({
  projects,
  estimates,
  isLoading = false,
  onOpenProject,
  onNewRequest,
}) {
  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <span className="header-title">Your Projects</span>
        <button
          type="button"
          onClick={onNewRequest}
          style={{
            minHeight: 40,
            padding: '0 14px',
            background: 'var(--orange-100)',
            color: 'var(--orange-500)',
            border: 'none',
            borderRadius: 'var(--radius-pill)',
            fontSize: 'var(--text-sm)',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          + New
        </button>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {isLoading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : projects.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Request a free concrete or home-improvement estimate to get started."
            actionLabel="Request an estimate"
            onAction={onNewRequest}
          />
        ) : (
          projects.map((p) => {
            const est = estimates.find((e) => e.id === p.estimateId);
            const badgeText = p.status === 'Pending' ? est?.status || 'Requested' : p.status;
            const amount = est?.amount ?? 0;

            return (
              <Card
                key={p.id}
                onClick={() => onOpenProject(p)}
                padding={12}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <img
                    src={p.heroImage}
                    alt={p.title}
                    style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-secondary)' }}>
                        #{p.id}
                      </span>
                      <StatusBadge status={badgeText}>{badgeText}</StatusBadge>
                    </div>
                    <div style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{p.title}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {p.shortAddress} • ${amount.toLocaleString()}
                    </div>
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

export function CustomerGalleryScreen({ onRequestSimilar }) {
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'Driveway', 'Patio', 'Concrete Repair'];

  const items =
    filter === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((g) => g.category === filter);

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <span className="header-title">Quad Cities Gallery</span>
        <StatusBadge tone="warning">Before &amp; After</StatusBadge>
      </div>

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
        {categories.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              style={{
                minHeight: 34,
                padding: '0 12px',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                background: active ? 'var(--orange-500)' : 'var(--bg-subtle)',
                color: active ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.map((item) => (
          <Card key={item.id} padding={14} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div style={{ position: 'relative' }}>
                <img
                  src={item.beforeImage}
                  alt={`${item.title} before`}
                  style={{ width: '100%', height: 96, borderRadius: 10, objectFit: 'cover', display: 'block' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: 6,
                    left: 6,
                    background: 'rgba(14, 24, 38, 0.78)',
                    color: '#FFFFFF',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 999,
                  }}
                >
                  Before
                </span>
              </div>
              <div style={{ position: 'relative' }}>
                <img
                  src={item.afterImage}
                  alt={`${item.title} after`}
                  style={{ width: '100%', height: 96, borderRadius: 10, objectFit: 'cover', display: 'block' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: 6,
                    left: 6,
                    background: 'var(--success-700)',
                    color: '#FFFFFF',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 999,
                  }}
                >
                  After
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <div style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{item.title}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                  {item.location} • {item.priceRange}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: 'var(--orange-500)', fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                <Star size={13} fill="var(--orange-500)" />
                <span>{item.rating}.0</span>
              </div>
            </div>

            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              &ldquo;{item.review}&rdquo; — <strong>{item.reviewer}</strong>
            </p>

            <Button
              variant="outline"
              onClick={() => onRequestSimilar(item.serviceId)}
            >
              Request Similar
              <ArrowRight size={15} />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function NotificationsScreen({ notifications, onBack, onSelectNotification, onMarkAllRead }) {
  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
      <div className="app-header">
        <button type="button" className="header-icon-btn" onClick={onBack} aria-label="Back">
          <ChevronLeft size={22} />
        </button>
        <span className="header-title">Notifications</span>
        <button
          type="button"
          onClick={onMarkAllRead}
          style={{
            minHeight: 40,
            padding: '0 8px',
            background: 'none',
            border: 'none',
            color: 'var(--orange-500)',
            fontSize: 'var(--text-xs)',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Read all
        </button>
      </div>

      <div className="screen-scroll" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {notifications.length === 0 ? (
          <EmptyState title="No notifications" description="You're all caught up on your Quad Cities projects." />
        ) : (
          notifications.map((n) => (
            <Card
              key={n.id}
              onClick={() => onSelectNotification(n)}
              padding={14}
              style={{
                borderColor: n.read ? 'var(--border-light)' : 'var(--orange-400)',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{n.title}</span>
                {!n.read && <StatusBadge tone="warning">New</StatusBadge>}
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{n.body}</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{n.createdAt}</div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
