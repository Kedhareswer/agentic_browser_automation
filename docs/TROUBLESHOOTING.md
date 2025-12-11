# Troubleshooting Guide

## Installation Issues

### npm install fails

**Symptoms**: Errors during `npm install`

**Solutions**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install

# If still failing, try with legacy peer deps
npm install --legacy-peer-deps
```

### TypeScript errors on fresh install

**Symptoms**: Cannot find module errors

**Solution**: These are expected before `npm install`. Install dependencies first:
```bash
npm install
```

---

## API Issues

### "Missing API keys" error

**Symptoms**:
```json
{
  "error": "Missing API keys",
  "details": { "gemini": true, "browserless": false }
}
```

**Solution**:
1. Create `.env` file in project root
2. Add your API keys:
```env
BROWSERLESS_API_KEY=your_key_here
GEMINI_API_KEY=your_key_here
```
3. Restart dev server: `npm run dev`

### Browserless.io connection errors

**Symptoms**: "Browserless API error: 401 Unauthorized"

**Solution**:
1. Verify API key at https://www.browserless.io/account
2. Check you haven't exceeded free tier limits (500 sessions/month)
3. Try a different API key
4. Check Browserless.io status: https://status.browserless.io

### Gemini API errors

**Symptoms**: "Failed to generate plan" or 429 errors

**Solutions**:

**Rate limit exceeded**:
- Free tier: 60 requests/minute
- Wait 60 seconds and retry
- Upgrade to paid plan

**Invalid API key**:
- Get new key at https://makersuite.google.com/app/apikey
- Ensure no extra spaces in .env file

**Model not available**:
```typescript
// In lib/gemini-client.ts, try different model
model: 'gemini-pro'  // or 'gemini-1.5-pro'
```

---

## Automation Failures

### "Plan blocked for safety"

**Symptoms**:
```json
{
  "validation": {
    "safe": false,
    "reasons": ["Step 0: JavaScript contains dangerous pattern: localStorage"]
  }
}
```

**Solution**: Modify your request to avoid:
- localStorage/sessionStorage access
- document.cookie access
- fetch() or XMLHttpRequest
- file:// or javascript: URLs
- eval() or Function() calls

**Alternative**: Use `/api/validate` endpoint to check plan before execution.

### "Timeout waiting for selector"

**Symptoms**: Action fails with timeout error

**Solutions**:

1. **Verify selector is correct**:
```javascript
// Instead of generic:
"Click the button"

// Use specific selector:
"Click button.submit" or "Click #login-btn"
```

2. **Add wait before action**:
```javascript
"Navigate to example.com, wait 3 seconds, then click button"
```

3. **Increase timeout**:
```json
{
  "request": "...",
  "options": {
    "timeout": 60000  // 60 seconds
  }
}
```

### "Screenshot is blank/empty"

**Symptoms**: Screenshot captured but shows blank page

**Solutions**:
1. Add wait after navigation:
```
"Navigate to URL, wait 3 seconds, then take screenshot"
```

2. Ensure page has loaded:
```
"Navigate to URL, wait for page to load, then screenshot"
```

3. Check if page requires JavaScript (some sites block headless browsers)

---

## Development Issues

### Port 3000 already in use

**Symptoms**: "Error: listen EADDRINUSE: address already in use :::3000"

**Solutions**:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

### Hot reload not working

**Solutions**:
1. Check file watcher limits (Linux):
```bash
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

2. Restart dev server
3. Clear `.next` folder:
```bash
rm -rf .next
npm run dev
```

### Build fails on Vercel

**Symptoms**: Build succeeds locally but fails on Vercel

**Solutions**:

1. **Check environment variables**:
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add `BROWSERLESS_API_KEY` and `GEMINI_API_KEY`
   - Redeploy

2. **TypeScript errors**:
   - Run `npm run build` locally to see errors
   - Fix all TypeScript errors before deploying

3. **Memory issues**:
   - Upgrade Vercel plan
   - Or simplify build process

---

## Browser Automation Issues

### Form fields not filling

**Symptoms**: Type action completes but field remains empty

**Solutions**:

1. **Verify selector targets input element**:
```json
{
  "type": "type",
  "target": "input[name='email']",  // Not the label or div
  "value": "test@example.com"
}
```

