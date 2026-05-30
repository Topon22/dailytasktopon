import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';

const VALID_PRIORITIES = ['urgent', 'high', 'medium', 'low'] as const;
const VALID_STATUSES = ['pending', 'in_progress', 'review', 'completed', 'archived'] as const;
const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;
const DEFAULT_PAGE = 1;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const assigneeId = searchParams.get('assigneeId');
    const search = searchParams.get('search');
    const rawPage = parseInt(searchParams.get('page') || String(DEFAULT_PAGE), 10);
    const rawLimit = parseInt(searchParams.get('limit') || String(DEFAULT_LIMIT), 10);

    // Validate page and limit
    const page = Number.isNaN(rawPage) || rawPage < 1 ? DEFAULT_PAGE : rawPage;
    const limit = Number.isNaN(rawLimit) || rawLimit < 1 ? DEFAULT_LIMIT : Math.min(rawLimit, MAX_LIMIT);

    // Validate filter values
    if (status && !VALID_STATUSES.includes(status as typeof VALID_STATUSES[number])) {
      return NextResponse.json(
        { error: `Invalid status filter. Must be one of: ${VALID_STATUSES.join(', ')}` },
        { status: 400 }
      );
    }
    if (priority && !VALID_PRIORITIES.includes(priority as typeof VALID_PRIORITIES[number])) {
      return NextResponse.json(
        { error: `Invalid priority filter. Must be one of: ${VALID_PRIORITIES.join(', ')}` },
        { status: 400 }
      );
    }

    const where: Prisma.TaskWhereInput = {};

    if (status) {
      where.status = status;
    }
    if (priority) {
      where.priority = priority;
    }
    if (assigneeId) {
      where.assigneeId = assigneeId;
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { sourceEmailSubject: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      db.task.findMany({
        where,
        include: {
          assignee: {
            select: { id: true, name: true, email: true, role: true, avatarUrl: true },
          },
          account: {
            select: { id: true, emailAddress: true, provider: true, status: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      db.task.count({ where }),
    ]);

    return NextResponse.json({
      tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    const { title, description, priority, assigneeId, dueDate, accountId, tags, createdById } = body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json(
        { error: 'Title is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    // Validate priority
    if (priority && !VALID_PRIORITIES.includes(priority as typeof VALID_PRIORITIES[number])) {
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

    // Validate accountId references existing email account
    if (accountId) {
      const account = await db.emailAccount.findUnique({ where: { id: accountId as string } });
      if (!account) {
        return NextResponse.json(
          { error: 'Email account not found' },
          { status: 404 }
        );
      }
    }

    // Validate createdById references existing user
    if (createdById) {
      const creator = await db.user.findUnique({ where: { id: createdById as string } });
      if (!creator) {
        return NextResponse.json(
          { error: 'Creator user not found' },
          { status: 404 }
        );
      }
    }

    // Validate dueDate format
    if (dueDate && isNaN(new Date(dueDate as string).getTime())) {
      return NextResponse.json(
        { error: 'Invalid dueDate format' },
        { status: 400 }
      );
    }

    const taskData: Prisma.TaskUncheckedCreateInput = {
      title: (title as string).trim(),
      description: (description as string) || null,
      priority: (priority as string) || 'medium',
      status: 'pending',
      assigneeId: (assigneeId as string) || null,
      createdById: (createdById as string) || null,
      accountId: (accountId as string) || null,
      dueDate: dueDate ? new Date(dueDate as string) : null,
      tags: (tags as string) || null,
      extractionMethod: 'manual',
    };

    const task = await db.task.create({
      data: taskData,
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true, avatarUrl: true },
        },
        account: {
          select: { id: true, emailAddress: true, provider: true, status: true },
        },
      },
    });

    // Create task history entry
    await db.taskHistory.create({
      data: {
        taskId: task.id,
        userId: (createdById as string) || null,
        action: 'created',
        newValue: 'pending',
      },
    });

    // Create notification if task is assigned
    if (assigneeId) {
      await db.notification.create({
        data: {
          userId: assigneeId as string,
          taskId: task.id,
          type: 'task_assigned',
          title: 'New Task Assigned',
          message: `You have been assigned: ${title}`,
          channel: 'in_app',
        },
      });
    }

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    );
  }
}
