import React from 'react';
import { 
  Home, 
  ShoppingBag, 
  CalendarDays, 
  Heart, 
  Car, 
  Wrench, 
  MessageCircle, 
  Sparkles, 
  User, 
  BarChart3,
  LogOut,
  Info
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  unreadChats: number;
}

export default function Sidebar({ activeTab, setActiveTab, unreadChats }: SidebarProps) {
  const menuItems = [
    { id: 'landing', label: 'Welcome Hub', icon: Home },
    { id: 'marketplace', label: 'Local Market', icon: ShoppingBag },
    { id: 'ai_assistant', label: 'AI Assistant', icon: Sparkles, isSpecial: true },
    { id: 'rentals', label: 'Rentals & Borrow', icon: CalendarDays },
    { id: 'donations', label: 'Donations & NGO', icon: Heart },
    { id: 'rides', label: 'Ride Sharing', icon: Car },
    { id: 'services', label: 'Local Services', icon: Wrench },
    { id: 'chat', label: 'Neighbour Chat', icon: MessageCircle, badge: unreadChats },
    { id: 'profile', label: 'Profile & Wallet', icon: User },
    { id: 'analytics', label: 'Analytics Board', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col justify-between h-[calc(100vh-64px)] shrink-0 shadow-lg border-r border-slate-800">
      {/* Navigation Menu */}
      <div className="py-6 px-4 space-y-1">
        <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Neighborhood Modules
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-primary text-white shadow-md shadow-blue-500/20'
                  : item.isSpecial
                    ? 'text-amber-400 hover:bg-slate-800 hover:text-amber-300'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-5 w-5 ${item.isSpecial && !isActive ? 'animate-pulse text-amber-400' : ''}`} />
                <span>{item.label}</span>
              </div>
              
              {item.badge !== undefined && item.badge > 0 ? (
                <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              ) : null}

              {item.isSpecial && !isActive && (
                <span className="bg-amber-400/20 text-amber-300 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border border-amber-400/30">
                  AI
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/40">
        <div className="flex items-start gap-2.5 text-xs text-slate-400">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <p>
            You are viewing <strong>NeighbourKart</strong> within a 2.5 km radius. Verify your address in settings to broaden.
          </p>
        </div>
        
        <div className="text-center text-[10px] text-slate-500 pt-1">
          NeighbourKart v1.0 • Made with Trust
        </div>
      </div>
    </aside>
  );
}
