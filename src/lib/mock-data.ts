import { addDays, subDays, format, subHours, subMinutes } from 'date-fns';

// Types
export type TaskStatus = 'pending' | 'in_progress' | 'review' | 'completed' | 'archived';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type EmailProvider = 'gmail' | 'outlook' | 'imap';
export type EmailAccountStatus = 'connected' | 'disconnected' | 'error' | 'syncing';
export type NotificationType = 'task_assigned' | 'task_overdue' | 'task_due_soon' | 'status_changed' | 'account_sync' | 'comment_added';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'member';
  avatarColor: string;
  initials: string;
}

export interface EmailAccount {
  id: string;
  email: string;
  provider: EmailProvider;
  status: EmailAccountStatus;
  lastSync: Date;
  pollingInterval: number;
  totalTasks: number;
  label: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
  sourceAccountId: string;
  extractionMethod: 'ai' | 'rule' | 'manual';
  tags: string[];
  comments: TaskComment[];
}

export interface TaskComment {
  id: string;
  userId: string;
  text: string;
  createdAt: Date;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
  taskId?: string;
  userId?: string;
}

export interface ActivityEntry {
  id: string;
  userId: string;
  action: string;
  taskId?: string;
  taskTitle?: string;
  createdAt: Date;
}

// Users
export const users: User[] = [
  { id: 'u1', name: 'Sarah Chen', email: 'sarah@company.com', role: 'admin', avatarColor: '#10B981', initials: 'SC' },
  { id: 'u2', name: 'Marcus Johnson', email: 'marcus@company.com', role: 'manager', avatarColor: '#F59E0B', initials: 'MJ' },
  { id: 'u3', name: 'Emily Rodriguez', email: 'emily@company.com', role: 'member', avatarColor: '#8B5CF6', initials: 'ER' },
  { id: 'u4', name: 'David Kim', email: 'david@company.com', role: 'member', avatarColor: '#EC4899', initials: 'DK' },
  { id: 'u5', name: 'Lisa Wang', email: 'lisa@company.com', role: 'manager', avatarColor: '#14B8A6', initials: 'LW' },
  { id: 'u6', name: 'James Brown', email: 'james@company.com', role: 'member', avatarColor: '#F97316', initials: 'JB' },
  { id: 'u7', name: 'Ana Martinez', email: 'ana@company.com', role: 'member', avatarColor: '#06B6D4', initials: 'AM' },
  { id: 'u8', name: 'Tom Wilson', email: 'tom@company.com', role: 'member', avatarColor: '#84CC16', initials: 'TW' },
];

// Email Accounts
export const emailAccounts: EmailAccount[] = [
  {
    id: 'ea1',
    email: 'support@company.com',
    provider: 'gmail',
    status: 'connected',
    lastSync: subMinutes(new Date(), 5),
    pollingInterval: 5,
    totalTasks: 45,
    label: 'Gmail Support',
  },
  {
    id: 'ea2',
    email: 'billing@company.com',
    provider: 'gmail',
    status: 'syncing',
    lastSync: subMinutes(new Date(), 1),
    pollingInterval: 10,
    totalTasks: 23,
    label: 'Gmail Billing',
  },
  {
    id: 'ea3',
    email: 'info@company.com',
    provider: 'outlook',
    status: 'connected',
    lastSync: subMinutes(new Date(), 12),
    pollingInterval: 15,
    totalTasks: 18,
    label: 'Outlook Info',
  },
  {
    id: 'ea4',
    email: 'custom@company.com',
    provider: 'imap',
    status: 'disconnected',
    lastSync: subHours(new Date(), 3),
    pollingInterval: 30,
    totalTasks: 7,
    label: 'IMAP Custom',
  },
];

