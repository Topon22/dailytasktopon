'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Globe, Bell, ListChecks, Puzzle, Users, Plus, X, Key, Copy, Eye, EyeOff, UserPlus, Shield } from 'lucide-react';
import { users } from '@/lib/mock-data';

type SettingsTab = 'general' | 'notifications' | 'task-rules' | 'integrations' | 'team';

function GeneralSettings() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">General Settings</CardTitle>
          <CardDescription>Configure your application preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="app-name">Application Name</Label>
            <Input id="app-name" defaultValue="TM Email Monitor" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Select defaultValue="utc-8">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="utc-8">Pacific Time (UTC-8)</SelectItem>
                <SelectItem value="utc-5">Eastern Time (UTC-5)</SelectItem>
                <SelectItem value="utc+0">UTC</SelectItem>
                <SelectItem value="utc+1">Central European (UTC+1)</SelectItem>
                <SelectItem value="utc+8">China Standard (UTC+8)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="language">Default Language</Label>
            <Select defaultValue="en">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="fr">French</SelectItem>
                <SelectItem value="de">German</SelectItem>
                <SelectItem value="zh">Chinese</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>Dark Mode</Label>
              <p className="text-xs text-muted-foreground">Toggle dark mode theme</p>
            </div>
            <Switch />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>Compact View</Label>
              <p className="text-xs text-muted-foreground">Show more content with smaller spacing</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>
      <Button className="bg-emerald-500 hover:bg-emerald-600">Save Changes</Button>
    </motion.div>
  );
}

function NotificationSettings() {
  const [channels, setChannels] = useState({
    email: true,
    inApp: true,
    push: false,
    slack: true,
  });

  const [quietHours, setQuietHours] = useState(true);
  const [quietStart, setQuietStart] = useState('22:00');
  const [quietEnd, setQuietEnd] = useState('08:00');

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notification Channels</CardTitle>
          <CardDescription>Choose how you want to receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: 'email' as const, label: 'Email Notifications', desc: 'Receive updates via email' },
            { key: 'inApp' as const, label: 'In-App Notifications', desc: 'Show notifications in the app' },
            { key: 'push' as const, label: 'Push Notifications', desc: 'Browser push notifications' },
            { key: 'slack' as const, label: 'Slack Notifications', desc: 'Send to Slack channel' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <Label>{label}</Label>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <Switch
                checked={channels[key]}
                onCheckedChange={(checked) => setChannels(prev => ({ ...prev, [key]: checked }))}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quiet Hours</CardTitle>
          <CardDescription>Silence notifications during specific hours</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Enable Quiet Hours</Label>
            <Switch checked={quietHours} onCheckedChange={setQuietHours} />
          </div>
          {quietHours && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex items-center gap-3">
              <div className="space-y-1">
                <Label className="text-xs">From</Label>
                <Input type="time" value={quietStart} onChange={(e) => setQuietStart(e.target.value)} className="w-32" />
              </div>
              <span className="text-muted-foreground mt-5">to</span>
              <div className="space-y-1">
                <Label className="text-xs">To</Label>
                <Input type="time" value={quietEnd} onChange={(e) => setQuietEnd(e.target.value)} className="w-32" />
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>
      <Button className="bg-emerald-500 hover:bg-emerald-600">Save Changes</Button>
    </motion.div>
  );
}

