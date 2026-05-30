import ZAI from 'z-ai-web-dev-sdk';
import { NextResponse } from 'next/server';

// --- Types ---

type TimeSlot = 'morning' | 'midday' | 'evening';
type Category = 'Skill Development' | 'Networking' | 'Strategy' | 'Health' | 'Review';
type Priority = 'high' | 'medium' | 'low';

interface DailyTask {
  id: string;
  title: string;
  description: string;
  category: Category;
  duration: number; // minutes
  priority: Priority;
  timeSlot: TimeSlot;
}

interface DailyTasksResponse {
  date: string;
  person: string;
  title: string;
  tasks: DailyTask[];
  generatedAt: string;
}

// --- In-Memory Cache (1-hour TTL) ---

interface CacheEntry {
  data: DailyTasksResponse;
  timestamp: number;
}

let cachedEntry: CacheEntry | null = null;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

function isCacheValid(): boolean {
  if (!cachedEntry) return false;
  return Date.now() - cachedEntry.timestamp < CACHE_TTL_MS;
}

// --- System & User Prompts ---

const SYSTEM_PROMPT = `You are a career coach AI specializing in growth strategy, CRM architecture, and digital marketing. You generate personalized, actionable daily task plans for professionals.

You MUST return ONLY valid JSON — no markdown, no code fences, no commentary outside the JSON object.

The JSON structure must be exactly:
{
  "tasks": [
    {
      "id": "task-1",
      "title": "string",
      "description": "string (1-2 sentences with specific action)",
      "category": "Skill Development" | "Networking" | "Strategy" | "Health" | "Review",
      "duration": number (minutes, 15-120),
      "priority": "high" | "medium" | "low",
      "timeSlot": "morning" | "midday" | "evening"
    }
  ]
}

Rules:
- Generate 10-12 tasks total
- Morning: 3-4 tasks (deep focus, strategy, skill building)
- Midday: 4-5 tasks (execution, networking, operational)
- Evening: 3-4 tasks (review, health, planning)
- Each task must be SPECIFIC to the person's career context — no generic advice
- Include at least 1 Health task (exercise, mindfulness, break)
- Include at least 1 Networking task
- Include at least 1 Review/Reflection task
- Mix priorities realistically (3-4 high, 4-5 medium, 2-3 low)
- Duration should be realistic (15-120 minutes)
- IDs should be "task-1" through "task-N"`;

const USER_PROMPT = `Generate a personalized daily career task plan for:

Name: Topon Mohonto
Title: Growth Strategist & CRM Architect
Experience: 7+ years in digital marketing, CRM, and automation
Achievements: Generated $10M+ revenue, built 500+ automation pipelines
Core Skills: GoHighLevel, HubSpot, Zapier, Make.com, Meta Ads, Google Ads, AI & No-Code, Vibe Coding, SEO, GA4, Looker Studio
Current Role: Director of Operations at VSUAL Digital Media
Career Goal: Continue growing as a growth strategist and CRM architect leader

Make the tasks highly specific to Topon's expertise — e.g., building GHL pipelines, optimizing HubSpot workflows, setting up Make.com automations, analyzing GA4 data in Looker Studio, experimenting with AI-powered growth tactics, managing ad campaigns, refining SEO strategies, or networking with SaaS/marketing leaders.

Return ONLY valid JSON.`;

// --- GET Handler ---

export async function GET() {
  try {
    // Return cached data if still valid
    if (isCacheValid() && cachedEntry) {
      return NextResponse.json(cachedEntry.data);
    }

    // Generate fresh tasks from LLM
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: SYSTEM_PROMPT },
        { role: 'user', content: USER_PROMPT },
      ],
      thinking: { type: 'disabled' },
    });

    // Extract the text content from the completion response
    const rawContent =
      completion?.choices?.[0]?.message?.content ??
      completion?.content ??
      '';

    // Strip markdown code fences if the model wrapped them
    const sanitized = String(rawContent)
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let parsed: { tasks: DailyTask[] };

    try {
      parsed = JSON.parse(sanitized);
    } catch {
      console.error('[daily-tasks] Failed to parse LLM response:', sanitized.slice(0, 500));
      return NextResponse.json(
        { error: 'Failed to parse generated tasks' },
        { status: 502 }
      );
    }

    // Validate minimum structure
    if (!Array.isArray(parsed.tasks) || parsed.tasks.length === 0) {
      console.error('[daily-tasks] LLM returned empty or invalid tasks array');
      return NextResponse.json(
        { error: 'Generated tasks were empty or invalid' },
        { status: 502 }
      );
    }

    // Build the final response
    const responseData: DailyTasksResponse = {
      date: new Date().toISOString().split('T')[0],
      person: 'Topon Mohonto',
      title: 'Growth Strategist & CRM Architect',
      tasks: parsed.tasks.map((task: DailyTask, index: number) => ({
        id: task.id || `task-${index + 1}`,
        title: task.title || 'Untitled Task',
        description: task.description || '',
        category: task.category || 'Strategy',
        duration: typeof task.duration === 'number' ? task.duration : 30,
        priority: task.priority || 'medium',
        timeSlot: task.timeSlot || 'morning',
      })),
      generatedAt: new Date().toISOString(),
    };

    // Update cache
    cachedEntry = {
      data: responseData,
      timestamp: Date.now(),
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('[daily-tasks] Error generating tasks:', error);
    return NextResponse.json(
      { error: 'Failed to generate daily tasks' },
      { status: 500 }
    );
  }
}
