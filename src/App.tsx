import React, { useState, useEffect } from 'react';
import { useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LoginView } from './views/LoginView';
import { AdminLoginView } from './views/AdminLoginView';
import { BrowsePoolsView } from './views/BrowsePoolsView';
import { DriverDirectoryView } from './views/DriverDirectoryView';
import { DriverDashboardView } from './views/DriverDashboardView';
import { SmartFareCalculatorView } from './views/SmartFareCalculatorView';
import { LostAndFoundView } from './views/LostAndFoundView';
import { SellTicketsView } from './views/SellTicketsView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { CreateRideModal } from './components/CreateRideModal';
import { RideDetailsModal } from './components/RideDetailsModal';
import { JoinRideModal } from './components/JoinRideModal';
import { DriverReviewModal } from './components/DriverReviewModal';
import { RegisterDriverModal } from './components/RegisterDriverModal';
import { UserProfileModal } from './components/UserProfileModal';
import { RidePool, Driver } from './types';

export const App: React.FC = () => {
  const { ridePools, currentUser, isLoadingBackend } = useApp();

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    return window.location.pathname.startsWith('/admin');
  });

  const [currentTab, setCurrentTab] = useState<string>('pools');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isRegisterDriverOpen, setIsRegisterDriverOpen] = useState(false);

  const [selectedPoolForDetails, setSelectedPoolForDetails] = useState<RidePool | null>(null);
  const [selectedPoolForJoin, setSelectedPoolForJoin] = useState<RidePool | null>(null);
  const [selectedDriverForReview, setSelectedDriverForReview] = useState<Driver | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(window.location.pathname.startsWith('/admin'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role === 'admin') {
      setCurrentTab('admin');
      if (!window.location.pathname.startsWith('/admin')) {
        window.history.pushState({}, '', '/admin');
        setIsAdminRoute(true);
      }
    } else if (currentUser.role === 'driver') {
      setCurrentTab('driver-hub');
    } else {
      setCurrentTab('pools');
    }
  }, [currentUser?.id, currentUser?.role]);

  const navigateTo = (path: '/' | '/admin') => {
    window.history.pushState({}, '', path);
    setIsAdminRoute(path.startsWith('/admin'));
  };

  if (isLoadingBackend) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-300 font-medium">Loading UniRide...</p>
        </div>
      </div>
    );
  }

  // Unauthenticated gates
  if (!currentUser) {
    if (isAdminRoute) {
      return <AdminLoginView onBackToApp={() => navigateTo('/')} />;
    }
    return <LoginView onGoToAdmin={() => navigateTo('/admin')} />;
  }

  // If a non-admin visits /admin while logged in, show AdminLoginView or redirect
  if (isAdminRoute && currentUser.role !== 'admin') {
    return <AdminLoginView onBackToApp={() => navigateTo('/')} />;
  }

  const activeDetailPool = selectedPoolForDetails
    ? ridePools.find(p => p.id === selectedPoolForDetails.id) || selectedPoolForDetails
    : null;

  const isAdmin = currentUser.role === 'admin';
  const isDriver = currentUser.role === 'driver';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        openCreateModal={() => setIsCreateModalOpen(true)}
        openProfileModal={() => setIsProfileModalOpen(true)}
        isAdminSite={isAdmin}
      />

      <main className="flex-1 container mx-auto px-4 py-6 max-w-7xl">
        {isAdmin && <AdminDashboardView />}

        {!isAdmin && isDriver && (
          <>
            {currentTab === 'lostfound' ? <LostAndFoundView /> : currentTab === 'tickets' ? <SellTicketsView /> : <DriverDashboardView />}
          </>
        )}

        {!isAdmin && !isDriver && (
          <>
            {currentTab === 'pools' && (
              <BrowsePoolsView
                onOpenCreate={() => setIsCreateModalOpen(true)}
                onOpenDetails={pool => setSelectedPoolForDetails(pool)}
                onOpenJoin={pool => setSelectedPoolForJoin(pool)}
              />
            )}
            {currentTab === 'drivers' && (
              <DriverDirectoryView
                onRateDriver={driver => setSelectedDriverForReview(driver)}
                onRegisterDriver={() => setIsRegisterDriverOpen(true)}
              />
            )}
            {currentTab === 'calculator' && <SmartFareCalculatorView />}
            {currentTab === 'lostfound' && <LostAndFoundView />}
            {currentTab === 'tickets' && <SellTicketsView />}
          </>
        )}
      </main>

      {/* Modals for Web App */}
      {!isAdmin && !isDriver && (
        <>
          <CreateRideModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            onSuccess={newPoolId => {
              const created = ridePools.find(p => p.id === newPoolId);
              if (created) setSelectedPoolForDetails(created);
            }}
          />

          <RideDetailsModal
            pool={activeDetailPool}
            isOpen={!!selectedPoolForDetails}
            onClose={() => setSelectedPoolForDetails(null)}
            onRequestJoin={pool => setSelectedPoolForJoin(pool)}
          />

          <JoinRideModal
            pool={selectedPoolForJoin}
            isOpen={!!selectedPoolForJoin}
            onClose={() => setSelectedPoolForJoin(null)}
            onSuccess={() => {
              if (selectedPoolForJoin) {
                const updated = ridePools.find(p => p.id === selectedPoolForJoin.id);
                if (updated) setSelectedPoolForDetails(updated);
              }
            }}
          />

          <DriverReviewModal key={selectedDriverForReview?.id ?? "closed"}
            driver={selectedDriverForReview}
            isOpen={!!selectedDriverForReview}
            onClose={() => setSelectedDriverForReview(null)}
          />

          <RegisterDriverModal
            isOpen={isRegisterDriverOpen}
            onClose={() => setIsRegisterDriverOpen(false)}
          />
        </>
      )}

      {!isAdmin && (
        <UserProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