function TaskRulesSettings() {
  const [keywords, setKeywords] = useState(['urgent', 'ASAP', 'critical', 'deadline', 'important', 'action required']);
  const [newKeyword, setNewKeyword] = useState('');

  function addKeyword() {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords(prev => [...prev, newKeyword.trim()]);
      setNewKeyword('');
    }
  }

  function removeKeyword(kw: string) {
    setKeywords(prev => prev.filter(k => k !== kw));
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Task Extraction Keywords</CardTitle>
          <CardDescription>Keywords that trigger automatic task creation from emails</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {keywords.map((kw) => (
              <motion.div
                key={kw}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <Badge variant="secondary" className="pl-2.5 pr-1 py-1 flex items-center gap-1">
                  {kw}
                  <button
                    onClick={() => removeKeyword(kw)}
                    className="ml-1 hover:bg-muted rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              </motion.div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Add keyword..."
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addKeyword()}
              className="max-w-xs"
            />
            <Button variant="outline" size="sm" onClick={addKeyword}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Priority Mapping</CardTitle>
          <CardDescription>Map email urgency indicators to task priorities</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { keywords: ['urgent', 'ASAP', 'critical'], priority: 'Urgent', color: 'bg-rose-100 text-rose-700' },
            { keywords: ['important', 'deadline', 'action required'], priority: 'High', color: 'bg-orange-100 text-orange-700' },
            { keywords: ['please review', 'follow up'], priority: 'Medium', color: 'bg-amber-100 text-amber-700' },
            { keywords: ['fyi', 'info', 'update'], priority: 'Low', color: 'bg-slate-100 text-slate-600' },
          ].map((rule) => (
            <div key={rule.priority} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                {rule.keywords.map(kw => (
                  <Badge key={kw} variant="outline" className="text-xs">{kw}</Badge>
                ))}
              </div>
              <Badge className={rule.color}>{rule.priority}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Auto-Assignment Rules</CardTitle>
          <CardDescription>Automatically assign tasks based on email sender or keywords</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { condition: 'Email from billing@company.com', assignee: 'Marcus Johnson' },
            { condition: 'Subject contains "security"', assignee: 'Sarah Chen' },
            { condition: 'Email from support@company.com', assignee: 'Ana Martinez' },
          ].map((rule, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
              <span className="text-sm">{rule.condition}</span>
              <Badge variant="outline">{rule.assignee}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
      <Button className="bg-emerald-500 hover:bg-emerald-600">Save Changes</Button>
    </motion.div>
  );
}

function IntegrationsSettings() {
  const [showSlackKey, setShowSlackKey] = useState(false);
  const [showZapierKey, setShowZapierKey] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Slack Integration</CardTitle>
          <CardDescription>Send task notifications to Slack channels</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Enable Slack Integration</Label>
            <Switch defaultChecked />
          </div>
          <div className="space-y-2">
            <Label>Webhook URL</Label>
            <div className="flex gap-2">
              <Input
                type={showSlackKey ? 'text' : 'password'}
                defaultValue="https://hooks.slack.com/services/T0..."
                className="flex-1"
              />
              <Button variant="outline" size="icon" onClick={() => setShowSlackKey(!showSlackKey)}>
                {showSlackKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
              <Button variant="outline" size="icon">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Zapier Integration</CardTitle>
          <CardDescription>Connect with 5000+ apps via Zapier</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Enable Zapier Integration</Label>
            <Switch />
          </div>
          <div className="space-y-2">
            <Label>Zapier API Key</Label>
            <div className="flex gap-2">
              <Input
                type={showZapierKey ? 'text' : 'password'}
                defaultValue="zap_live_xxxxx..."
                className="flex-1"
              />
              <Button variant="outline" size="icon" onClick={() => setShowZapierKey(!showZapierKey)}>
                {showZapierKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
              <Button variant="outline" size="icon">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">API Access</CardTitle>
          <CardDescription>Manage your API key for external integrations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>API Key</Label>
            <div className="flex gap-2">
              <Input
                type={showApiKey ? 'text' : 'password'}
                defaultValue="tm_live_sk_xxxxxxxxxxxxxxxx"
                className="flex-1 font-mono"
              />
              <Button variant="outline" size="icon" onClick={() => setShowApiKey(!showApiKey)}>
                {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
              <Button variant="outline" size="icon">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <Button variant="outline" size="sm">
            <Key className="w-4 h-4 mr-1" />
            Regenerate Key
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function TeamSettings() {
  const roleColors: Record<string, string> = {
    admin: 'bg-emerald-100 text-emerald-700',
    manager: 'bg-teal-100 text-teal-700',
    member: 'bg-slate-100 text-slate-600',
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Team Members</CardTitle>
            <CardDescription>Manage your team and their roles</CardDescription>
          </div>
          <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600">
            <UserPlus className="w-4 h-4 mr-1" />
            Invite
          </Button>
        </CardHeader>
        <CardContent className="space-y-1">
          {users.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center justify-between py-3 border-b last:border-0"
            >
              <div className="flex items-center gap-3">
                <Avatar className="w-9 h-9">
                  <AvatarFallback style={{ backgroundColor: user.avatarColor }} className="text-white text-xs font-medium">
                    {user.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={roleColors[user.role]}>
                  <Shield className="w-3 h-3 mr-1" />
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </Badge>
                <Select defaultValue={user.role}>
                  <SelectTrigger className="w-[110px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="member">Member</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  const tabs: { id: SettingsTab; icon: typeof Globe; label: string }[] = [
    { id: 'general', icon: Globe, label: 'General' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'task-rules', icon: ListChecks, label: 'Task Rules' },
    { id: 'integrations', icon: Puzzle, label: 'Integrations' },
    { id: 'team', icon: Users, label: 'Team' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Settings</h2>
        <p className="text-sm text-muted-foreground">Manage your application preferences and integrations</p>
      </div>

      <div className="flex gap-1 bg-muted/50 rounded-lg p-1 w-fit flex-wrap">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive ? 'text-white' : 'text-muted-foreground hover:text-foreground'
              }`}
              whileTap={{ scale: 0.97 }}
            >
              {isActive && (
                <motion.div
                  layoutId="settingsTab"
                  className="absolute inset-0 bg-emerald-500 rounded-md"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className="w-4 h-4 relative z-10" />
              <span className="relative z-10">{tab.label}</span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'general' && <GeneralSettings />}
          {activeTab === 'notifications' && <NotificationSettings />}
          {activeTab === 'task-rules' && <TaskRulesSettings />}
          {activeTab === 'integrations' && <IntegrationsSettings />}
          {activeTab === 'team' && <TeamSettings />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

