import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { InstallAppBanner } from './InstallAppBanner';
import {
  Car,
  Users,
  Shield,
  PlusCircle,
  Calculator,
  Bell,
  HelpCircle,
  Ticket,
  LogOut,
  CheckCircle2,
  User as UserIcon
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  openCreateModal: () => void;
  openProfileModal: () => void;
  isAdminSite?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  openCreateModal,
  openProfileModal,
  isAdminSite = false
}) => {
  const {
    currentUser,
    notifications,
    unreadNotificationCount,
    markAllNotificationsAsRead,
    markNotificationAsRead,
    isLiveConnected,
    logout
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);

  if (!currentUser) return null;

  const isDriver = currentUser.role === 'driver';
  const isAdmin = currentUser.role === 'admin' || isAdminSite;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      {/* Top Status Bar */}
      <div
        className={`text-white text-xs px-4 py-1.5 font-medium flex items-center justify-between ${
          isAdmin
            ? 'bg-emerald-900'
            : 'bg-emerald-900'
        }`}
      >
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-white/20 text-white font-bold px-2 py-0.5 rounded text-[10px] tracking-wide uppercase">
              {isAdmin ? 'Admin Website' : isDriver ? 'Driver App' : 'Rider'}
            </span>
            <span className="hidden sm:inline text-white/90">
              {isAdmin
                ? 'Campus administration'
                : 'Campus rides'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            {!isAdmin && <InstallAppBanner compact />}
            <span className="flex items-center gap-1.5 text-emerald-100">
              <span
                className={`w-2 h-2 rounded-full ${
                  isLiveConnected ? 'bg-emerald-300 animate-pulse' : 'bg-amber-300'
                }`}
              />
              {isLiveConnected ? 'Live Sync' : 'Connecting...'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <div
            onClick={() => setCurrentTab(isAdmin ? 'admin' : isDriver ? 'driver-hub' : 'pools')}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md ${
                isAdmin
                  ? 'bg-emerald-900'
                  : 'bg-emerald-900'
              }`}
            >
              {isAdmin ? <Shield className="w-5 h-5" /> : <Car className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                Uni<span className={isAdmin ? 'text-purple-700' : 'text-emerald-600'}>Ride</span>
              </span>
              <span className="block text-[10px] text-slate-500 font-medium -mt-0.5">
                {isAdmin ? 'Admin Control Center' : isDriver ? 'Driver Portal' : 'Campus Pooling'}
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/70">
            {!isAdmin && !isDriver && (
              <>
                <button
                  onClick={() => setCurrentTab('pools')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    currentTab === 'pools'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Ride Pools
                </button>
                <button
                  onClick={() => setCurrentTab('drivers')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    currentTab === 'drivers'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Car className="w-3.5 h-3.5" />
                  Driver Directory
                </button>
                <button
                  onClick={() => setCurrentTab('calculator')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    currentTab === 'calculator'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5 text-amber-500" />
                  Fare Split
                </button>
                <button
                  onClick={() => setCurrentTab('lostfound')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    currentTab === 'lostfound'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5 text-blue-500" />
                  Lost &amp; Found
                </button>
                <button
                  onClick={() => setCurrentTab('tickets')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    currentTab === 'tickets'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Ticket className="w-3.5 h-3.5 text-indigo-500" />
                  Sell Tickets
                </button>
              </>
            )}

            {isDriver && !isAdmin && (
              <>
                <button
                  onClick={() => setCurrentTab('driver-hub')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    currentTab === 'driver-hub'
                      ? 'bg-white text-teal-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Car className="w-3.5 h-3.5" />
                  Driver Dashboard
                </button>
                <button
                  onClick={() => setCurrentTab('lostfound')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    currentTab === 'lostfound'
                      ? 'bg-white text-teal-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5 text-blue-500" />
                  Lost &amp; Found
                </button>
                <button
                  onClick={() => setCurrentTab('tickets')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    currentTab === 'tickets'
                      ? 'bg-white text-teal-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Ticket className="w-3.5 h-3.5 text-indigo-500" />
                  Sell Tickets
                </button>
              </>
            )}

            {isAdmin && (
              <button
                onClick={() => setCurrentTab('admin')}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-white text-purple-700 shadow-sm flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5" />
                Admin Control Panel
              </button>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {!isAdmin && !isDriver && (
              <button
                onClick={openCreateModal}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Host a Pool</span>
                <span className="sm:hidden">Host</span>
              </button>
            )}

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 relative transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">
                  <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Notifications</span>
                    <button
                      onClick={() => markAllNotificationsAsRead()}
                      className="text-[11px] font-semibold text-emerald-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">No notifications yet.</div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationAsRead(n.id)}
                          className={`p-3 text-xs cursor-pointer hover:bg-slate-50 ${
                            !n.read ? 'bg-emerald-50/50' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold text-slate-800">
                            <span>{n.title}</span>
                            <span className="text-[10px] text-slate-400 font-normal">{n.timestamp}</span>
                          </div>
                          <p className="text-slate-600 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Button */}
            {!isAdmin && (
              <button
                onClick={openProfileModal}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors"
                title="My Profile"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-6 h-6 rounded-full object-cover"
                />
                <span className="hidden md:inline text-xs font-bold text-slate-800 max-w-[100px] truncate">
                  {currentUser.name}
                </span>
                {currentUser.isVerifiedStudent && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 hidden sm:inline" />
                )}
              </button>
            )}

            {isAdmin && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-xs font-bold text-purple-900">
                <UserIcon className="w-3.5 h-3.5 text-purple-600" />
                {currentUser.name}
              </div>
            )}

            {/* Sign Out */}
            <button
              onClick={() => logout()}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Nav for Web App */}
      {!isAdmin && (
        <div className="lg:hidden flex items-center justify-around border-t border-slate-100 bg-white pt-1.5 px-2 safe-pb text-[11px] font-semibold text-slate-600">
          {!isDriver ? (
            <>
              <button
                onClick={() => setCurrentTab('pools')}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg ${
                  currentTab === 'pools' ? 'text-emerald-700 font-bold' : ''
                }`}
              >
                <Users className="w-4 h-4" /> Pools
              </button>
              <button
                onClick={() => setCurrentTab('drivers')}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg ${
                  currentTab === 'drivers' ? 'text-emerald-700 font-bold' : ''
                }`}
              >
                <Car className="w-4 h-4" /> Drivers
              </button>
              <button
                onClick={() => setCurrentTab('calculator')}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg ${
                  currentTab === 'calculator' ? 'text-emerald-700 font-bold' : ''
                }`}
              >
                <Calculator className="w-4 h-4" /> Fare
              </button>
              <button
                onClick={() => setCurrentTab('lostfound')}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg ${
                  currentTab === 'lostfound' ? 'text-emerald-700 font-bold' : ''
                }`}
              >
                <HelpCircle className="w-4 h-4" /> Lost
              </button>
              <button
                onClick={() => setCurrentTab('tickets')}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg ${
                  currentTab === 'tickets' ? 'text-emerald-700 font-bold' : ''
                }`}
              >
                <Ticket className="w-4 h-4" /> Tickets
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setCurrentTab('driver-hub')}
                className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg ${
                  currentTab === 'driver-hub' ? 'text-teal-700 font-bold' : ''
                }`}
              >
                <Car className="w-4 h-4" /> Driver Hub
              </button>
              <button
                onClick={() => setCurrentTab('lostfound')}
                className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg ${
                  currentTab === 'lostfound' ? 'text-teal-700 font-bold' : ''
                }`}
              >
                <HelpCircle className="w-4 h-4" /> Lost &amp; Found
              </button>
              <button
                onClick={() => setCurrentTab('tickets')}
                className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg ${
                  currentTab === 'tickets' ? 'text-teal-700 font-bold' : ''
                }`}
              >
                <Ticket className="w-4 h-4" /> Tickets
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
};
