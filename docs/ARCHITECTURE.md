# Architecture Documentation

## Overview

The Agentic Browser Automation system implements a multi-agent orchestration pattern for safe, deterministic browser automation from natural language inputs.

## Core Design Principles

1. **Agent Specialization**: Each agent has a single, well-defined responsibility
2. **Safety First**: All actions validated before execution
3. **Structured Output**: Agents communicate via strongly-typed JSON
4. **Stateless Execution**: No persistent state between requests (POC)
5. **External Browser Runtime**: Vercel serverless + Browserless.io

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      User Interface                         │
│                  (Next.js React Frontend)                   │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP POST
                       ↓
┌─────────────────────────────────────────────────────────────┐
│                   API Route Layer                            │
│                 /api/automate                                │
│                 /api/validate                                │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ↓
┌─────────────────────────────────────────────────────────────┐
│                    Orchestrator                              │
│  • Coordinates agent flow                                    │
│  • Manages retries and errors                                │
│  • Tracks execution metrics                                  │
└──────┬────────────┬────────────┬───────────────────────────┘
       │            │            │
       ↓            ↓            ↓
┌──────────┐ ┌──────────┐ ┌──────────┐
│ Planner  │ │Validator │ │ Executor │
│  Agent   │ │  Agent   │ │  Agent   │
└────┬─────┘ └────┬─────┘ └────┬─────┘
     │            │            │
     ↓            ↓            ↓
┌──────────┐ ┌──────────┐ ┌──────────┐
│ Gemini   │ │  Safety  │ │Browserless│
│   API    │ │  Rules   │ │   .io    │
└──────────┘ └──────────┘ └──────────┘
```

## Agent Details

### PlannerAgent

**Responsibility**: Convert natural language to structured action plans

**Input**: 
```typescript
{
  request: string  // Natural language automation request
}
```

**Output**:
```typescript
{
  actions: Action[],
  risks: string[],
  estimatedTime: number,
  confidence: number
}
```

**Implementation**:
- Uses Gemini Pro with structured JSON output
- Provides available action types in prompt
- Includes safety guidelines in system prompt
- Validates output schema before returning

**Key Features**:
- Action type validation
- Estimated time calculation
- Risk identification
- Plan refinement based on feedback

### ValidatorAgent

**Responsibility**: Enforce safety rules and block dangerous operations

**Input**:
```typescript
{
  plan: Plan  // From PlannerAgent
}
```

**Output**:
```typescript
{
  safe: boolean,
  blockedActions: number[],
  warnings: string[],
  approvedActions: Action[],
  reasons: string[]
}
```

**Safety Rules**:

1. **JavaScript Evaluation**:
   - Block: localStorage, sessionStorage, document.cookie
   - Block: fetch, XMLHttpRequest, eval, Function
   - Block: innerHTML assignment, document.write
   - Max length: 500 characters

2. **Navigation**:
   - Block: file://, javascript:, data:, about:
   - Require: HTTP or HTTPS only
   - Validate: URL format

3. **Type Actions**:
   - Warn: Password fields, credit card inputs
   - Max length: 1000 characters

4. **Wait Actions**:
   - Max timeout: 30 seconds
   - Min timeout: 0 seconds

### ExecutorAgent

**Responsibility**: Execute validated actions via browser runtime

**Input**:
```typescript
{
  actions: Action[]  // From ValidatorAgent
}
```

**Output**:
```typescript
{
  success: boolean,
  completed: number,
  total: number,
  logs: ExecutionLog[],
  screenshots: string[],
  finalState: any,
  error?: string
}
```

**Action Mapping**:

| Action Type | Browserless.io Method | Wait After |
|-------------|----------------------|------------|
| navigate    | navigate()           | 2000ms     |
| click       | click()              | 500ms      |
| type        | type()               | 300ms      |
| select      | select()             | 300ms      |
| wait        | wait()               | N/A        |
| screenshot  | screenshot()         | N/A        |
| scroll      | scroll()             | 300ms      |
| evaluate    | evaluate()           | N/A        |

**Error Handling**:
- Stop on first error (fail-fast)
- Capture error details in logs
- Return partial execution results
- Cleanup browser session

## Orchestrator Flow

```
START
  │
  ↓
