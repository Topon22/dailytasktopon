import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrowStart = new Date(todayStart.getTime() + 86400000);

    // Total open tasks (pending, in_progress, review)
    const totalOpen = await db.task.count({
      where: { status: { in: ['pending', 'in_progress', 'review'] } },
    });

    // Tasks due today (not completed/archived)
    const dueToday = await db.task.count({
      where: {
        dueDate: {
          gte: todayStart,
          lt: tomorrowStart,
        },
        status: { notIn: ['completed', 'archived'] },
      },
    });

    // Overdue tasks (due date in the past, not completed/archived)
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
        completedAt: { not: null },
      },
      select: {
        createdAt: true,
        completedAt: true,
      },
    });

    let avgResolutionDays = 0;
    if (completedTasks.length > 0) {
      const totalHours = completedTasks.reduce((sum, task) => {
        if (task.completedAt && task.createdAt) {
          return sum + (task.completedAt.getTime() - task.createdAt.getTime()) / 3600000;
        }
        return sum;
      }, 0);
      avgResolutionDays = Math.round((totalHours / completedTasks.length / 24) * 10) / 10;
    }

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

    const tasksByAssignee = await Promise.all(
      assigneeCounts
        .filter(a => a.assigneeId)
        .map(async (a) => {
          const user = a.assigneeId ? await db.user.findUnique({ where: { id: a.assigneeId } }) : null;
          return {
            name: user?.name || 'Unassigned',
            count: a._count.assigneeId,
          };
        })
    );

    // Tasks over time (last 30 days) — OPTIMIZED: fetch all tasks in range, then group in JS
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);

    const [createdTasks, completedTasksInRange] = await Promise.all([
      db.task.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true },
      }),
      db.task.findMany({
        where: { completedAt: { gte: thirtyDaysAgo } },
        select: { completedAt: true },
      }),
    ]);

    // Group by day in JavaScript instead of 60 individual DB queries
    const tasksOverTime = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 86400000);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(dayStart.getTime() + 86400000);

      const created = createdTasks.filter(t => t.createdAt >= dayStart && t.createdAt < dayEnd).length;
      const completed = completedTasksInRange.filter(t => t.completedAt && t.completedAt >= dayStart && t.completedAt < dayEnd).length;

      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const dateStr = `${monthNames[date.getMonth()]} ${String(date.getDate()).padStart(2, '0')}`;

      tasksOverTime.push({ date: dateStr, created, completed });
    }

    return NextResponse.json({
      totalOpen,
      dueToday,
      overdue,
      avgResolutionDays,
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
