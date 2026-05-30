'use client';

import { motion } from 'framer-motion';
import { LayoutDashboard, CheckSquare, Mail, BarChart3, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export type Section = 'dashboard' | 'tasks' | 'accounts' | 'reports' | 'settings';

interface SidebarProps {
  activeSection: Section;
  onSectionChange: (section: Section) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const navItems: { id: Section; icon: typeof LayoutDashboard; label: string }[] = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
  { id: 'accounts', icon: Mail, label: 'Email Accounts' },
  { id: 'reports', icon: BarChart3, label: 'Reports' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

function NavItem({ item, isActive, collapsed, onClick }: {
  item: typeof navItems[0];
  isActive: boolean;
  collapsed: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;

  const button = (
    <motion.button
      onClick={onClick}
      className={`
        relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
        transition-colors duration-200 group
        ${isActive
          ? 'text-white'
          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
        }
      `}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
    >
      {/* Active indicator */}
      {isActive && (
        <motion.div
          layoutId="activeIndicator"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-emerald-400"
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}
      {/* Active background */}
      {isActive && (
        <motion.div
          layoutId="activeBg"
          className="absolute inset-0 rounded-lg bg-emerald-500/20 border border-emerald-500/30"
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}
      <div className="flex-shrink-0 relative z-10">
        <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-400' : ''}`} />
      </div>
      {!collapsed && (
        <span className="whitespace-nowrap relative z-10">
          {item.label}
        </span>
      )}
    </motion.button>
  );

  if (collapsed) {
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          {button}
        </TooltipTrigger>
        <TooltipContent side="right" className="font-medium">
          {item.label}
        </TooltipContent>
      </Tooltip>
    );
  }

  return button;
}

export default function Sidebar({ activeSection, onSectionChange, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <TooltipProvider>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="fixed left-0 top-0 bottom-0 z-40 glass-sidebar border-r border-white/5 flex flex-col"
      >
        {/* Logo */}
        <div className="flex items-center h-16 px-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0">
              <Mail className="w-4 h-4 text-white" />
            </div>
            {!collapsed && (
              <span className="text-white font-bold text-lg bg-gradient-to-r from-emerald-300 to-teal-400 bg-clip-text text-transparent whitespace-nowrap">
                TM Email
              </span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1" role="navigation" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavItem
              key={item.id}
              item={item}
              isActive={activeSection === item.id}
              collapsed={collapsed}
              onClick={() => onSectionChange(item.id)}
            />
          ))}
        </nav>

        {/* Collapse button */}
        <div className="p-3 border-t border-white/10">
          <motion.button
            onClick={onToggleCollapse}
            className="w-full flex items-center justify-center py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </motion.button>
        </div>
      </motion.aside>
    </TooltipProvider>
  );
}