Generate Plan (PlannerAgent)
  │
  ↓
Validate Plan (ValidatorAgent)
  │
  ├─→ UNSAFE → Retry with feedback? ─→ Yes → [Loop back]
  │                                    └→ No → FAIL
  ↓
Execute Plan (ExecutorAgent)
  │
  ↓
Capture Results
  │
  ↓
Cleanup Session
  │
  ↓
RETURN Response
```

## Data Flow

### Action Primitive

```typescript
{
  type: ActionType,
  target?: string,    // Selector, URL, or JavaScript
  value?: string,     // Text input, wait duration, etc.
  timeout?: number,   // Action-specific timeout
  metadata?: object   // Additional parameters
}
```

### Execution Log

```typescript
{
  action: ActionType,
  status: 'success' | 'error' | 'skipped',
  timestamp: number,
  duration?: number,
  error?: string,
  result?: any
}
```

## External Dependencies

### Browserless.io

**Why**: Vercel serverless cannot run Chrome/Puppeteer directly

**Features Used**:
- Session management
- CDP commands (navigate, click, type)
- Screenshot capture
- JavaScript evaluation
- Network request tracking

**Limitations**:
- API rate limits (500 sessions/month free tier)
- 30-second default timeout
- No persistent sessions across requests

### Gemini Pro

**Why**: Superior JSON structured output for plan generation

**Configuration**:
- Temperature: 0.1 (deterministic)
- Top K: 1 (most likely token)
- Max tokens: 2048

**Fallback**: If parsing fails, extract JSON from markdown code blocks

## State Management

Current POC uses **stateless execution**:
- No state stored between requests
- Each automation is independent
- Browser session created and destroyed per request

Future enhancement: Add Vercel KV for:
- Execution history
- Session persistence
- User preferences
- Rate limiting

## Security Considerations

1. **Input Validation**:
   - Validate all user inputs
   - Sanitize URLs and selectors
   - Limit string lengths

2. **API Key Protection**:
   - Never expose in client code
   - Use environment variables
   - Rotate keys periodically

3. **Execution Isolation**:
   - Each request uses separate browser session
   - No cross-request data leakage
   - Automatic session cleanup

4. **Rate Limiting** (Future):
   - Per-IP request limits
   - Per-API-key quota tracking
   - Exponential backoff

## Performance Characteristics

**Cold Start** (Vercel):
- First request: ~3-5 seconds
- Subsequent requests: ~1-2 seconds

**Execution Time**:
- Simple navigation: 2-3 seconds
- Form filling: 4-6 seconds
- Complex automation: 10-15 seconds

**Bottlenecks**:
1. Gemini API latency (~500-1500ms)
2. Browserless.io browser startup (~1000ms)
3. Network latency for page loads

**Optimization Strategies**:
- Parallel agent initialization
- Plan caching for repeated requests
- Connection pooling for Browserless.io

## Scalability

**Current Limits**:
- Browserless.io: 500 sessions/month (free)
- Vercel: 100GB-seconds/month (hobby)
- Gemini: 60 requests/minute

**Scaling Path**:
1. Upgrade Browserless.io plan (paid)
2. Self-host Puppeteer on Railway/Render
3. Add Redis caching layer
4. Implement request queuing

## Testing Strategy

1. **Unit Tests**:
   - Agent logic in isolation
   - Validation rules
   - Action mapping

2. **Integration Tests**:
   - Full orchestrator flow
   - Mock external APIs
   - Error scenarios

3. **E2E Tests**:
   - Real browser automation
   - Screenshot comparison
   - Performance benchmarks

## Future Enhancements

1. **State Persistence**: Vercel KV integration
2. **Session Reuse**: Keep browser sessions alive
3. **Parallel Execution**: Run independent actions concurrently
4. **Smart Retry**: Modify selectors on failure
5. **Visual Regression**: Compare screenshots
6. **Custom Agents**: User-defined validation rules
7. **Webhook Support**: Async notifications
8. **Audit Logging**: Track all executions
