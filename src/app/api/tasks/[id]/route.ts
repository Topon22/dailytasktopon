import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const task = await db.task.findUnique({
      where: { id },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true, avatarUrl: true },
        },
        account: {
          select: { id: true, emailAddress: true, provider: true, status: true },
        },
        comments: {
          include: {
            user: {
              select: { id: true, name: true, email: true, role: true, avatarUrl: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        history: {
          include: {
            user: {
              select: { id: true, name: true, email: true, role: true, avatarUrl: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(task);
  } catch (error) {
    console.error('Error fetching task:', error);
    return NextResponse.json(
      { error: 'Failed to fetch task' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, priority, assigneeId, dueDate, description, title, tags, updatedById } = body;

    // Fetch current task to track changes
    const currentTask = await db.task.findUnique({
      where: { id },
    });

    if (!currentTask) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    const updateData: Record<string, unknown> = {};
    const historyEntries: Array<{ action: string; oldValue: string | null; newValue: string | null }> = [];

    // Track status changes
    if (status !== undefined && status !== currentTask.status) {
      updateData.status = status;
      historyEntries.push({
        action: 'status_changed',
        oldValue: currentTask.status,
        newValue: status,
      });

      // Set completedAt if status is completed
      if (status === 'completed') {
        updateData.completedAt = new Date();
      } else if (currentTask.status === 'completed' && status !== 'completed') {
        updateData.completedAt = null;
      }
    }

    // Track priority changes
    if (priority !== undefined && priority !== currentTask.priority) {
      updateData.priority = priority;
      historyEntries.push({
        action: 'priority_changed',
        oldValue: currentTask.priority,
        newValue: priority,
      });
    }

    // Track assignee changes
    if (assigneeId !== undefined && assigneeId !== currentTask.assigneeId) {
      // Fetch assignee names for history
      let oldName = 'Unassigned';
      let newName = 'Unassigned';
      if (currentTask.assigneeId) {
        const oldAssignee = await db.user.findUnique({ where: { id: currentTask.assigneeId } });
        if (oldAssignee) oldName = oldAssignee.name;
      }
      if (assigneeId) {
        const newAssignee = await db.user.findUnique({ where: { id: assigneeId } });
        if (newAssignee) newName = newAssignee.name;
      }

      updateData.assigneeId = assigneeId;
      historyEntries.push({
        action: 'assignee_changed',
        oldValue: oldName,
        newValue: newName,
      });
    }

    // Track due date changes
    if (dueDate !== undefined) {
      const newDueDate = dueDate ? new Date(dueDate) : null;
      const oldDueDateStr = currentTask.dueDate ? currentTask.dueDate.toISOString() : null;
      const newDueDateStr = newDueDate ? newDueDate.toISOString() : null;
      if (oldDueDateStr !== newDueDateStr) {
        updateData.dueDate = newDueDate;
        historyEntries.push({
          action: 'due_date_changed',
          oldValue: oldDueDateStr,
          newValue: newDueDateStr,
        });
      }
    }

    // Simple field updates without history
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (tags !== undefined) updateData.tags = tags;

    // Update the task
    const updatedTask = await db.task.update({
      where: { id },
      data: updateData,
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true, avatarUrl: true },
        },
        account: {
          select: { id: true, emailAddress: true, provider: true, status: true },
        },
      },
    });

    // Create history entries
    for (const entry of historyEntries) {
      await db.taskHistory.create({
        data: {
          taskId: id,
          userId: updatedById || null,
          action: entry.action,
          oldValue: entry.oldValue,
          newValue: entry.newValue,
        },
      });
    }

    // Create notifications for important changes
    for (const entry of historyEntries) {
      if (entry.action === 'status_changed') {
        // Notify assignee about status change
        if (updatedTask.assigneeId && updatedTask.assigneeId !== updatedById) {
          await db.notification.create({
            data: {
              userId: updatedTask.assigneeId,
              taskId: id,
              type: 'status_changed',
              title: 'Status Updated',
              message: `${updatedTask.title} moved to ${entry.newValue}`,
              channel: 'in_app',
            },
          });
        }
      }

      if (entry.action === 'assignee_changed' && updatedTask.assigneeId) {
        await db.notification.create({
          data: {
            userId: updatedTask.assigneeId,
            taskId: id,
            type: 'task_assigned',
            title: 'New Task Assigned',
            message: `You have been assigned: ${updatedTask.title}`,
            channel: 'in_app',
          },
        });
      }
    }

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error('Error updating task:', error);
    return NextResponse.json(
      { error: 'Failed to update task' },
      { status: 500 }
    );
  }
}
