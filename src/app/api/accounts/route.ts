import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const accounts = await db.emailAccount.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
        _count: {
          select: { tasks: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedAccounts = accounts.map((account) => ({
      id: account.id,
      emailAddress: account.emailAddress,
      provider: account.provider,
      isActive: account.isActive,
      status: account.status,
      pollingInterval: account.pollingInterval,
      lastSyncAt: account.lastSyncAt,
      errorMessage: account.errorMessage,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      user: account.user,
      taskCount: account._count.tasks,
    }));

    return NextResponse.json(formattedAccounts);
  } catch (error) {
    console.error('Error fetching accounts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch email accounts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, provider, pollingInterval, userId } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email address is required' },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if email account already exists
    const existingAccount = await db.emailAccount.findFirst({
      where: { emailAddress: email },
    });
    if (existingAccount) {
      return NextResponse.json(
        { error: 'Email account already exists' },
        { status: 400 }
      );
    }

    const account = await db.emailAccount.create({
      data: {
        userId,
        emailAddress: email,
        provider: provider || 'gmail',
        pollingInterval: pollingInterval || 15,
        isActive: true,
        status: 'active',
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
        _count: {
          select: { tasks: true },
        },
      },
    });

    return NextResponse.json({
      id: account.id,
      emailAddress: account.emailAddress,
      provider: account.provider,
      isActive: account.isActive,
      status: account.status,
      pollingInterval: account.pollingInterval,
      lastSyncAt: account.lastSyncAt,
      errorMessage: account.errorMessage,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      user: account.user,
      taskCount: account._count.tasks,
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating email account:', error);
    return NextResponse.json(
      { error: 'Failed to create email account' },
      { status: 500 }
    );
  }
}
