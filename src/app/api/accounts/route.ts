import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

const VALID_PROVIDERS = ['gmail', 'outlook', 'imap'] as const;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    const { email, provider, pollingInterval, userId } = body;

    if (!email || typeof email !== 'string' || email.trim().length === 0) {
      return NextResponse.json(
        { error: 'Email address is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email as string)) {
      return NextResponse.json(
        { error: 'Invalid email address format' },
        { status: 400 }
      );
    }

    if (!userId || typeof userId !== 'string') {
      return NextResponse.json(
        { error: 'User ID is required and must be a string' },
        { status: 400 }
      );
    }

    // Validate provider
    if (provider && !VALID_PROVIDERS.includes(provider as typeof VALID_PROVIDERS[number])) {
      return NextResponse.json(
        { error: `Invalid provider. Must be one of: ${VALID_PROVIDERS.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate pollingInterval
    if (pollingInterval !== undefined) {
      const interval = Number(pollingInterval);
      if (!Number.isInteger(interval) || interval < 1) {
        return NextResponse.json(
          { error: 'Polling interval must be a positive integer' },
          { status: 400 }
        );
      }
    }

    // Check if user exists
    const user = await db.user.findUnique({ where: { id: userId as string } });
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if email account already exists
    const existingAccount = await db.emailAccount.findFirst({
      where: { emailAddress: (email as string).trim() },
    });
    if (existingAccount) {
      return NextResponse.json(
        { error: 'Email account already exists' },
        { status: 400 }
      );
    }

    const account = await db.emailAccount.create({
      data: {
        userId: userId as string,
        emailAddress: (email as string).trim(),
        provider: (provider as string) || 'gmail',
        pollingInterval: (pollingInterval as number) || 15,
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
