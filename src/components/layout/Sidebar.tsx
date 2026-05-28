/**
 * @file Sidebar.tsx
 * @description Sidebar navigation component for switching between views in UraiNote.
 * @module components/layout/Sidebar
 */

import React from 'react';
import { Brain, LayoutDashboard, History, Settings, LogOut } from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  todayProgressPercentage: number;
  isOpen: boolean;   // Kabel deteksi buka dari App.tsx
  onClose: () => void; // Kabel penutup otomatis
}

export default function Sidebar({ currentTab, onTabChange, todayProgressPercentage, isOpen, onClose }: SidebarProps) {
  const menuItems = [
    { id: 'brain-dump', label: 'Brain Dump', icon: Brain, badge: null },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: todayProgressPercentage > 0 ? `${todayProgressPercentage}%` : null },
    { id: 'history', label: 'Riwayat', icon: History, badge: null },
    { id: 'settings', label: 'Pengaturan', icon: Settings, badge: null }
  ];

  return (
    <aside
      id="app-sidebar"
      className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-[#161B22] border-r border-[#2A3A4A] flex flex-col justify-between h-screen transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static
      `}
    >
      {/* Brand Header & Menu */}
      <div className="p-4">
        <div
          id="sidebar-logo"
          className="flex items-center gap-3 px-2 py-2 border-b border-[#2A3A4A]/50 mb-6 cursor-pointer"
          onClick={() => { onTabChange('dashboard'); onClose(); }}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00B4D8] to-[#58A6FF] flex items-center justify-center shadow-[0_0_15px_rgba(0,180,216,0.3)]">
            <span className="text-xl font-bold text-[#0D1117] font-sans">🧠</span>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white font-sans flex items-center gap-1">
              Urai<span className="text-[#00B4D8]">Note</span>
            </h1>
            <p className="text-[10px] text-[#8B949E] uppercase tracking-wider font-mono">AI Personal Planner</p>
          </div>
        </div>

        {/* Navigation Menu Links */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => {
                  onTabChange(item.id);
                  onClose(); // Otomatis sembunyi setelah klik di HP
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group text-sm font-medium cursor-pointer ${isActive
                  ? 'bg-[#1C2430] border border-[#00B4D8]/30 text-white shadow-[0_0_15px_rgba(0,180,216,0.06)]'
                  : 'text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#21262D] border border-transparent'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <IconComponent
                    className={`w-5 h-5 transition-transform duration-200 group-hover:translate-x-0.5 ${isActive ? 'text-[#00B4D8]' : 'text-[#8B949E] group-hover:text-[#E6EDF3]'
                      }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isActive ? 'bg-[#00B4D8]/20 text-[#00B4D8]' : 'bg-[#21262D] text-[#8B949E]'
                    }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User profile details & configuration display */}
      <div className="p-4 border-t border-[#2A3A4A]/50 bg-[#12161C]/50">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-10 h-10 rounded-full bg-[#1C2430] border border-[#30363D] flex items-center justify-center font-bold text-lg text-white shrink-0">
            U
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-white truncate">UraiNote Sandbox Alpha</h4>
            <p className="text-xs text-[#8B949E] truncate">guest@urainote.local</p>
          </div>
        </div>

        <button
          id="btn-logout"
          onClick={() => { onTabChange('login'); onClose(); }}
          className="mt-2 w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          <span>Keluar Sesi</span>
        </button>
      </div>
    </aside>
  );
}