// Tasks
const now = new Date();
export const tasks: Task[] = [
  {
    id: 't1', title: 'Fix payment gateway error', description: 'Customers reporting failed transactions on checkout', status: 'in_progress', priority: 'urgent',
    assigneeId: 'u1', dueDate: subDays(now, 1), createdAt: subDays(now, 3), updatedAt: subHours(now, 4),
    sourceAccountId: 'ea1', extractionMethod: 'ai', tags: ['bug', 'payments'],
    comments: [
      { id: 'c1', userId: 'u2', text: 'Looks like the SSL cert expired', createdAt: subHours(now, 6) },
      { id: 'c2', userId: 'u1', text: 'Investigating now', createdAt: subHours(now, 4) },
    ],
  },
  {
    id: 't2', title: 'Update privacy policy page', description: 'Need to add new GDPR compliance sections', status: 'pending', priority: 'medium',
    assigneeId: 'u3', dueDate: addDays(now, 3), createdAt: subDays(now, 2), updatedAt: subDays(now, 1),
    sourceAccountId: 'ea3', extractionMethod: 'rule', tags: ['legal', 'compliance'],
    comments: [{ id: 'c3', userId: 'u5', text: 'Use the template from legal team', createdAt: subDays(now, 1) }],
  },
  {
    id: 't3', title: 'Investigate server response time', description: 'API response times exceeding 5s during peak hours', status: 'in_progress', priority: 'high',
    assigneeId: 'u4', dueDate: now, createdAt: subDays(now, 1), updatedAt: subHours(now, 2),
    sourceAccountId: 'ea1', extractionMethod: 'ai', tags: ['performance', 'infrastructure'],
    comments: [],
  },
  {
    id: 't4', title: 'Process refund request #4521', description: 'Customer requesting full refund for order #78901', status: 'pending', priority: 'high',
    assigneeId: 'u2', dueDate: addDays(now, 1), createdAt: subDays(now, 1), updatedAt: subDays(now, 1),
    sourceAccountId: 'ea2', extractionMethod: 'rule', tags: ['refund', 'billing'],
    comments: [],
  },
  {
    id: 't5', title: 'Update user documentation', description: 'Add docs for new dashboard features released in v2.5', status: 'review', priority: 'low',
    assigneeId: 'u6', dueDate: addDays(now, 5), createdAt: subDays(now, 4), updatedAt: subDays(now, 2),
    sourceAccountId: 'ea3', extractionMethod: 'manual', tags: ['docs'],
    comments: [{ id: 'c4', userId: 'u1', text: 'Looks great, just a few minor edits needed', createdAt: subDays(now, 2) }],
  },
  {
    id: 't6', title: 'Set up new employee onboarding', description: 'Prepare accounts and equipment for 3 new hires starting next week', status: 'pending', priority: 'medium',
    assigneeId: 'u5', dueDate: addDays(now, 4), createdAt: subDays(now, 2), updatedAt: subDays(now, 2),
    sourceAccountId: 'ea3', extractionMethod: 'manual', tags: ['hr', 'onboarding'],
    comments: [],
  },
  {
    id: 't7', title: 'Resolve shipping delay complaint', description: 'Multiple customers reporting delayed shipments in the Northeast region', status: 'in_progress', priority: 'urgent',
    assigneeId: 'u7', dueDate: subDays(now, 1), createdAt: subDays(now, 4), updatedAt: subHours(now, 8),
    sourceAccountId: 'ea1', extractionMethod: 'ai', tags: ['shipping', 'escalation'],
    comments: [
      { id: 'c5', userId: 'u7', text: 'Contacted logistics partner, waiting for response', createdAt: subHours(now, 8) },
    ],
  },
  {
    id: 't8', title: 'Deploy security patch v2.4.1', description: 'Critical security vulnerability patch needs deployment', status: 'review', priority: 'urgent',
    assigneeId: 'u1', dueDate: now, createdAt: subDays(now, 1), updatedAt: subHours(now, 1),
    sourceAccountId: 'ea1', extractionMethod: 'ai', tags: ['security', 'deployment'],
    comments: [],
  },
  {
    id: 't9', title: 'Design new email template', description: 'Create responsive email template for product announcements', status: 'completed', priority: 'medium',
    assigneeId: 'u3', dueDate: subDays(now, 2), createdAt: subDays(now, 7), updatedAt: subDays(now, 2),
    sourceAccountId: 'ea2', extractionMethod: 'manual', tags: ['design', 'email'],
    comments: [],
  },
  {
    id: 't10', title: 'Fix login page CSS bug', description: 'Login form misaligned on mobile devices', status: 'completed', priority: 'low',
    assigneeId: 'u4', dueDate: subDays(now, 3), createdAt: subDays(now, 5), updatedAt: subDays(now, 3),
    sourceAccountId: 'ea1', extractionMethod: 'rule', tags: ['bug', 'ui'],
    comments: [],
  },
  {
    id: 't11', title: 'Review Q3 financial report', description: 'Review and approve Q3 financial statements before board meeting', status: 'pending', priority: 'high',
    assigneeId: 'u2', dueDate: addDays(now, 2), createdAt: subDays(now, 3), updatedAt: subDays(now, 1),
    sourceAccountId: 'ea2', extractionMethod: 'rule', tags: ['finance', 'review'],
    comments: [],
  },
  {
    id: 't12', title: 'Configure CI/CD pipeline', description: 'Set up automated testing and deployment pipeline', status: 'in_progress', priority: 'medium',
    assigneeId: 'u8', dueDate: addDays(now, 6), createdAt: subDays(now, 5), updatedAt: subDays(now, 1),
    sourceAccountId: 'ea3', extractionMethod: 'manual', tags: ['devops', 'automation'],
    comments: [],
  },
  {
    id: 't13', title: 'Customer follow-up: Enterprise deal', description: 'Follow up on enterprise pricing inquiry from Acme Corp', status: 'pending', priority: 'high',
    assigneeId: 'u5', dueDate: addDays(now, 1), createdAt: subDays(now, 1), updatedAt: subDays(now, 1),
    sourceAccountId: 'ea1', extractionMethod: 'ai', tags: ['sales', 'enterprise'],
    comments: [{ id: 'c6', userId: 'u5', text: 'They seemed very interested, will call tomorrow', createdAt: subDays(now, 1) }],
  },
  {
    id: 't14', title: 'Optimize database queries', description: 'Several queries taking >2s, need indexing optimization', status: 'in_progress', priority: 'high',
    assigneeId: 'u8', dueDate: addDays(now, 2), createdAt: subDays(now, 3), updatedAt: subHours(now, 12),
    sourceAccountId: 'ea1', extractionMethod: 'ai', tags: ['performance', 'database'],
    comments: [],
  },
  {
    id: 't15', title: 'Update SSL certificates', description: 'Renew SSL certs expiring this month', status: 'completed', priority: 'urgent',
    assigneeId: 'u1', dueDate: subDays(now, 1), createdAt: subDays(now, 5), updatedAt: subDays(now, 1),
    sourceAccountId: 'ea1', extractionMethod: 'rule', tags: ['security', 'infrastructure'],
    comments: [],
  },
  {
    id: 't16', title: 'Create social media calendar', description: 'Plan social media posts for next month', status: 'pending', priority: 'low',
    assigneeId: 'u6', dueDate: addDays(now, 7), createdAt: subDays(now, 2), updatedAt: subDays(now, 2),
    sourceAccountId: 'ea3', extractionMethod: 'manual', tags: ['marketing', 'social'],
    comments: [],
  },
  {
    id: 't17', title: 'Fix email notification bug', description: 'Users not receiving email notifications for task assignments', status: 'review', priority: 'high',
    assigneeId: 'u4', dueDate: addDays(now, 1), createdAt: subDays(now, 2), updatedAt: subHours(now, 6),
    sourceAccountId: 'ea2', extractionMethod: 'ai', tags: ['bug', 'notifications'],
    comments: [{ id: 'c7', userId: 'u4', text: 'Fixed, testing now', createdAt: subHours(now, 6) }],
  },
  {
    id: 't18', title: 'Prepare demo for investor meeting', description: 'Create product demo script and test environment', status: 'in_progress', priority: 'urgent',
    assigneeId: 'u3', dueDate: addDays(now, 1), createdAt: subDays(now, 3), updatedAt: subHours(now, 3),
    sourceAccountId: 'ea3', extractionMethod: 'manual', tags: ['demo', 'investors'],
    comments: [],
  },
  {
    id: 't19', title: 'Audit user permissions', description: 'Review and clean up user access levels across systems', status: 'pending', priority: 'medium',
    assigneeId: 'u7', dueDate: addDays(now, 8), createdAt: subDays(now, 1), updatedAt: subDays(now, 1),
    sourceAccountId: 'ea2', extractionMethod: 'rule', tags: ['security', 'audit'],
    comments: [],
  },
  {
    id: 't20', title: 'Write API documentation', description: 'Document all new REST API endpoints from v2 release', status: 'in_progress', priority: 'medium',
    assigneeId: 'u6', dueDate: addDays(now, 5), createdAt: subDays(now, 6), updatedAt: subDays(now, 2),
    sourceAccountId: 'ea3', extractionMethod: 'manual', tags: ['docs', 'api'],
    comments: [],
  },
  {
    id: 't21', title: 'Investigate memory leak', description: 'Production server memory usage growing steadily over past week', status: 'in_progress', priority: 'high',
    assigneeId: 'u8', dueDate: addDays(now, 1), createdAt: subDays(now, 2), updatedAt: subHours(now, 5),
    sourceAccountId: 'ea1', extractionMethod: 'ai', tags: ['bug', 'performance'],
    comments: [],
  },
  {
    id: 't22', title: 'Set up monitoring alerts', description: 'Configure Datadog alerts for critical system metrics', status: 'completed', priority: 'medium',
    assigneeId: 'u1', dueDate: subDays(now, 4), createdAt: subDays(now, 8), updatedAt: subDays(now, 4),
    sourceAccountId: 'ea3', extractionMethod: 'manual', tags: ['monitoring', 'devops'],
    comments: [],
  },
  {
    id: 't23', title: 'Redesign landing page', description: 'Update landing page with new branding guidelines', status: 'review', priority: 'medium',
    assigneeId: 'u3', dueDate: addDays(now, 3), createdAt: subDays(now, 4), updatedAt: subDays(now, 1),
    sourceAccountId: 'ea2', extractionMethod: 'manual', tags: ['design', 'marketing'],
    comments: [],
  },
  {
    id: 't24', title: 'Handle GDPR data request', description: 'Process data deletion request from user #89234', status: 'pending', priority: 'high',
    assigneeId: 'u7', dueDate: addDays(now, 2), createdAt: subDays(now, 1), updatedAt: subDays(now, 1),
    sourceAccountId: 'ea1', extractionMethod: 'rule', tags: ['legal', 'gdpr'],
    comments: [],
  },
  {
    id: 't25', title: 'Archive old project files', description: 'Clean up and archive files from completed Q2 projects', status: 'completed', priority: 'low',
    assigneeId: 'u6', dueDate: subDays(now, 5), createdAt: subDays(now, 10), updatedAt: subDays(now, 5),
    sourceAccountId: 'ea3', extractionMethod: 'manual', tags: ['cleanup'],
    comments: [],
  },
  {
    id: 't26', title: 'Set up staging environment', description: 'Create staging environment that mirrors production', status: 'completed', priority: 'medium',
    assigneeId: 'u8', dueDate: subDays(now, 3), createdAt: subDays(now, 6), updatedAt: subDays(now, 3),
    sourceAccountId: 'ea1', extractionMethod: 'manual', tags: ['devops', 'infrastructure'],
    comments: [],
  },
  {
    id: 't27', title: 'Upgrade Node.js runtime', description: 'Upgrade from Node 18 to Node 20 LTS', status: 'pending', priority: 'low',
    assigneeId: 'u8', dueDate: addDays(now, 10), createdAt: subDays(now, 1), updatedAt: subDays(now, 1),
    sourceAccountId: 'ea1', extractionMethod: 'rule', tags: ['infrastructure', 'upgrade'],
    comments: [],
  },
  {
    id: 't28', title: 'On-call rotation schedule', description: 'Create on-call rotation for the engineering team for Q4', status: 'pending', priority: 'medium',
    assigneeId: 'u2', dueDate: addDays(now, 4), createdAt: subDays(now, 2), updatedAt: subDays(now, 2),
    sourceAccountId: 'ea3', extractionMethod: 'manual', tags: ['ops', 'scheduling'],
    comments: [],
  },
];

