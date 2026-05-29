import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);

    // Total open tasks (pending, in_progress, review)
    const totalOpen = await db.task.count({
      where: { status: { in: ['pending', 'in_progress', 'review'] } },
    });

    // Tasks due today
    const dueToday = await db.task.count({
      where: {
        dueDate: {
          gte: todayStart,
          lt: new Date(todayStart.getTime() + 86400000),
        },
        status: { notIn: ['completed', 'archived'] },
      },
    });

    // Overdue tasks
    const overdue = await db.task.count({
      where: {
        dueDate: { lt: now },
        status: { notIn: ['completed', 'archived'] },
      },
    });

    // Average resolution time (completed tasks with completedAt)
    const completedTasks = await db.task.findMany({
      where: {
        status: 'completed',
        NOT: { completedAt: null },
      },
      select: {
        createdAt: true,
        completedAt: true,
      },
    });

    let avgResolutionHours = 0;
    if (completedTasks.length > 0) {
      const totalHours = completedTasks.reduce((sum, task) => {
        if (task.completedAt && task.createdAt) {
          return sum + (task.completedAt.getTime() - task.createdAt.getTime()) / 3600000;
        }
        return sum;
      }, 0);
      avgResolutionHours = totalHours / completedTasks.length;
    }
    const avgResolutionDays = avgResolutionHours / 24;

    // Tasks by status
    const statusCounts = await db.task.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    const tasksByStatus = statusCounts.map((s) => ({
      status: s.status,
      count: s._count.status,
    }));

    // Tasks by assignee
    const assigneeCounts = await db.task.groupBy({
      by: ['assigneeId'],
      _count: { assigneeId: true },
    });

    const assigneeIds = assigneeCounts
      .map((a) => a.assigneeId)
      .filter((id): id is string => id !== null);

    const assignees = await db.user.findMany({
      where: { id: { in: assigneeIds } },
      select: { id: true, name: true },
    });

    const tasksByAssignee = assigneeCounts.map((a) => {
      const assignee = assignees.find((u) => u.id === a.assigneeId);
      return {
        assigneeId: a.assigneeId,
        name: a.assigneeId ? (assignee?.name || 'Unknown') : 'Unassigned',
        count: a._count.assigneeId,
      };
    });

    // Tasks over time (last 30 days)
    const tasksCreated = await db.task.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true },
    });

    const tasksCompleted = await db.task.findMany({
      where: {
        status: 'completed',
        completedAt: { gte: thirtyDaysAgo },
      },
      select: { completedAt: true },
    });

    // Build daily counts
    const tasksOverTime: Array<{ date: string; created: number; completed: number }> = [];
    for (let i = 0; i < 30; i++) {
      const dayStart = new Date(thirtyDaysAgo.getTime() + i * 86400000);
      const dayEnd = new Date(dayStart.getTime() + 86400000);

      const createdOnDay = tasksCreated.filter(
        (t) => t.createdAt >= dayStart && t.createdAt < dayEnd
      ).length;

      const completedOnDay = tasksCompleted.filter(
        (t) => t.completedAt && t.completedAt >= dayStart && t.completedAt < dayEnd
      ).length;

      tasksOverTime.push({
        date: dayStart.toISOString().split('T')[0],
        created: createdOnDay,
        completed: completedOnDay,
      });
    }

    return NextResponse.json({
      totalOpen,
      dueToday,
      overdue,
      avgResolutionDays: Math.round(avgResolutionDays * 10) / 10,
      tasksByStatus,
      tasksByAssignee,
      tasksOverTime,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