2. **Add click before type**:
```
"Click input field, then type text"
```

3. **Check if field requires focus**:
```
"Click input[name='email'], wait 500ms, then type test@example.com"
```

### Click actions not working

**Symptoms**: Click completes but nothing happens

**Solutions**:

1. **Element might be covered**:
   - Try scrolling to element first
   - Use more specific selector

2. **Element might not be ready**:
```
"Wait 2 seconds, then click button"
```

3. **Try evaluating click via JavaScript**:
```
"Evaluate: document.querySelector('button.submit').click()"
```

### Navigation redirects immediately

**Symptoms**: Navigate to page but immediately redirected

**Solutions**:
1. Check if page requires cookies/authentication
2. Some sites block headless browsers (Browserless.io uses headless Chrome)
3. Try setting user agent (future feature)

---

## Performance Issues

### Automation takes too long

**Symptoms**: Simple automations taking 20+ seconds

**Solutions**:

1. **Reduce wait times**:
```
// Instead of:
"Wait 5 seconds"

// Use:
"Wait 1 second"
```

2. **Remove unnecessary actions**:
   - Only capture screenshots when needed
   - Avoid evaluating complex JavaScript

3. **Check Browserless.io latency**:
   - Free tier may have higher latency
   - Consider paid plan for better performance

### Cold start is slow

**Symptoms**: First request takes 5+ seconds

**Explanation**: This is normal for serverless:
- Vercel function cold start: ~1-2s
- Browserless.io session creation: ~1-2s
- Gemini API first call: ~1s

**Mitigation**: Subsequent requests are faster (~2-3s total)

---

## Data/Output Issues

### Screenshots not returning

**Symptoms**: `screenshots` array is empty

**Solutions**:

1. **Ensure screenshots are captured**:
```json
{
  "request": "Navigate and screenshot",
  "options": {
    "captureScreenshots": true  // This is default
  }
}
```

2. **Check execution logs**:
```json
"logs": [
  {
    "action": "screenshot",
    "status": "error",
    "error": "..."  // Check this
  }
]
```

3. **Image too large**:
   - Vercel response limit: 4.5MB
   - Use smaller viewport or partial screenshots

### Logs missing duration

**Symptoms**: Some logs don't show timing info

**Explanation**: Failed actions may not capture duration.

**Solution**: Check `status` field - if `"error"`, duration may be unavailable.

---

## Common Patterns

### Pattern 1: Login Flow

```javascript
{
  "request": `
    Navigate to https://example.com/login
    Wait 2 seconds
    Type username into input[name='username']
    Type password into input[name='password']
    Click button[type='submit']
    Wait 3 seconds for redirect
    Take screenshot
  `
}
```

### Pattern 2: Form Submission

```javascript
{
  "request": `
    Go to https://form-site.com
    Fill name field with "John Doe"
    Fill email with "john@example.com"
    Select "USA" from country dropdown
    Click submit button
    Wait for confirmation message
  `
}
```

### Pattern 3: Content Extraction

```javascript
{
  "request": `
    Navigate to https://news-site.com
    Wait for page to load
    Evaluate: Array.from(document.querySelectorAll('h2.title')).map(el => el.textContent)
  `
}
```

---

## Debug Mode

### Enable verbose logging

Add console.log statements to agents:

```typescript
// In agents/executor-agent.ts
console.log('Executing action:', action);
console.log('Result:', result);
```

### Check browser console

Browserless.io provides console access:
- Check execution logs for browser console messages
- Look for JavaScript errors

### Use validate endpoint first

Before running automation:

```javascript
// Test plan safety
const validation = await fetch('/api/validate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ request: "Your automation here" })
});

console.log(await validation.json());
```

---

## Getting Help

1. **Check logs**: Always review `execution.logs` for specific errors
2. **Test incrementally**: Break complex automations into smaller steps
3. **Validate first**: Use `/api/validate` to catch issues early
4. **Check external services**:
   - Browserless.io status
   - Gemini API quota
   - Target website availability

5. **Review documentation**:
   - [Architecture](./ARCHITECTURE.md)
   - [API Reference](./API.md)
   - [README](../README.md)

## Still Stuck?

Open a GitHub issue with:
- Full error message
- Request payload
- Execution logs
- Environment (local/Vercel)
- Node.js version