// Notifications
export const notifications: Notification[] = [
  { id: 'n1', type: 'task_overdue', title: 'Task Overdue', message: 'Fix payment gateway error is now overdue', read: false, createdAt: subHours(now, 1), taskId: 't1', userId: 'u1' },
  { id: 'n2', type: 'task_overdue', title: 'Task Overdue', message: 'Resolve shipping delay complaint is overdue', read: false, createdAt: subHours(now, 2), taskId: 't7', userId: 'u7' },
  { id: 'n3', type: 'task_due_soon', title: 'Due Soon', message: 'Deploy security patch v2.4.1 is due today', read: false, createdAt: subHours(now, 3), taskId: 't8', userId: 'u1' },
  { id: 'n4', type: 'task_assigned', title: 'New Task Assigned', message: 'You have been assigned: Investigate memory leak', read: false, createdAt: subHours(now, 5), taskId: 't21', userId: 'u8' },
  { id: 'n5', type: 'status_changed', title: 'Status Updated', message: 'Fix email notification bug moved to Review', read: true, createdAt: subHours(now, 6), taskId: 't17', userId: 'u4' },
  { id: 'n6', type: 'task_due_soon', title: 'Due Tomorrow', message: 'Customer follow-up: Enterprise deal is due tomorrow', read: false, createdAt: subHours(now, 7), taskId: 't13', userId: 'u5' },
  { id: 'n7', type: 'comment_added', title: 'New Comment', message: 'Marcus commented on Fix payment gateway error', read: true, createdAt: subHours(now, 8), taskId: 't1', userId: 'u2' },
  { id: 'n8', type: 'account_sync', title: 'Sync Complete', message: 'Gmail Support account synced successfully', read: true, createdAt: subHours(now, 9), userId: 'u1' },
  { id: 'n9', type: 'task_assigned', title: 'New Task Assigned', message: 'You have been assigned: Handle GDPR data request', read: true, createdAt: subHours(now, 10), taskId: 't24', userId: 'u7' },
  { id: 'n10', type: 'task_due_soon', title: 'Due Tomorrow', message: 'Process refund request #4521 is due tomorrow', read: true, createdAt: subHours(now, 12), taskId: 't4', userId: 'u2' },
  { id: 'n11', type: 'task_overdue', title: 'Task Overdue', message: 'SSL certificates update is overdue', read: true, createdAt: subDays(now, 1), taskId: 't15', userId: 'u1' },
  { id: 'n12', type: 'status_changed', title: 'Status Updated', message: 'Design new email template marked as Completed', read: true, createdAt: subDays(now, 1), taskId: 't9', userId: 'u3' },
  { id: 'n13', type: 'comment_added', title: 'New Comment', message: 'Emily commented on Update user documentation', read: true, createdAt: subDays(now, 1), taskId: 't5', userId: 'u3' },
  { id: 'n14', type: 'account_sync', title: 'Sync Error', message: 'IMAP Custom account sync failed', read: true, createdAt: subDays(now, 1), userId: 'u1' },
  { id: 'n15', type: 'task_assigned', title: 'New Task Assigned', message: 'You have been assigned: Review Q3 financial report', read: true, createdAt: subDays(now, 2), taskId: 't11', userId: 'u2' },
];

