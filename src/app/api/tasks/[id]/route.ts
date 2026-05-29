import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';

const VALID_PRIORITIES = ['urgent', 'high', 'medium', 'low'] as const;
const VALID_STATUSES = ['pending', 'in_progress', 'review', 'completed', 'archived'] as const;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      );
    }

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

    if (!id) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    const { status, priority, assigneeId, dueDate, description, title, tags, updatedById } = body;

    // Validate enum fields
    if (status !== undefined && !VALID_STATUSES.includes(status as typeof VALID_STATUSES[number])) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` },
        { status: 400 }
      );
    }

    if (priority !== undefined && !VALID_PRIORITIES.includes(priority as typeof VALID_PRIORITIES[number])) {
      return NextResponse.json(
        { error: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate assigneeId references existing user
    if (assigneeId) {
      const assignee = await db.user.findUnique({ where: { id: assigneeId as string } });
      if (!assignee) {
        return NextResponse.json(
          { error: 'Assigned user not found' },
          { status: 404 }
        );
      }
    }

    // Validate dueDate format
    if (dueDate !== undefined && dueDate !== null && isNaN(new Date(dueDate as string).getTime())) {
      return NextResponse.json(
        { error: 'Invalid dueDate format' },
        { status: 400 }
      );
    }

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

    const updateData: Prisma.TaskUncheckedUpdateInput = {};
    const historyEntries: Array<{ action: string; oldValue: string | null; newValue: string | null }> = [];

    // Track status changes
    if (status !== undefined && status !== currentTask.status) {
      updateData.status = status as string;
      historyEntries.push({
        action: 'status_changed',
        oldValue: currentTask.status,
        newValue: status as string,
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
      updateData.priority = priority as string;
      historyEntries.push({
        action: 'priority_changed',
        oldValue: currentTask.priority,
        newValue: priority as string,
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
        const newAssignee = await db.user.findUnique({ where: { id: assigneeId as string } });
        if (newAssignee) newName = newAssignee.name;
      }

      updateData.assigneeId = (assigneeId as string) || null;
      historyEntries.push({
        action: 'assignee_changed',
        oldValue: oldName,
        newValue: newName,
      });
    }

    // Track due date changes
    if (dueDate !== undefined) {
      const newDueDate = dueDate ? new Date(dueDate as string) : null;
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
    if (title !== undefined) updateData.title = title as string;
    if (description !== undefined) updateData.description = description as string | null;
    if (tags !== undefined) updateData.tags = tags as string | null;

    // Check if there are any updates to apply
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'No valid fields to update' },
        { status: 400 }
      );
    }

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
          userId: (updatedById as string) || null,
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
        if (updatedTask.assigneeId && updatedTask.assigneeId !== (updatedById as string)) {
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      );
    }

    const existingTask = await db.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    // Delete the task (cascade will handle related records)
    await db.task.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json(
      { error: 'Failed to delete task' },
      { status: 500 }
    );
  }
}
