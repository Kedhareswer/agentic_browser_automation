# API Documentation

## Base URL

- **Development**: `http://localhost:3000`
- **Production**: `https://your-app.vercel.app`

## Authentication

Currently no authentication required for POC. Production deployments should implement:
- API key authentication
- Rate limiting
- IP whitelisting

---

## Endpoints

### POST /api/automate

Execute a browser automation from natural language.

#### Request

```http
POST /api/automate
Content-Type: application/json

{
  "request": "Navigate to https://example.com and take a screenshot",
  "options": {
    "maxRetries": 2,
    "timeout": 30000,
    "captureScreenshots": true
  }
}
```

#### Request Parameters

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `request` | string | Yes | - | Natural language automation description |
| `options.maxRetries` | number | No | 2 | Number of retry attempts if plan is unsafe |
| `options.timeout` | number | No | 30000 | Timeout in milliseconds per action |
| `options.captureScreenshots` | boolean | No | true | Whether to capture screenshots |

#### Response (Success)

```json
{
  "success": true,
  "plan": {
    "actions": [
      {
        "type": "navigate",
        "target": "https://example.com",
        "value": null,
        "timeout": null
      },
      {
        "type": "screenshot",
        "target": null,
        "value": null
      }
    ],
    "risks": [
      "Page may fail to load if network is slow"
    ],
    "estimatedTime": 4,
    "confidence": 0.95
  },
  "validation": {
    "safe": true,
    "blockedActions": [],
    "warnings": [],
    "approvedActions": [...],
    "reasons": []
  },
  "execution": {
    "success": true,
    "completed": 2,
    "total": 2,
    "logs": [
      {
        "action": "navigate",
        "status": "success",
        "timestamp": 1702345678901,
        "duration": 2341
      },
      {
        "action": "screenshot",
        "status": "success",
        "timestamp": 1702345681242,
        "duration": 456,
        "result": "data:image/png;base64,..."
      }
    ],
    "screenshots": [
      "data:image/png;base64,iVBORw0KG..."
    ],
    "finalState": {
      "title": "Example Domain",
      "url": "https://example.com",
      "timestamp": "2024-12-11T15:41:21.698Z"
    }
  },
  "duration": 5432
}
```

#### Response (Failure)

```json
{
  "success": false,
  "plan": {...},
  "validation": {
    "safe": false,
    "blockedActions": [2],
    "warnings": [],
    "approvedActions": [...],
    "reasons": [
      "Step 2: JavaScript contains dangerous pattern: document.cookie"
    ]
  },
  "execution": {
    "success": false,
    "completed": 0,
    "total": 0,
    "logs": [],
    "screenshots": [],
    "error": "Could not create a safe plan after retries"
  },
  "duration": 1234
}
```

#### Status Codes

| Code | Description |
|------|-------------|
| 200 | Success (even if automation partially failed) |
| 400 | Bad request (missing/invalid parameters) |
| 405 | Method not allowed (not POST) |
| 500 | Server error |

---

### POST /api/validate

Validate an automation plan without executing it.

#### Request

```http
POST /api/validate
Content-Type: application/json

{
  "request": "Navigate to javascript:alert('xss')"
}
```

#### Response

```json
{
  "plan": {
    "actions": [
      {
        "type": "navigate",
        "target": "javascript:alert('xss')"
      }
    ],
    "risks": [...],
    "estimatedTime": 2,
    "confidence": 0.8
  },
  "validation": {
    "safe": false,
    "blockedActions": [0],
    "warnings": [],
    "approvedActions": [],
    "reasons": [
      "Step 0: URL scheme not allowed: javascript:"
    ]
  },
  "report": "=== Validation Report ===\nStatus: ✗ UNSAFE\n..."
}
```

---

## Action Types

### navigate

Navigate to a URL.

```json
{
  "type": "navigate",
  "target": "https://example.com",
  "timeout": 5000
}
```

### click

Click an element by CSS selector.

