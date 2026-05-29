'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar, { type Section } from '@/components/sidebar';
import Topbar from '@/components/topbar';
import Dashboard from '@/components/dashboard';
import TasksView from '@/components/tasks-view';
import EmailAccounts from '@/components/email-accounts';
import Reports from '@/components/reports';
import Settings from '@/components/settings';
import NotificationPanel from '@/components/notification-panel';
import { notifications as initialNotifications } from '@/lib/mock-data';

export default function Home() {
  const [activeSection, setActiveSection] = useState<Section>('dashboard');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifList, setNotifList] = useState(initialNotifications);

  const unreadCount = useMemo(() => notifList.filter(n => !n.read).length, [notifList]);

  const handleMarkAllRead = useCallback(() => {
    setNotifList(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const handleMarkAsRead = useCallback((id: string) => {
    setNotifList(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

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
        return <TasksView searchQuery={searchQuery} />;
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
          sidebarCollapsed={sidebarCollapsed}
        />

        <main className="flex-1 p-6 mt-16">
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
        </main>
      </motion.div>

      <NotificationPanel
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifList}
        onMarkAllRead={handleMarkAllRead}
        onMarkAsRead={handleMarkAsRead}
      />
    </div>
  );
}