// Activity Feed
export const activityFeed: ActivityEntry[] = [
  { id: 'a1', userId: 'u1', action: 'updated status of', taskId: 't8', taskTitle: 'Deploy security patch v2.4.1', createdAt: subMinutes(now, 15) },
  { id: 'a2', userId: 'u7', action: 'commented on', taskId: 't7', taskTitle: 'Resolve shipping delay complaint', createdAt: subMinutes(now, 42) },
  { id: 'a3', userId: 'u4', action: 'moved to Review', taskId: 't17', taskTitle: 'Fix email notification bug', createdAt: subHours(now, 1) },
  { id: 'a4', userId: 'u3', action: 'started working on', taskId: 't18', taskTitle: 'Prepare demo for investor meeting', createdAt: subHours(now, 2) },
  { id: 'a5', userId: 'u2', action: 'assigned', taskId: 't11', taskTitle: 'Review Q3 financial report', createdAt: subHours(now, 3) },
  { id: 'a6', userId: 'u8', action: 'completed', taskId: 't26', taskTitle: 'Set up staging environment', createdAt: subHours(now, 5) },
  { id: 'a7', userId: 'u1', action: 'completed', taskId: 't15', taskTitle: 'Update SSL certificates', createdAt: subHours(now, 8) },
  { id: 'a8', userId: 'u5', action: 'commented on', taskId: 't13', taskTitle: 'Customer follow-up: Enterprise deal', createdAt: subHours(now, 10) },
  { id: 'a9', userId: 'u6', action: 'started working on', taskId: 't20', taskTitle: 'Write API documentation', createdAt: subHours(now, 12) },
  { id: 'a10', userId: 'u3', action: 'completed', taskId: 't9', taskTitle: 'Design new email template', createdAt: subDays(now, 1) },
];

