import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const assigneeId = searchParams.get('assigneeId');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const where: Record<string, unknown> = {};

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
    const body = await request.json();
    const { title, description, priority, assigneeId, dueDate, accountId, tags, createdById } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    const taskData: Record<string, unknown> = {
      title,
      description: description || null,
      priority: priority || 'medium',
      status: 'pending',
      assigneeId: assigneeId || null,
      createdById: createdById || null,
      accountId: accountId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      tags: tags || null,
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
        userId: createdById || null,
        action: 'created',
        newValue: 'pending',
      },
    });

    // Create notification if task is assigned
    if (assigneeId) {
      await db.notification.create({
        data: {
          userId: assigneeId,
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
