'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors,
  useDroppable,
  type DragStartEvent, type DragEndEvent, type DragOverEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Clock, MessageSquare, Sparkles, ListFilter, PenLine } from 'lucide-react';
import { tasks as initialTasks, type Task, type TaskStatus, getUserById, getAccountById, formatDate } from '@/lib/mock-data';

const columns: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'pending', title: 'Pending', color: '#F59E0B' },
  { id: 'in_progress', title: 'In Progress', color: '#14B8A6' },
  { id: 'review', title: 'Review', color: '#8B5CF6' },
  { id: 'completed', title: 'Completed', color: '#10B981' },
];

const priorityConfig: Record<string, { label: string; color: string }> = {
  low: { label: 'Low', color: 'bg-slate-100 text-slate-600' },
  medium: { label: 'Medium', color: 'bg-amber-100 text-amber-700' },
  high: { label: 'High', color: 'bg-orange-100 text-orange-700' },
  urgent: { label: 'Urgent', color: 'bg-rose-100 text-rose-700' },
};

const extractionIcons: Record<string, typeof Sparkles> = {
  ai: Sparkles,
  rule: ListFilter,
  manual: PenLine,
};

function TaskCard({ task, isDragOverlay = false }: { task: Task; isDragOverlay?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { task },
  });

  const style = transform ? {
    transform: CSS.Transform.toString(transform),
    transition,
  } : undefined;

  const assignee = getUserById(task.assigneeId);
  const account = getAccountById(task.sourceAccountId);
  const ExtractionIcon = extractionIcons[task.extractionMethod] || PenLine;
  const priority = priorityConfig[task.priority] || priorityConfig.medium;
  const isOverdue = task.dueDate < new Date() && !['completed', 'archived'].includes(task.status);

  if (isDragOverlay) {
    return (
      <Card className="shadow-xl border-emerald-200 rotate-2 opacity-90">
        <CardContent className="p-3 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium leading-tight">{task.title}</p>
            <Badge variant="secondary" className={`text-xs px-1.5 py-0 ${priority.color} flex-shrink-0`}>
              {priority.label}
            </Badge>
          </div>
          {assignee && (
            <div className="flex items-center gap-1.5">
              <Avatar className="w-5 h-5">
                <AvatarFallback style={{ backgroundColor: assignee.avatarColor }} className="text-white text-[8px]">
                  {assignee.initials}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground">{assignee.name.split(' ')[0]}</span>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      <Card className={`cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${isDragging ? 'opacity-40 scale-95' : ''} ${isOverdue ? 'border-rose-200' : ''}`}>
        <CardContent className="p-3 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium leading-tight line-clamp-2">{task.title}</p>
            <Badge variant="secondary" className={`text-xs px-1.5 py-0 ${priority.color} flex-shrink-0`}>
              {priority.label}
            </Badge>
          </div>

          {task.priority === 'urgent' && (
            <div className="w-full h-0.5 bg-rose-400 rounded-full animate-pulse" />
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {assignee && (
                <Avatar className="w-6 h-6">
                  <AvatarFallback style={{ backgroundColor: assignee.avatarColor }} className="text-white text-[9px] font-medium">
                    {assignee.initials}
                  </AvatarFallback>
                </Avatar>
              )}
              {task.comments.length > 0 && (
                <div className="flex items-center gap-0.5 text-muted-foreground">
                  <MessageSquare className="w-3 h-3" />
                  <span className="text-xs">{task.comments.length}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <ExtractionIcon className={`w-3.5 h-3.5 ${task.extractionMethod === 'ai' ? 'text-emerald-500' : 'text-muted-foreground'}`} />
              <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-rose-500' : 'text-muted-foreground'}`}>
                <Clock className="w-3 h-3" />
                <span>{formatDate(task.dueDate)}</span>
              </div>
            </div>
          </div>

          {account && (
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground">{account.label}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Column({ column, tasks, isOver }: { column: typeof columns[0]; tasks: Task[]; isOver: boolean }) {
  const { setNodeRef, isOver: isDroppableOver } = useDroppable({
    id: column.id,
    data: { type: 'column', column },
  });

  const isHighlighted = isOver || isDroppableOver;

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col min-w-[280px] w-[280px] flex-shrink-0 rounded-xl transition-colors duration-200 ${isHighlighted ? 'bg-emerald-50/50 ring-1 ring-emerald-200' : 'bg-muted/30'}`}
    >
      <div className="flex items-center gap-2 px-3 py-3">
        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: column.color }} />
        <h3 className="text-sm font-semibold">{column.title}</h3>
        <Badge variant="secondary" className="text-xs px-1.5 py-0 ml-auto">
          {tasks.length}
        </Badge>
      </div>
      <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 px-2 pb-2 space-y-2 overflow-y-auto max-h-[calc(100vh-280px)] min-h-[120px]">
          <AnimatePresence mode="popLayout">
            {tasks.map((task) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.15 }}
              >
                <TaskCard task={task} />
              </motion.div>
            ))}
          </AnimatePresence>
          {tasks.length === 0 && (
            <div className="flex items-center justify-center h-24 text-xs text-muted-foreground">
              Drop tasks here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

export default function KanbanBoard() {
  const [taskList, setTaskList] = useState<Task[]>(initialTasks.filter(t => t.status !== 'archived'));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overColumnId, setOverColumnId] = useState<TaskStatus | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  function getTasksForColumn(status: TaskStatus) {
    return taskList.filter(t => t.status === status);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  function handleDragOver(event: DragOverEvent) {
    const { over } = event;
    if (!over) {
      setOverColumnId(null);
      return;
    }

    const overId = over.id as string;
    const col = columns.find(c => c.id === overId);
    if (col) {
      setOverColumnId(col.id);
      return;
    }
    const overTask = taskList.find(t => t.id === overId);
    if (overTask) {
      setOverColumnId(overTask.status);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    setOverColumnId(null);

    if (!over) return;

    const activeTask = taskList.find(t => t.id === active.id);
    if (!activeTask) return;

    let newStatus: TaskStatus | null = null;

    const col = columns.find(c => c.id === over.id);
    if (col) {
      newStatus = col.id;
    } else {
      const overTask = taskList.find(t => t.id === over.id);
      if (overTask) {
        newStatus = overTask.status;
      }
    }

    if (newStatus && newStatus !== activeTask.status) {
      setTaskList(prev =>
        prev.map(t => t.id === activeTask.id ? { ...t, status: newStatus!, updatedAt: new Date() } : t)
      );
    }
  }

  function handleDragCancel() {
    setActiveId(null);
    setOverColumnId(null);
  }

  const activeTask = activeId ? taskList.find(t => t.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => (
          <Column
            key={column.id}
            column={column}
            tasks={getTasksForColumn(column.id)}
            isOver={overColumnId === column.id}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeTask ? <TaskCard task={activeTask} isDragOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