// Chart Data
export const tasksOverTime = Array.from({ length: 30 }, (_, i) => {
  const date = subDays(now, 29 - i);
  return {
    date: format(date, 'MMM dd'),
    created: Math.floor(Math.random() * 8) + 2,
    completed: Math.floor(Math.random() * 6) + 1,
  };
});

export const tasksByStatus = [
  { name: 'Pending', value: tasks.filter(t => t.status === 'pending').length, color: '#F59E0B' },
  { name: 'In Progress', value: tasks.filter(t => t.status === 'in_progress').length, color: '#14B8A6' },
  { name: 'Review', value: tasks.filter(t => t.status === 'review').length, color: '#8B5CF6' },
  { name: 'Completed', value: tasks.filter(t => t.status === 'completed').length, color: '#10B981' },
  { name: 'Archived', value: tasks.filter(t => t.status === 'archived').length, color: '#6B7280' },
];

export const tasksByAssignee = users.map(user => ({
  name: user.name.split(' ')[0],
  tasks: tasks.filter(t => t.assigneeId === user.id).length,
  color: user.avatarColor,
}));

// Stats
export const dashboardStats = {
  totalOpen: tasks.filter(t => ['pending', 'in_progress', 'review'].includes(t.status)).length,
  dueToday: tasks.filter(t => {
    const todayStr = format(now, 'yyyy-MM-dd');
    return format(t.dueDate, 'yyyy-MM-dd') === todayStr;
  }).length,
  overdue: tasks.filter(t => t.dueDate < now && !['completed', 'archived'].includes(t.status)).length,
  avgResolutionDays: 2.4,
};

