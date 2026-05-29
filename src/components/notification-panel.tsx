'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { X, Bell, CheckCircle2, AlertTriangle, Clock, ArrowRight, MessageSquare, RefreshCw } from 'lucide-react';
import { notifications as initialNotifications, getUserById, formatRelativeTime, type Notification, type NotificationType } from '@/lib/mock-data';
import { useState } from 'react';

const typeConfig: Record<NotificationType, { icon: typeof Bell; color: string; bgColor: string }> = {
  task_assigned: { icon: ArrowRight, color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
  task_overdue: { icon: AlertTriangle, color: 'text-rose-600', bgColor: 'bg-rose-50' },
  task_due_soon: { icon: Clock, color: 'text-amber-600', bgColor: 'bg-amber-50' },
  status_changed: { icon: RefreshCw, color: 'text-teal-600', bgColor: 'bg-teal-50' },
  account_sync: { icon: Bell, color: 'text-slate-600', bgColor: 'bg-slate-50' },
  comment_added: { icon: MessageSquare, color: 'text-violet-600', bgColor: 'bg-violet-50' },
};

interface NotificationPanelProps {
  open: boolean;
  onClose: () => void;
}

export default function NotificationPanel({ open, onClose }: NotificationPanelProps) {
  const [notifList, setNotifList] = useState(initialNotifications);

  const unreadCount = notifList.filter(n => !n.read).length;

  function markAllRead() {
    setNotifList(prev => prev.map(n => ({ ...n, read: true })));
  }

  function markAsRead(id: string) {
    setNotifList(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 bottom-0 w-[380px] bg-background border-l border-border shadow-xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-500" />
                <h3 className="font-semibold">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="text-xs bg-rose-500 text-white px-1.5 py-0.5 rounded-full font-medium">
                    {unreadCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button variant="ghost" size="sm" className="text-xs text-emerald-600" onClick={markAllRead}>
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    Mark all read
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Notification list */}
            <div className="flex-1 overflow-y-auto">
              {notifList.map((notification, index) => {
                const config = typeConfig[notification.type];
                const Icon = config.icon;
                const user = notification.userId ? getUserById(notification.userId) : null;

                return (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => markAsRead(notification.id)}
                    className={`p-4 border-b border-border cursor-pointer hover:bg-muted/50 transition-colors ${
                      !notification.read ? 'bg-emerald-50/30' : ''
                    }`}
                  >
                    <div className="flex gap-3">
                      <div className={`w-8 h-8 rounded-full ${config.bgColor} flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`w-4 h-4 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium">{notification.title}</p>
                          {!notification.read && (
                            <motion.span
                              className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0 mt-1.5"
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notification.message}</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">{formatRelativeTime(notification.createdAt)}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
