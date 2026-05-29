'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { RefreshCw, Settings, Unplug, Plus, Mail, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { emailAccounts, type EmailAccount, type EmailAccountStatus, formatRelativeTime } from '@/lib/mock-data';

const providerConfig: Record<string, { icon: typeof Mail; label: string; color: string }> = {
  gmail: { icon: Mail, label: 'Gmail', color: '#EA4335' },
  outlook: { icon: Mail, label: 'Outlook', color: '#0078D4' },
  imap: { icon: Mail, label: 'IMAP', color: '#6B7280' },
};

const statusConfig: Record<EmailAccountStatus, { label: string; color: string; icon: typeof CheckCircle2 }> = {
  connected: { label: 'Connected', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  disconnected: { label: 'Disconnected', color: 'bg-slate-100 text-slate-600', icon: Unplug },
  error: { label: 'Error', color: 'bg-rose-100 text-rose-700', icon: AlertCircle },
  syncing: { label: 'Syncing', color: 'bg-teal-100 text-teal-700', icon: Loader2 },
};

function AccountCard({ account, index }: { account: EmailAccount; index: number }) {
  const provider = providerConfig[account.provider];
  const status = statusConfig[account.status];
  const StatusIcon = status.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -4, boxShadow: '0 12px 24px -8px rgba(0,0,0,0.12)' }}
    >
      <Card className="overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: provider.color + '15' }}
              >
                <provider.icon className="w-5 h-5" style={{ color: provider.color }} />
              </div>
              <div>
                <p className="text-sm font-semibold">{account.label}</p>
                <p className="text-xs text-muted-foreground">{account.email}</p>
              </div>
            </div>
            <Badge variant="secondary" className={`${status.color} text-xs flex items-center gap-1`}>
              <StatusIcon className={`w-3 h-3 ${account.status === 'syncing' ? 'animate-spin' : ''}`} />
              {status.label}
              {account.status === 'syncing' && (
                <motion.span
                  className="w-1.5 h-1.5 rounded-full bg-teal-500"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
            <div className="bg-muted/50 rounded-lg p-2">
              <p className="text-muted-foreground mb-0.5">Last Sync</p>
              <p className="font-medium">{formatRelativeTime(account.lastSync)}</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-2">
              <p className="text-muted-foreground mb-0.5">Polling</p>
              <p className="font-medium">Every {account.pollingInterval}m</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-2 col-span-2">
              <p className="text-muted-foreground mb-0.5">Tasks Extracted</p>
              <p className="font-medium">{account.totalTasks} tasks</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="flex-1 text-xs h-8">
              <RefreshCw className="w-3 h-3 mr-1" />
              Sync
            </Button>
            <Button variant="outline" size="sm" className="flex-1 text-xs h-8">
              <Settings className="w-3 h-3 mr-1" />
              Settings
            </Button>
            <Button variant="outline" size="sm" className="text-xs h-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50">
              <Unplug className="w-3 h-3" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function EmailAccounts() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Email Accounts</h2>
          <p className="text-sm text-muted-foreground">Manage your connected email accounts and polling settings</p>
        </div>
        <Button className="bg-emerald-500 hover:bg-emerald-600">
          <Plus className="w-4 h-4 mr-1" />
          Add Account
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {emailAccounts.map((account, index) => (
          <AccountCard key={account.id} account={account} index={index} />
        ))}

        {/* Add Account Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: emailAccounts.length * 0.1 }}
          whileHover={{ y: -4, borderColor: 'rgba(16, 185, 129, 0.5)' }}
        >
          <Card className="border-2 border-dashed border-muted-foreground/20 hover:border-emerald-400/50 transition-colors cursor-pointer h-full">
            <CardContent className="p-5 flex flex-col items-center justify-center min-h-[280px]">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 90 }}
                transition={{ duration: 0.2 }}
                className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mb-3"
              >
                <Plus className="w-6 h-6 text-emerald-500" />
              </motion.div>
              <p className="text-sm font-medium">Add Email Account</p>
              <p className="text-xs text-muted-foreground mt-1">Connect Gmail, Outlook, or IMAP</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
