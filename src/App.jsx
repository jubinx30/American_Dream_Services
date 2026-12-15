import React, { useState } from 'react';
import {
  Home,
  FolderKanban,
  Images,
  User,
  MapPin,
  Users,
  ClipboardList,
  Map as MapIcon,
  BarChart3,
  Wrench,
  FileText,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import {
  INITIAL_PROJECTS,
  INITIAL_ESTIMATES,
  INITIAL_PAYMENTS,
  INITIAL_MESSAGES,
  INITIAL_CREWS,
  INITIAL_NOTIFICATIONS,
  INITIAL_USER_LIST,
  SERVICES,
} from './data/mockData';
import { addDays, formatMonthDayYear } from './utils/dates';
import { RoleAuthScreen } from './screens/RoleAuthScreen';
import {
  CustomerHomeScreen,
  NewRequestScreen,
  EstimateDetailsScreen,
  CustomerProjectsScreen,
  CustomerGalleryScreen,
  NotificationsScreen,
} from './screens/CustomerScreens';
import {
  DispatcherDashboardScreen,
  MyTasksScreen,
  JobDetailScreen,
  JobCompleteScreen,
  CrewsScreen,
  CrewQuotesScreen,
  DriverLoadsScreen,
} from './screens/OperationsScreens';
import {
  AdminOverviewScreen,
  AdminUsersScreen,
  AdminServicesScreen,
} from './screens/AdminScreens';
import { MessagesScreen, AccountScreen } from './screens/SharedScreens';
import { QuadCitiesMap } from './components/QuadCitiesMap';
import { SplashScreen } from './components/SplashScreen';
import { BottomNav, StatusBadge } from './components/ui';

const ROLE_LABELS = {
  customer: 'Customer',
  driver: 'Driver',
  crew: 'Crew Lead',
  admin: 'Admin',
};

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [tab, setTab] = useState('home');
  const [subScreen, setSubScreen] = useState(null);

  // Normalized Data Models
  const [users, setUsers] = useState(INITIAL_USER_LIST);
  const [services, setServices] = useState(SERVICES);
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [estimates, setEstimates] = useState(INITIAL_ESTIMATES);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [crews] = useState(INITIAL_CREWS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const [selectedMessageProjectId, setSelectedMessageProjectId] = useState(INITIAL_PROJECTS[0].id);
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2800);
  };

  const handleSignIn = (userObj) => {
    setCurrentUser(userObj);
    setSubScreen(null);
    if (userObj.role === 'customer') setTab('home');
    if (userObj.role === 'crew') setTab('dispatch');
    if (userObj.role === 'driver') setTab('tasks');
    if (userObj.role === 'admin') setTab('overview');
  };

  const handleCustomerSignUp = ({ name, email, phone }) => {
    const newUser = {
      id: `usr-cust-${Date.now()}`,
      role: 'customer',
      roleLabel: 'Customer',
      status: 'Active',
      name,
      email,
      phone,
      subtitle: 'Customer Account',
    };
    setUsers((prev) => [...prev, newUser]);
    return newUser;
  };

  // Admin handlers
  const handleApproveUser = (userId) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: 'Active' } : u))
    );
    showToast('Staff account approved.');
  };

  const handleChangeUserRole = (userId, newRole) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, role: newRole, roleLabel: ROLE_LABELS[newRole] } : u
      )
    );
    showToast(`Updated role to ${ROLE_LABELS[newRole]}.`);
  };

  const handleCreateStaff = ({ name, email, role }) => {
    const newStaff = {
      id: `usr-staff-${Date.now()}`,
      role,
      roleLabel: ROLE_LABELS[role],
      status: 'Active',
      name,
      email,
      phone: '(563) 505-1833',
      subtitle: `${ROLE_LABELS[role]} • Provisioned by Admin`,
    };
    setUsers((prev) => [newStaff, ...prev]);
    showToast(`${ROLE_LABELS[role]} account created for ${name}.`);
  };

  const handleUpdateServicePrice = (serviceId, newPrice) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, defaultPrice: newPrice } : s))
    );
    showToast('Base pricing updated.');
  };

  const handleSubmitRequest = ({
    serviceId,
    customServiceName,
    address,
    preferredDate,
    sizeLabel,
    sizePreset,
    siteVisitNeeded,
    notes,
    photos,
  }) => {
    const isCustom = serviceId === 'custom';
    const svc = isCustom
      ? {
          id: 'custom',
          name: customServiceName || 'Custom Service',
          defaultPrice: 2500,
          scope: ['Site assessment & measurements', 'Custom concrete / construction work', 'Final inspection & cleanup'],
        }
      : services.find((s) => s.id === serviceId) || services[0];
    const maxId = projects.reduce((max, p) => Math.max(max, Number(p.id) || 1047), 1047);
    const nextId = String(maxId + 1);
    const cityMatch = address.split(',')[1]?.trim() || 'Bettendorf';

    const sizeMultiplier = sizePreset === 'Large' ? 1.35 : sizePreset === 'Small' ? 0.75 : 1;
    const estimatedAmount = Math.round((svc.defaultPrice * sizeMultiplier) / 50) * 50;

    const newEstimate = {
      id: nextId,
      projectId: nextId,
      amount: estimatedAmount,
      status: 'Estimate Ready',
      validUntil: formatMonthDayYear(addDays(new Date(), 14)),
      scope: svc.scope,
      lineItems: [
        { label: 'Site prep & base work', amount: Math.round(estimatedAmount * 0.3) },
        { label: `${svc.name} materials & labor`, amount: Math.round(estimatedAmount * 0.55) },
        { label: 'Finish & site cleanup', amount: estimatedAmount - Math.round(estimatedAmount * 0.3) - Math.round(estimatedAmount * 0.55) },
      ],
      included: svc.scope,
      excluded: ['City permit fees if applicable'],
    };

    const newPayment = {
      id: `INV-${nextId}`,
      projectId: nextId,
      amount: estimatedAmount,
      depositAmount: Math.round(estimatedAmount * 0.25),
      status: 'Pending',
      date: formatMonthDayYear(new Date()),
    };

    const newProject = {
      id: nextId,
      estimateId: nextId,
      paymentId: newPayment.id,
      crewId: 'crew-a',
      truck: 'Truck #04 • Mixer & Skid Steer',
      driverId: 'usr-drv-1',
      customerId: currentUser?.id || 'usr-cust-1',
      title: `${svc.name} Installation`,
      serviceId: svc.id,
      serviceName: svc.name,
      address,
      shortAddress: address.replace(', IA', '').replace(', IL', ''),
      city: cityMatch,
      coords: { lat: 41.528 + projects.length * 0.002, lng: -90.525 - projects.length * 0.003 },
      status: 'Pending',
      driverStatus: 'Pending',
      scheduledDate: preferredDate,
      dayOffset: 0,
      timeSlot: '3:00 PM – 5:00 PM',
      eta: preferredDate,
      sizeLabel,
      siteVisitNeeded,
      heroImage: photos[0] || '/images/driveway-hero.jpg',
      beforeImage: photos[1] || '/images/driveway-before.jpg',
      afterImage: photos[0] || '/images/driveway-hero.jpg',
      checklist: [
        { id: 'c1', label: 'Prep', done: false },
        { id: 'c2', label: 'Forms', done: false },
        { id: 'c3', label: 'Pour', done: false },
        { id: 'c4', label: 'Finish', done: false },
        { id: 'c5', label: 'Cleanup', done: false },
      ],
      deliveryChecklist: [
        { id: 'd1', label: 'Verify load & materials', done: false },
        { id: 'd2', label: 'Confirm site access', done: false },
        { id: 'd3', label: 'Capture delivery proof photo', done: false },
      ],
      crewNotes: notes || '',
      photos,
      arrived: false,
      notes,
    };

    setEstimates((prev) => [newEstimate, ...prev]);
    setPayments((prev) => [newPayment, ...prev]);
    setProjects((prev) => [newProject, ...prev]);
    setSubScreen({ type: 'estimate', projectId: nextId });
    showToast(`Request #${nextId} submitted! Estimate #${nextId} is ready.`);
  };

  const handleApproveEstimate = (estimateId, signatureName) => {
    setEstimates((prev) =>
      prev.map((e) =>
        e.id === estimateId ? { ...e, status: 'Approved', signedBy: signatureName } : e
      )
    );
    setProjects((prev) =>
      prev.map((p) => (p.estimateId === estimateId ? { ...p, status: 'Scheduled' } : p))
    );
    showToast(`Estimate #${estimateId} signed! Complete deposit to lock schedule.`);
  };

  const handlePayDeposit = (projectId) => {
    const proj = projects.find((p) => p.id === projectId);
    if (proj) {
      setPayments((prev) =>
        prev.map((pay) =>
          pay.id === proj.paymentId ? { ...pay, status: 'Deposit Paid' } : pay
        )
      );
    }
    showToast(`Deposit paid for Project #${projectId}!`);
  };

  const handleRequestChanges = (estimateId, note) => {
    setEstimates((prev) =>
      prev.map((e) => (e.id === estimateId ? { ...e, status: 'Changes Requested' } : e))
    );
    handleSendMessage(estimateId, `Requested changes: ${note}`);
    showToast('Change request sent to contractor.');
  };

  const handleDeclineEstimate = (estimateId) => {
    setEstimates((prev) =>
      prev.map((e) => (e.id === estimateId ? { ...e, status: 'Declined' } : e))
    );
    showToast(`Estimate #${estimateId} declined.`);
  };

  const handleRescheduleWeather = (projectId, newDate) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, scheduledDate: newDate, weatherDelay: { ...p.weatherDelay, active: false } }
          : p
      )
    );
    showToast(`Project #${projectId} rescheduled to ${newDate}.`);
  };

  const handleSubmitReview = (projectId, rating, comment) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, review: { rating, comment } } : p
      )
    );
    showToast(`Thank you for your ${rating}-star review!`);
  };

  const handleToggleChecklist = (jobId, itemId) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === jobId
          ? {
            ...p,
            checklist: p.checklist.map((c) =>
              c.id === itemId ? { ...c, done: !c.done } : c
            ),
          }
          : p
      )
    );
  };

  const handleToggleDeliveryChecklist = (jobId, itemId) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === jobId
          ? {
            ...p,
            deliveryChecklist: (p.deliveryChecklist || []).map((c) =>
              c.id === itemId ? { ...c, done: !c.done } : c
            ),
          }
          : p
      )
    );
  };

  const handleDriverStatusChange = (jobId, nextDriverStatus) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === jobId
          ? {
            ...p,
            driverStatus: nextDriverStatus,
            arrived: nextDriverStatus === 'Arrived' || nextDriverStatus === 'Done',
            status:
              nextDriverStatus === 'Done'
                ? 'Completed'
                : nextDriverStatus === 'Arrived' || nextDriverStatus === 'En Route'
                  ? 'In Progress'
                  : p.status,
          }
          : p
      )
    );
    showToast(`Job #${jobId} marked ${nextDriverStatus}.`);
  };

  const handleNotifyOnWay = (jobId) => {
    const job = projects.find((p) => p.id === jobId);
    handleSendMessage(jobId, `I'm on the way to ${job?.shortAddress || 'your property'}!`);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        projectId: jobId,
        title: `Driver On The Way • #${jobId}`,
        body: `${currentUser?.name || 'Tyler Vance'} is en route to ${job?.shortAddress || ''}.`,
        read: false,
        createdAt: formatMonthDayYear(new Date()),
      },
      ...prev,
    ]);
    showToast(`Customer notified for Job #${jobId}!`);
  };

  const handleAssignCrew = (jobId, crewId, truck) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === jobId ? { ...p, crewId, truck } : p))
    );
    showToast(`Updated crew & truck for Job #${jobId}.`);
  };

  const handleUpdateJobStatus = (jobId, status) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === jobId ? { ...p, status } : p))
    );
    showToast(`Job #${jobId} status set to ${status}.`);
  };

  const handleUpdateCrewNotes = (jobId, crewNotes) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === jobId ? { ...p, crewNotes } : p))
    );
  };

  const handleSaveEstimate = (estimateId, amount, scope) => {
    setEstimates((prev) =>
      prev.map((e) =>
        e.id === estimateId
          ? { ...e, amount, scope: scope.length > 0 ? scope : e.scope, status: 'Estimate Ready' }
          : e
      )
    );
    setPayments((prev) =>
      prev.map((pay) =>
        pay.projectId === estimateId
          ? { ...pay, amount, depositAmount: Math.round(amount * 0.25) }
          : pay
      )
    );
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        projectId: estimateId,
        title: `Estimate #${estimateId} Updated`,
        body: `Your updated estimate ($${amount.toLocaleString()}) is ready for review.`,
        read: false,
        createdAt: formatMonthDayYear(new Date()),
      },
      ...prev,
    ]);
    showToast(`Estimate #${estimateId} sent to customer.`);
  };

  const handleRescheduleJob = (jobId, newDate) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === jobId ? { ...p, scheduledDate: newDate, eta: newDate, status: 'Scheduled' } : p
      )
    );
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        projectId: jobId,
        title: `Job #${jobId} Rescheduled`,
        body: `Your project has been rescheduled to ${newDate}.`,
        read: false,
        createdAt: formatMonthDayYear(new Date()),
      },
      ...prev,
    ]);
    showToast(`Job #${jobId} rescheduled to ${newDate} & customer notified.`);
  };

  const handleAddJobPhoto = (jobId, photoUrl) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === jobId ? { ...p, photos: [...p.photos, photoUrl] } : p
      )
    );
    showToast(`Photo added to Job #${jobId}.`);
  };

  const handleMarkJobComplete = (jobId) => {
    const job = projects.find((p) => p.id === jobId);
    setProjects((prev) =>
      prev.map((p) => (p.id === jobId ? { ...p, status: 'Completed' } : p))
    );
    if (job) {
      setPayments((prev) =>
        prev.map((pay) => (pay.id === job.paymentId ? { ...pay, status: 'Paid' } : pay))
      );
    }
    setSubScreen(null);
    showToast(`Job #${jobId} marked complete!`);
  };

  const handleSendMessage = (projectId, text) => {
    const newMsg = {
      id: `m-${Date.now()}`,
      projectId,
      senderId: currentUser?.id || 'usr-cust-1',
      senderName: currentUser?.name || 'Carla Henderson',
      senderRole: currentUser?.roleLabel || 'Customer',
      text,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, newMsg]);
  };

  const handleReadNotifications = () => {
    const unread = notifications.find((n) => !n.read);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast(unread ? unread.body : 'All notifications caught up.');
  };

  const activeProject = (id) => projects.find((p) => p.id === id) || projects[0];
  const activeEstimate = (proj) =>
    estimates.find((e) => e.id === proj.estimateId) || estimates[0];
  const activePayment = (proj) =>
    payments.find((pay) => pay.id === proj.paymentId) || payments[0];

  const getBottomTabs = () => {
    if (currentUser?.role === 'customer') {
      return [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'projects', label: 'Projects', icon: FolderKanban },
        { id: 'gallery', label: 'Gallery', icon: Images },
        { id: 'account', label: 'Account', icon: User },
      ];
    }
    if (currentUser?.role === 'crew') {
      return [
        { id: 'dispatch', label: 'Dispatch', icon: MapPin },
        { id: 'crews', label: 'Crews', icon: Users },
        { id: 'quotes', label: 'Quotes', icon: FileText },
        { id: 'account', label: 'Account', icon: User },
      ];
    }
    if (currentUser?.role === 'admin') {
      return [
        { id: 'overview', label: 'Overview', icon: BarChart3 },
        { id: 'users', label: 'Users', icon: Users },
        { id: 'services', label: 'Services', icon: Wrench },
        { id: 'account', label: 'Account', icon: User },
      ];
    }
    return [
      { id: 'tasks', label: 'Tasks', icon: ClipboardList },
      { id: 'map', label: 'Map', icon: MapIcon },
      { id: 'loads', label: 'Loads', icon: Truck },
      { id: 'account', label: 'Account', icon: User },
    ];
  };

  const renderMainContent = () => {
    if (!currentUser) {
      return (
        <RoleAuthScreen
          users={users}
          onSignIn={handleSignIn}
          onCustomerSignUp={handleCustomerSignUp}
          onToast={showToast}
        />
      );
    }

    if (subScreen?.type === 'newRequest') {
      return (
        <NewRequestScreen
          services={services}
          initialServiceId={subScreen.serviceId}
          initialCustomName={subScreen.customName || ''}
          onBack={() => setSubScreen(null)}
          onSubmitRequest={handleSubmitRequest}
        />
      );
    }

    if (subScreen?.type === 'estimate') {
      const proj = activeProject(subScreen.projectId);
      const est = activeEstimate(proj);
      const pay = activePayment(proj);
      return (
        <EstimateDetailsScreen
          project={proj}
          estimate={est}
          payment={pay}
          onBack={() => setSubScreen(null)}
          onApproveEstimate={handleApproveEstimate}
          onPayDeposit={handlePayDeposit}
          onRequestChanges={handleRequestChanges}
          onDeclineEstimate={handleDeclineEstimate}
          onRescheduleWeather={handleRescheduleWeather}
          onSubmitReview={handleSubmitReview}
          onMessageContractor={(projId) => {
            setSelectedMessageProjectId(projId);
            setSubScreen({ type: 'messages' });
          }}
        />
      );
    }

    if (subScreen?.type === 'messages') {
      return (
        <MessagesScreen
          projects={projects}
          selectedProjectId={selectedMessageProjectId}
          onSelectProjectId={setSelectedMessageProjectId}
          messages={messages}
          currentUserId={currentUser.id}
          onSendMessage={handleSendMessage}
          onBack={() => setSubScreen(null)}
        />
      );
    }

    if (subScreen?.type === 'notifications') {
      return (
        <NotificationsScreen
          notifications={notifications}
          onBack={() => setSubScreen(null)}
          onMarkAllRead={handleReadNotifications}
          onSelectNotification={(notif) => {
            setNotifications((prev) =>
              prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
            );
            if (notif.projectId) {
              setSubScreen({ type: 'estimate', projectId: notif.projectId });
            } else {
              setSubScreen(null);
            }
          }}
        />
      );
    }

    if (subScreen?.type === 'jobDetail') {
      const job = activeProject(subScreen.jobId);
      const est = activeEstimate(job);
      return (
        <JobDetailScreen
          role={currentUser.role}
          job={job}
          estimate={est}
          crews={crews}
          onBack={() => setSubScreen(null)}
          onToggleChecklist={handleToggleChecklist}
          onToggleDeliveryChecklist={handleToggleDeliveryChecklist}
          onDriverStatusChange={handleDriverStatusChange}
          onNotifyOnWay={handleNotifyOnWay}
          onAssignCrew={handleAssignCrew}
          onUpdateJobStatus={handleUpdateJobStatus}
          onUpdateCrewNotes={handleUpdateCrewNotes}
          onSaveEstimate={handleSaveEstimate}
          onRescheduleJob={handleRescheduleJob}
          onAddPhoto={handleAddJobPhoto}
          onProceedToComplete={(j) =>
            setSubScreen({ type: 'jobComplete', jobId: j.id })
          }
          onToast={showToast}
        />
      );
    }

    if (subScreen?.type === 'jobComplete') {
      const job = activeProject(subScreen.jobId);
      const pay = activePayment(job);
      return (
        <JobCompleteScreen
          job={job}
          payment={pay}
          onBack={() =>
            setSubScreen({ type: 'jobDetail', jobId: subScreen.jobId })
          }
          onMarkComplete={handleMarkJobComplete}
        />
      );
    }

    if (tab === 'home') {
      return (
        <CustomerHomeScreen
          services={services}
          recentProject={projects[0]}
          notifications={notifications}
          onSelectService={(serviceId, customName = '') =>
            setSubScreen({ type: 'newRequest', serviceId, customName })
          }
          onRequestEstimate={() =>
            setSubScreen({ type: 'newRequest', serviceId: 'driveway' })
          }
          onOpenProject={(proj) =>
            setSubScreen({ type: 'estimate', projectId: proj.id })
          }
          onOpenNotifications={() => setSubScreen({ type: 'notifications' })}
        />
      );
    }

    if (tab === 'projects') {
      return (
        <CustomerProjectsScreen
          projects={projects}
          estimates={estimates}
          onOpenProject={(proj) =>
            setSubScreen({ type: 'estimate', projectId: proj.id })
          }
          onNewRequest={() =>
            setSubScreen({ type: 'newRequest', serviceId: 'driveway' })
          }
        />
      );
    }

    if (tab === 'dispatch') {
      return (
        <DispatcherDashboardScreen
          jobs={projects}
          crews={crews}
          onOpenJob={(job) => setSubScreen({ type: 'jobDetail', jobId: job.id })}
          onToast={showToast}
        />
      );
    }

    if (tab === 'crews') {
      return <CrewsScreen crews={crews} projects={projects} />;
    }

    if (tab === 'tasks') {
      return (
        <MyTasksScreen
          jobs={projects}
          onOpenJob={(job) => setSubScreen({ type: 'jobDetail', jobId: job.id })}
          onDriverStatusChange={handleDriverStatusChange}
          onNotifyOnWay={handleNotifyOnWay}
          onToast={showToast}
        />
      );
    }

    if (tab === 'map') {
      return (
        <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-app)' }}>
          <div className="app-header">
            <span className="header-title">Quad Cities Route Map</span>
            <StatusBadge tone="warning">{projects.length} Stops</StatusBadge>
          </div>
          <div style={{ flex: 1 }}>
            <QuadCitiesMap
              mode="dispatch"
              jobs={projects}
              onSelectJob={(job) =>
                setSubScreen({ type: 'jobDetail', jobId: job.id })
              }
              height="100%"
            />
          </div>
        </div>
      );
    }

    if (tab === 'overview') {
      return <AdminOverviewScreen projects={projects} estimates={estimates} />;
    }

    if (tab === 'users') {
      return (
        <AdminUsersScreen
          users={users}
          onApproveUser={handleApproveUser}
          onChangeUserRole={handleChangeUserRole}
          onCreateStaff={handleCreateStaff}
        />
      );
    }

    if (tab === 'services') {
      return (
        <AdminServicesScreen
          services={services}
          onUpdatePrice={handleUpdateServicePrice}
        />
      );
    }

    if (tab === 'gallery') {
      return (
        <CustomerGalleryScreen
          onRequestSimilar={(serviceId) =>
            setSubScreen({ type: 'newRequest', serviceId })
          }
        />
      );
    }

    if (tab === 'quotes') {
      return (
        <CrewQuotesScreen
          projects={projects}
          estimates={estimates}
          onOpenJob={(job) => setSubScreen({ type: 'jobDetail', jobId: job.id })}
        />
      );
    }

    if (tab === 'loads') {
      return (
        <DriverLoadsScreen
          projects={projects}
          onOpenJob={(job) => setSubScreen({ type: 'jobDetail', jobId: job.id })}
        />
      );
    }

    if (tab === 'account') {
      return (
        <AccountScreen
          user={currentUser}
          payments={payments}
          messageCount={messages.length}
          onOpenMessages={() => setSubScreen({ type: 'messages' })}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onSignOut={() => {
            setCurrentUser(null);
            setSubScreen(null);
          }}
        />
      );
    }

    return null;
  };

  const showBottomNav = Boolean(currentUser) && !subScreen;

  return (
    <div className="mobile-shell" data-theme={darkMode ? 'dark' : 'light'}>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {toast && (
        <div
          className="toast-banner"
          role="status"
          onClick={() => setToast(null)}
          style={{ bottom: showBottomNav ? 84 : 24 }}
        >
          <CheckCircle2 size={16} color="#E87722" style={{ flexShrink: 0 }} />
          <span>{toast}</span>
        </div>
      )}

      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {renderMainContent()}
      </div>

      {showBottomNav && (
        <BottomNav items={getBottomTabs()} activeId={tab} onChange={setTab} />
      )}
    </div>
  );
}

export default App;