// Reports data
export const extractionAccuracy = [
  { name: 'AI Extraction', value: 94, color: '#10B981' },
  { name: 'Rule-Based', value: 87, color: '#14B8A6' },
  { name: 'Manual', value: 100, color: '#F59E0B' },
];

export const tasksCreatedVsCompleted = Array.from({ length: 14 }, (_, i) => {
  const date = subDays(now, 13 - i);
  return {
    date: format(date, 'MMM dd'),
    created: Math.floor(Math.random() * 6) + 2,
    completed: Math.floor(Math.random() * 5) + 1,
  };
});

export const pollingLatency = Array.from({ length: 14 }, (_, i) => {
  const date = subDays(now, 13 - i);
  return {
    date: format(date, 'MMM dd'),
    gmail: Math.floor(Math.random() * 300) + 200,
    outlook: Math.floor(Math.random() * 400) + 300,
    imap: Math.floor(Math.random() * 600) + 400,
  };
});

export const completionByPriority = [
  { priority: 'Low', total: tasks.filter(t => t.priority === 'low').length, completed: tasks.filter(t => t.priority === 'low' && t.status === 'completed').length },
  { priority: 'Medium', total: tasks.filter(t => t.priority === 'medium').length, completed: tasks.filter(t => t.priority === 'medium' && t.status === 'completed').length },
  { priority: 'High', total: tasks.filter(t => t.priority === 'high').length, completed: tasks.filter(t => t.priority === 'high' && t.status === 'completed').length },
  { priority: 'Urgent', total: tasks.filter(t => t.priority === 'urgent').length, completed: tasks.filter(t => t.priority === 'urgent' && t.status === 'completed').length },
];

// Helper functions
export function getUserById(id: string): User | undefined {
  return users.find(u => u.id === id);
}

export function getAccountById(id: string): EmailAccount | undefined {
  return emailAccounts.find(a => a.id === id);
}

export function formatDate(date: Date): string {
  return format(date, 'MMM d, yyyy');
}

export function formatRelativeTime(date: Date): string {
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}
