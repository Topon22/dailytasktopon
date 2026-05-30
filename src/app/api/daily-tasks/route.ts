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
  source: 'ai' | 'fallback';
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

// --- Fallback Data (used when LLM fails) ---

const FALLBACK_TASKS: DailyTask[] = [
  // Morning - Deep focus & strategy
  { id: 'task-1', title: 'Optimize GoHighLevel Pipeline', description: 'Review and refine the lead scoring workflow in GHL — adjust trigger conditions for better lead qualification accuracy.', category: 'Strategy', duration: 45, priority: 'high', timeSlot: 'morning' },
  { id: 'task-2', title: 'Master Advanced Make.com Scenarios', description: 'Deep dive into Make.com error handling and routing modules — build a resilient multi-step scenario with fallback paths.', category: 'Skill Development', duration: 30, priority: 'medium', timeSlot: 'morning' },
  { id: 'task-3', title: 'Review GA4 Attribution Models', description: 'Analyze the data-driven attribution model in GA4 and compare with last-click — prepare insights report for marketing optimization.', category: 'Review', duration: 30, priority: 'high', timeSlot: 'morning' },
  { id: 'task-4', title: 'Plan Q3 Growth Experiments', description: 'Design 3 A/B test hypotheses for landing page optimization based on current conversion data and user behavior patterns.', category: 'Strategy', duration: 25, priority: 'medium', timeSlot: 'morning' },

  // Midday - Execution & networking
  { id: 'task-5', title: 'Build HubSpot Workflow Automation', description: 'Create an automated lead nurturing sequence in HubSpot — 5-email drip campaign triggered by form submissions with personalization tokens.', category: 'Strategy', duration: 60, priority: 'high', timeSlot: 'midday' },
  { id: 'task-6', title: 'Connect with SaaS Growth Leaders', description: 'Reach out to 2 industry peers on LinkedIn — share a relevant insight and propose a 15-min knowledge exchange call.', category: 'Networking', duration: 20, priority: 'medium', timeSlot: 'midday' },
  { id: 'task-7', title: 'Analyze Meta Ads Performance', description: 'Pull this week\'s Meta Ads data — identify top-performing ad sets, calculate ROAS, and reallocate budget to winning creatives.', category: 'Review', duration: 35, priority: 'high', timeSlot: 'midday' },
  { id: 'task-8', title: 'Implement Zapier Webhook Integration', description: 'Set up a Zapier webhook to sync new CRM contacts with the email marketing platform — test with sample data and verify field mapping.', category: 'Skill Development', duration: 40, priority: 'medium', timeSlot: 'midday' },
  { id: 'task-9', title: 'Draft LinkedIn Thought Leadership Post', description: 'Write a data-backed post about AI-powered growth strategies — include a case study metric and a call-to-action for engagement.', category: 'Networking', duration: 20, priority: 'low', timeSlot: 'midday' },

  // Evening - Review & recharge
  { id: 'task-10', title: 'Review Daily KPIs in Looker Studio', description: 'Check the real-time marketing dashboard — track CAC, conversion rates, and pipeline velocity against weekly targets.', category: 'Review', duration: 20, priority: 'high', timeSlot: 'evening' },
  { id: 'task-11', title: 'Mindfulness & Strategic Reflection', description: 'Spend 15 minutes reflecting on today\'s wins and challenges — journal one key insight and identify tomorrow\'s top priority.', category: 'Health', duration: 15, priority: 'medium', timeSlot: 'evening' },
  { id: 'task-12', title: 'Study Prompt Engineering Patterns', description: 'Review advanced prompt patterns for marketing use cases — practice chain-of-thought prompting for ad copy generation.', category: 'Skill Development', duration: 30, priority: 'low', timeSlot: 'evening' },
];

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

    // Try to generate fresh tasks from LLM
    try {
      const zai = await ZAI.create();
      const completion = await zai.chat.completions.create({
        messages: [
          { role: 'user', content: SYSTEM_PROMPT + '\n\n' + USER_PROMPT },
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
        console.error('[daily-tasks] Failed to parse LLM response, using fallback');
        return NextResponse.json(createFallbackResponse());
      }

      // Validate minimum structure
      if (!Array.isArray(parsed.tasks) || parsed.tasks.length === 0) {
        console.error('[daily-tasks] LLM returned empty or invalid tasks array, using fallback');
        return NextResponse.json(createFallbackResponse());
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
        source: 'ai',
      };

      // Update cache
      cachedEntry = {
        data: responseData,
        timestamp: Date.now(),
      };

      return NextResponse.json(responseData);
    } catch (llmError) {
      console.error('[daily-tasks] LLM error, using fallback:', llmError);
      return NextResponse.json(createFallbackResponse());
    }
  } catch (error) {
    console.error('[daily-tasks] Error generating tasks:', error);
    return NextResponse.json(createFallbackResponse());
  }
}

function createFallbackResponse(): DailyTasksResponse {
  return {
    date: new Date().toISOString().split('T')[0],
    person: 'Topon Mohonto',
    title: 'Growth Strategist & CRM Architect',
    tasks: FALLBACK_TASKS,
    generatedAt: new Date().toISOString(),
    source: 'fallback',
  };
}
