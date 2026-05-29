'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar, { type Section } from '@/components/sidebar';
import Topbar from '@/components/topbar';
import Dashboard from '@/components/dashboard';
import TasksView from '@/components/tasks-view';
import EmailAccounts from '@/components/email-accounts';
import Reports from '@/components/reports';
import Settings from '@/components/settings';
import NotificationPanel from '@/components/notification-panel';
import { notifications } from '@/lib/mock-data';

export default function Home() {
  const [activeSection, setActiveSection] = useState<Section>('dashboard');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = notifications.filter(n => !n.read).length;

  const pageVariants = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -12 },
  };

  function renderContent() {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard />;
      case 'tasks':
        return <TasksView />;
      case 'accounts':
        return <EmailAccounts />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  }

  const sectionTitles: Record<Section, string> = {
    dashboard: 'Dashboard',
    tasks: 'Tasks',
    accounts: 'Email Accounts',
    reports: 'Reports',
    settings: 'Settings',
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <motion.div
        animate={{ marginLeft: sidebarCollapsed ? 72 : 256 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="flex flex-col min-h-screen"
      >
        <Topbar
          onNotificationsOpen={() => setNotificationsOpen(true)}
          unreadCount={unreadCount}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="flex-1 p-6 mt-16">
          <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            className="mb-6"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </main>
      </motion.div>

      <NotificationPanel
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </div>
  );
}