```json
{
  "type": "click",
  "target": "button.submit",
  "timeout": 1000
}
```

### type

Type text into an input field.

```json
{
  "type": "type",
  "target": "input[name='email']",
  "value": "user@example.com"
}
```

### select

Select option from dropdown.

```json
{
  "type": "select",
  "target": "select#country",
  "value": "USA"
}
```

### wait

Wait for specified milliseconds.

```json
{
  "type": "wait",
  "value": "2000"
}
```

### screenshot

Capture a screenshot.

```json
{
  "type": "screenshot",
  "metadata": {
    "fullPage": true,
    "type": "png"
  }
}
```

### scroll

Scroll the page.

```json
{
  "type": "scroll",
  "value": "down"
}
```

Values: `"up"`, `"down"`, `"top"`, `"bottom"`

### evaluate

Execute JavaScript (use sparingly).

```json
{
  "type": "evaluate",
  "target": "document.title"
}
```

---

## Error Handling

### Common Errors

#### Missing API Keys

```json
{
  "error": "Missing API keys",
  "details": {
    "gemini": false,
    "browserless": true
  }
}
```

**Solution**: Set `GEMINI_API_KEY` and `BROWSERLESS_API_KEY` in environment variables.

#### Invalid Request

```json
{
  "error": "Invalid request: \"request\" field is required"
}
```

**Solution**: Ensure request body contains `{ "request": "..." }`.

#### Unsafe Plan

```json
{
  "success": false,
  "execution": {
    "error": "Could not create a safe plan after retries"
  }
}
```

**Solution**: Modify request to avoid dangerous operations (localStorage, cookies, etc.).

#### Browser Timeout

```json
{
  "execution": {
    "error": "Failed at step 1 (click): Timeout waiting for selector"
  }
}
```

**Solution**: 
- Increase timeout in options
- Verify selector is correct
- Add wait before click

---

## Rate Limits

### Development

No rate limits in local development.

### Production

Limits depend on external services:

**Browserless.io**:
- Free tier: 500 sessions/month
- Paid: 5000+ sessions/month

**Gemini API**:
- Free tier: 60 requests/minute
- Check quota at: https://makersuite.google.com/

**Recommended**: Implement request queuing and caching for high-traffic scenarios.

---

## Examples

### Example 1: Form Automation

```javascript
const response = await fetch('/api/automate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    request: `
      Go to https://httpbin.org/forms/post
      Fill in custname with "John Doe"
      Fill in custtel with "555-1234"
      Fill in custemail with "john@example.com"
      Click the submit button
    `
  })
});

const result = await response.json();
console.log(result.execution.logs);
```

### Example 2: Web Scraping

```javascript
const response = await fetch('/api/automate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    request: `
      Navigate to https://news.ycombinator.com
      Wait 2 seconds
      Take a screenshot
      Evaluate: document.querySelectorAll('.titleline > a')[0].textContent
    `
  })
});
```

### Example 3: Multi-Step Flow

```javascript
const response = await fetch('/api/automate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    request: `
      1. Navigate to https://www.google.com
      2. Type "browser automation" in the search box
      3. Click the search button
      4. Wait 3 seconds for results
      5. Take a screenshot of the results page
    `,
    options: {
      timeout: 10000,
      captureScreenshots: true
    }
  })
});
```

---

## Best Practices

1. **Be Specific**: Provide exact selectors when possible
2. **Add Waits**: Include wait steps after navigation and clicks
3. **Handle Errors**: Check `success` field before accessing results
4. **Validate First**: Use `/api/validate` to test unsafe plans
5. **Set Timeouts**: Adjust based on expected page load times
6. **Limit Scope**: Break complex automations into smaller requests
7. **Capture Evidence**: Enable screenshots for debugging

---

## Webhooks (Future)

Coming soon: Async execution with webhook callbacks.

```json
{
  "request": "Long running automation...",
  "webhook": {
    "url": "https://your-app.com/webhook",
    "secret": "your_secret_key"
  }
}
```
