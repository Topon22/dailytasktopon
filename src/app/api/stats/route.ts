import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrowStart = new Date(todayStart.getTime() + 86400000);

    // Total tasks
    const totalTasks = await db.task.count();

    // Open tasks (pending, in_progress, review)
    const openTasks = await db.task.count({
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

    let avgResolutionTime = 0;
    if (completedTasks.length > 0) {
      const totalHours = completedTasks.reduce((sum, task) => {
        if (task.completedAt && task.createdAt) {
          return sum + (task.completedAt.getTime() - task.createdAt.getTime()) / 3600000;
        }
        return sum;
      }, 0);
      avgResolutionTime = Math.round((totalHours / completedTasks.length / 24) * 10) / 10;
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

    // Tasks by priority
    const priorityCounts = await db.task.groupBy({
      by: ['priority'],
      _count: { priority: true },
    });

    const tasksByPriority = priorityCounts.map((p) => ({
      priority: p.priority,
      count: p._count.priority,
    }));

    // Recent activity (last 10 history entries)
    const recentActivity = await db.taskHistory.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
        task: {
          select: { id: true, title: true, status: true, priority: true },
        },
      },
    });

    return NextResponse.json({
      totalTasks,
      openTasks,
      dueToday,
      overdue,
      avgResolutionTime,
      tasksByStatus,
      tasksByPriority,
      recentActivity,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
