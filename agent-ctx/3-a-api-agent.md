# Task 3-a: Daily Tasks API Route

## Agent: API Agent

## Task
Create `/api/daily-tasks` route using z-ai-web-dev-sdk LLM to generate personalized daily career tasks for Topon Mohonto.

## Implementation Details

### File Created
- `/home/z/my-project/src/app/api/daily-tasks/route.ts`

### Architecture
1. **Types**: `TimeSlot`, `Category`, `Priority`, `DailyTask`, `DailyTasksResponse`, `CacheEntry`
2. **Cache**: In-memory with 1-hour TTL (`cachedEntry` + `isCacheValid()`)
3. **System Prompt**: Instructs AI to return ONLY valid JSON with 10-12 tasks across morning/midday/evening
4. **User Prompt**: Contains Topon Mohonto's full resume context (name, title, 7+ years, $10M+ revenue, 500+ pipelines, all skills, current role, career goal)
5. **GET Handler Flow**: Check cache → Call ZAI LLM → Parse JSON → Validate → Normalize fields → Cache result → Return response

### Error Handling
- JSON parse failure → 502 with descriptive error
- Empty/invalid tasks array → 502
- General exceptions → 500
- Markdown code fence stripping for resilient parsing
- Field normalization with sensible defaults

### Test Results
- First request: ~15s (LLM generation), returned 12 personalized tasks
- Tasks span morning (4), midday (5), evening (3) slots
- Categories include Skill Development, Strategy, Health, Networking, Review
- Second request: Instant cache hit (same `generatedAt` timestamp)
- ESLint: Passes clean

## Output Format
```json
{
  "date": "2026-05-30",
  "person": "Topon Mohonto",
  "title": "Growth Strategist & CRM Architect",
  "tasks": [
    {
      "id": "task-1",
      "title": "...",
      "description": "...",
      "category": "Skill Development | Networking | Strategy | Health | Review",
      "duration": 60,
      "priority": "high | medium | low",
      "timeSlot": "morning | midday | evening"
    }
  ],
  "generatedAt": "2026-05-30T03:04:54.833Z"
}
```
