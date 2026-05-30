'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Plus, LayoutGrid, List, CalendarDays, Inbox } from 'lucide-react';
import { tasks, users, type TaskStatus, getUserById, getAccountById, formatDate } from '@/lib/mock-data';
import KanbanBoard from './kanban-board';

type ViewMode = 'kanban' | 'list' | 'calendar';

const priorityConfig: Record<string, { label: string; color: string }> = {
  low: { label: 'Low', color: 'bg-slate-100 text-slate-600' },
  medium: { label: 'Medium', color: 'bg-amber-100 text-amber-700' },
  high: { label: 'High', color: 'bg-orange-100 text-orange-700' },
  urgent: { label: 'Urgent', color: 'bg-rose-100 text-rose-700' },
};

const statusConfig: Record<TaskStatus, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
  in_progress: { label: 'In Progress', color: 'bg-teal-100 text-teal-700' },
  review: { label: 'Review', color: 'bg-violet-100 text-violet-700' },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700' },
  archived: { label: 'Archived', color: 'bg-slate-100 text-slate-600' },
};

function ListView({ filterStatus, filterPriority, filterAssignee, searchQuery }: {
  filterStatus: string; filterPriority: string; filterAssignee: string; searchQuery: string;
}) {
  const filteredTasks = useMemo(() => tasks.filter(t => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    if (filterAssignee !== 'all' && t.assigneeId !== filterAssignee) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      const matchAssignee = getUserById(t.assigneeId)?.name.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchAssignee) return false;
    }
    return true;
  }), [filterStatus, filterPriority, filterAssignee, searchQuery]);

  if (filteredTasks.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Inbox className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No tasks match your filters</p>
          <p className="text-xs text-muted-foreground/70 mt-1">Try adjusting your search or filter criteria</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {filteredTasks.map((task, index) => {
        const assignee = getUserById(task.assigneeId);
        const account = getAccountById(task.sourceAccountId);
        const priority = priorityConfig[task.priority] || priorityConfig.medium;
        const status = statusConfig[task.status] || statusConfig.pending;
        const isOverdue = task.dueDate < new Date() && !['completed', 'archived'].includes(task.status);

        return (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.03, 0.5) }}
            whileHover={{ x: 4 }}
          >
            <Card className={`hover:shadow-md transition-shadow ${isOverdue ? 'border-rose-200' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="text-sm font-medium truncate">{task.title}</p>
                      <Badge variant="secondary" className={`text-xs px-1.5 py-0 ${priority.color}`}>
                        {priority.label}
                      </Badge>
                      <Badge variant="secondary" className={`text-xs px-1.5 py-0 ${status.color}`}>
                        {status.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">{task.description}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {account && (
                      <span className="text-xs text-muted-foreground hidden sm:inline">{account.label}</span>
                    )}
                    <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-rose-500' : 'text-muted-foreground'}`}>
                      <span>{formatDate(task.dueDate)}</span>
                    </div>
                    {assignee && (
                      <Avatar className="w-7 h-7" title={assignee.name}>
                        <AvatarFallback style={{ backgroundColor: assignee.avatarColor }} className="text-white text-[9px] font-medium">
                          {assignee.initials}
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}

function CalendarView() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const tasksForDate = date
    ? tasks.filter(t => {
        const d = t.dueDate;
        return d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth() && d.getDate() === date.getDate();
      })
    : [];

  // Build a set of dates that have tasks for visual indicators
  const taskDates = useMemo(() => {
    const dateSet = new Set<string>();
    tasks.forEach(t => {
      const d = t.dueDate;
      dateSet.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    });
    return dateSet;
  }, []);

  const isDateWithTasks = (day: Date) => {
    return taskDates.has(`${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardContent className="p-4">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            modifiers={{
              hasTasks: (day) => isDateWithTasks(day),
            }}
            modifiersStyles={{
              hasTasks: {
                fontWeight: 'bold',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderRadius: '50%',
              },
            }}
            className="rounded-md"
          />
        </CardContent>
      </Card>
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">
          {date ? `Tasks due on ${formatDate(date)}` : 'Select a date'}
        </h3>
        {tasksForDate.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Inbox className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No tasks due on this date</p>
            </CardContent>
          </Card>
        ) : (
          tasksForDate.map((task) => {
            const assignee = getUserById(task.assigneeId);
            const priority = priorityConfig[task.priority] || priorityConfig.medium;
            return (
              <motion.div key={task.id} whileHover={{ x: 4 }}>
                <Card>
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium">{task.title}</p>
                        <Badge variant="secondary" className={`text-xs px-1.5 py-0 mt-1 ${priority.color}`}>
                          {priority.label}
                        </Badge>
                      </div>
                      {assignee && (
                        <Avatar className="w-6 h-6" title={assignee.name}>
                          <AvatarFallback style={{ backgroundColor: assignee.avatarColor }} className="text-white text-[9px]">
                            {assignee.initials}
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function TasksView({ searchQuery = '' }: { searchQuery?: string }) {
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterAssignee, setFilterAssignee] = useState('all');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const viewModes: { id: ViewMode; icon: typeof LayoutGrid; label: string }[] = [
    { id: 'kanban', icon: LayoutGrid, label: 'Kanban' },
    { id: 'list', icon: List, label: 'List' },
    { id: 'calendar', icon: CalendarDays, label: 'Calendar' },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
          {viewModes.map((mode) => {
            const Icon = mode.icon;
            const isActive = viewMode === mode.id;
            return (
              <motion.button
                key={mode.id}
                onClick={() => setViewMode(mode.id)}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-muted-foreground hover:text-foreground'
                }`}
                whileTap={{ scale: 0.97 }}
              >
                {isActive && (
                  <motion.div
                    layoutId="viewTab"
                    className="absolute inset-0 bg-emerald-500 rounded-md"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{mode.label}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[130px] h-8 text-xs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="review">Review</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger className="w-[130px] h-8 text-xs">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterAssignee} onValueChange={setFilterAssignee}>
            <SelectTrigger className="w-[140px] h-8 text-xs">
              <SelectValue placeholder="Assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Assignees</SelectItem>
              {users.map(u => (
                <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600" onClick={() => setCreateDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            New Task
          </Button>
        </div>
      </div>

      {/* Content */}
      <motion.div
        key={viewMode}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {viewMode === 'kanban' && <KanbanBoard />}
        {viewMode === 'list' && <ListView filterStatus={filterStatus} filterPriority={filterPriority} filterAssignee={filterAssignee} searchQuery={searchQuery} />}
        {viewMode === 'calendar' && <CalendarView />}
      </motion.div>

      {/* Create Task Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="task-title">Title</Label>
              <Input id="task-title" placeholder="Enter task title..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-desc">Description</Label>
              <Input id="task-desc" placeholder="Describe the task..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select defaultValue="medium">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Assignee</Label>
                <Select defaultValue={users[0].id}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map(u => (
                      <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-due">Due Date</Label>
              <Input id="task-due" type="date" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-500 hover:bg-emerald-600" onClick={() => setCreateDialogOpen(false)}>Create Task</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
