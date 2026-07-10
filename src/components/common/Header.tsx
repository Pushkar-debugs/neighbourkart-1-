import React from 'react';
import { ShieldCheck, Coins, Bell, Search, MapPin, UserCheck } from 'lucide-react';
import { User, Notification } from '../../types';

interface HeaderProps {
  user: User;
  notifications: Notification[];
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  activeTab: string;
  setActiveTab: (val: string) => void;
}

export default function Header({
  user,
  notifications,
  onOpenNotifications,
  onOpenProfile,
  searchTerm,
  setSearchTerm,
  activeTab,
  setActiveTab,
}: HeaderProps) {
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-40 w-full glass-panel px-6 py-3 flex items-center justify-between border-b border-slate-200">
      {/* Brand & Search */}
      <div className="flex items-center gap-8 flex-1 max-w-xl">
        <div 
          onClick={() => setActiveTab('landing')} 
          className="flex items-center gap-2 cursor-pointer select-none"
        >
          <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md shadow-blue-200">
            NK
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-white">
            Neighbour<span className="text-primary">Kart</span>
          </span>
        </div>

        {activeTab === 'marketplace' && (
          <div className="relative w-full max-w-sm hidden md:block">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search items, drills, consoles nearby..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/60 border border-slate-800 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary focus:bg-slate-950 transition-all text-slate-200 placeholder-slate-500"
            />
          </div>
        )}
      </div>

      {/* Stats & Profile */}
      <div className="flex items-center gap-4">
        {/* Hyperlocal Location */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/80 rounded-full text-slate-300 text-xs font-medium">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          <span>{user.society}</span>
        </div>

        {/* Reward Points */}
        <div 
          onClick={() => setActiveTab('profile')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-xs font-semibold cursor-pointer hover:bg-amber-500/20 transition-colors"
          title="My Wallet Reward Points"
        >
          <Coins className="h-4 w-4 text-amber-500 fill-amber-500" />
          <span>{user.rewardPoints} Points</span>
        </div>

        {/* Trust Score */}
        <div 
          onClick={() => setActiveTab('profile')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-semibold cursor-pointer hover:bg-emerald-500/20 transition-colors"
          title="Your Neighbor Trust Score"
        >
          <ShieldCheck className="h-4 w-4 text-emerald-500 fill-emerald-500" />
          <span>{user.trustScore}% Trust</span>
        </div>

        {/* Notification Bell */}
        <button 
          onClick={onOpenNotifications}
          className="relative p-2 hover:bg-slate-800 rounded-full text-slate-300 transition-colors cursor-pointer"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 h-4 w-4 bg-red-500 text-[10px] text-white font-bold rounded-full flex items-center justify-center animate-bounce">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Divider */}
        <div className="h-8 w-[1px] bg-slate-800 hidden sm:block"></div>

        {/* Active User profile image */}
        <div 
          onClick={onOpenProfile}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="relative">
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="h-8 w-8 rounded-full object-cover ring-2 ring-primary/20 group-hover:ring-primary transition-all"
            />
            {user.isVerified && (
              <span className="absolute -bottom-0.5 -right-0.5 bg-slate-900 rounded-full p-0.5">
                <UserCheck className="h-2.5 w-2.5 text-emerald-500 fill-emerald-500" />
              </span>
            )}
          </div>
          <span className="hidden sm:inline-block text-sm font-semibold text-slate-300 group-hover:text-primary transition-colors">
            {user.name}
          </span>
        </div>
      </div>
    </header>
  );
}
