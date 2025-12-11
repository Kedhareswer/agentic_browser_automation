# Automation Examples

Real-world automation examples with expected results and common patterns.

## Basic Examples

### 1. Simple Navigation with Screenshot

**Request**:
```
Navigate to https://example.com and take a screenshot
```

**Generated Plan**:
```json
{
  "actions": [
    { "type": "navigate", "target": "https://example.com" },
    { "type": "wait", "value": "2000" },
    { "type": "screenshot" }
  ],
  "risks": ["Page may fail to load on slow connection"],
  "estimatedTime": 4,
  "confidence": 0.95
}
```

**Expected Result**: Screenshot of example.com homepage

**Use Cases**:
- Visual regression testing
- Monitoring page availability
- Capturing page state

---

### 2. Search Query

**Request**:
```
Go to https://www.google.com, search for "browser automation", and capture results
```

**Generated Plan**:
```json
{
  "actions": [
    { "type": "navigate", "target": "https://www.google.com" },
    { "type": "wait", "value": "2000" },
    { "type": "type", "target": "input[name='q']", "value": "browser automation" },
    { "type": "click", "target": "input[name='btnK']" },
    { "type": "wait", "value": "3000" },
    { "type": "screenshot" }
  ],
  "estimatedTime": 10,
  "confidence": 0.85
}
```

**Use Cases**:
- SEO monitoring
- Search result tracking
- Competitive analysis

---

### 3. Form Filling

**Request**:
```
Visit https://httpbin.org/forms/post
Fill customer name with "John Doe"
Fill telephone with "555-1234"
Fill email with "john@example.com"
Select "medium" pizza size
Submit the form
```

**Generated Plan**:
```json
{
  "actions": [
    { "type": "navigate", "target": "https://httpbin.org/forms/post" },
    { "type": "wait", "value": "2000" },
    { "type": "type", "target": "input[name='custname']", "value": "John Doe" },
    { "type": "type", "target": "input[name='custtel']", "value": "555-1234" },
    { "type": "type", "target": "input[name='custemail']", "value": "john@example.com" },
    { "type": "select", "target": "select[name='size']", "value": "medium" },
    { "type": "click", "target": "button[type='submit']" },
    { "type": "wait", "value": "3000" },
    { "type": "screenshot" }
  ],
  "estimatedTime": 15,
  "confidence": 0.8
}
```

**Use Cases**:
- Automated form testing
- Lead generation
- Account registration

---

## Intermediate Examples

### 4. Multi-Step Navigation

**Request**:
```
Start at https://news.ycombinator.com
Click on the first article
Wait for page to load
Scroll down 500 pixels
Take a screenshot
```

**Tips**:
- Use specific selectors: `.titleline > a` for first article
- Add waits between navigation steps
- Scroll helps capture below-fold content

**Use Cases**:
- Content verification
- Link checking
- Visual documentation

---

### 5. Content Extraction

**Request**:
```
Navigate to https://quotes.toscrape.com
Extract all quote texts from the page
Return as JSON array
```

**Generated Plan**:
```json
{
  "actions": [
    { "type": "navigate", "target": "https://quotes.toscrape.com" },
    { "type": "wait", "value": "2000" },
    { 
      "type": "evaluate", 
      "target": "Array.from(document.querySelectorAll('.quote .text')).map(el => el.textContent)"
    }
  ]
}
```

**Result**:
```json
{
  "execution": {
    "logs": [
      {
        "action": "evaluate",
        "result": [
          "The world as we have created it...",
          "It is our choices, Harry...",
          ...
        ]
      }
    ]
  }
}
```

**Use Cases**:
- Web scraping
- Data collection
- Content monitoring

---

### 6. Login Flow (Public Demo Sites)

**Request**:
```
Go to https://the-internet.herokuapp.com/login
Enter username "tomsmith"
Enter password "SuperSecretPassword!"
Click login button
Wait for dashboard
Take screenshot
```

**Security Note**: Only use with demo/test sites. Never use with real credentials.

**Use Cases**:
- E2E testing
- Authentication flow testing
- Session management testing

---

## Advanced Examples

### 7. Dynamic Content Wait

**Request**:
```
Navigate to https://jsonplaceholder.typicode.com/
Click on "Guide" link
Wait for content to load (look for h1 element)
Scroll to bottom
Take screenshot
```

**Pattern**: When content loads dynamically, add explicit waits or use evaluate to check for elements.

**Advanced Version**:
```json
{
  "type": "evaluate",
  "target": "await new Promise(resolve => { const check = () => { if(document.querySelector('h1')) resolve(); else setTimeout(check, 100); }; check(); })"
}
```

---

### 8. Table Data Extraction

**Request**:
```
Go to https://www.w3schools.com/html/html_tables.asp
Extract all data from the first table
Format as JSON with headers
```

**Evaluate Script**:
```javascript
const table = document.querySelector('table');
const headers = Array.from(table.querySelectorAll('th')).map(th => th.textContent);
const rows = Array.from(table.querySelectorAll('tbody tr')).map(row =>
  Array.from(row.querySelectorAll('td')).map(td => td.textContent)
);
JSON.stringify({ headers, rows });
```

---

### 9. Screenshot Comparison

**Request for baseline**:
```
Navigate to https://example.com
Take full-page screenshot
```

**Request for comparison** (run later):
```
Navigate to https://example.com
Take full-page screenshot
```

**Pattern**: Store first screenshot, compare second manually or with image diff tool.

**Use Cases**:
- Visual regression testing
- Change detection
- UI monitoring

---

### 10. Multi-Page Flow

**Request**:
```
Step 1: Go to https://quotes.toscrape.com
Step 2: Click "Next" button
Step 3: Wait for new quotes to load
Step 4: Extract first quote from page 2
Step 5: Take screenshot
```

**Tips**:
- Number steps explicitly in request
- Add waits after navigation
- Use specific selectors for dynamic content

---

## Real-World Scenarios

### Scenario 1: Price Monitoring

**Objective**: Check product price on e-commerce site

**Request**:
```
Navigate to [product URL]
Wait for page load
Extract price from .price-tag element
Take screenshot for verification
```

**Frequency**: Run daily via cron job

**Alert**: If price changes > 10%, send notification

---

### Scenario 2: Form Validation Testing

**Objective**: Test form validation rules

**Test Cases**:

**Valid Input**:
```
Fill form with valid data
Submit
Expect success message
```

**Invalid Email**:
```
Fill email with "invalid"
Submit
Expect validation error
```

**Empty Required Fields**:
```
Leave name field empty
Submit
Expect "required field" error
```

---

### Scenario 3: Accessibility Check

**Request**:
```
Navigate to target page
Evaluate: check for alt text on images
Evaluate: check for ARIA labels
Evaluate: verify heading hierarchy
Report findings
```

**Evaluate Script**:
```javascript
const results = {
  imagesWithoutAlt: document.querySelectorAll('img:not([alt])').length,
  missingAriaLabels: document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])').length,
  headingOrder: Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).map(h => h.tagName)
};
JSON.stringify(results);
```

---

### Scenario 4: Performance Monitoring

**Request**:
```
Navigate to target page
Evaluate: measure load time
Evaluate: count network requests
Evaluate: measure page weight
Take screenshot when fully loaded
```

**Evaluate Scripts**:

**Load Time**:
```javascript
performance.timing.loadEventEnd - performance.timing.navigationStart
```

**Resource Count**:
```javascript
performance.getEntriesByType('resource').length
```

**Page Weight**:
```javascript
performance.getEntriesByType('resource').reduce((total, r) => total + (r.transferSize || 0), 0)
```

---

## Pattern Library

### Pattern: Click with Retry

**Problem**: Element may not be immediately clickable

**Solution**:
```
Wait 2 seconds
Click target element
If fails, wait 2 more seconds and retry
```

### Pattern: Conditional Actions

**Problem**: Need different actions based on page state

**Solution**:
```
Navigate to page
Evaluate: check if element exists
If exists: click it
If not: take alternate action
```

### Pattern: Pagination

**Problem**: Extract data from multiple pages

**Solution**:
```
Loop:
  Extract data from current page
  Click "Next" button
  Wait for new content
  Repeat until no more pages
```

### Pattern: Wait for Dynamic Content

**Problem**: Content loads after initial page load

**Solution**:
```
Navigate to page
Wait 3 seconds for AJAX
Evaluate: verify content exists
Then proceed with actions
```

---

## Common Pitfalls

### ❌ Pitfall 1: Vague Selectors

**Bad**:
```
"Click the button"
```

**Good**:
```
"Click button.submit" or "Click #login-btn"
```

### ❌ Pitfall 2: No Waits

**Bad**:
```
Navigate to page
Click element immediately
```

**Good**:
```
Navigate to page
Wait 2 seconds for load
Then click element
```

### ❌ Pitfall 3: Long JavaScript

**Bad**:
```
Evaluate: [500 lines of JavaScript]
```

**Good**:
```
Break into smaller evaluate actions
Or use multiple API calls
```

### ❌ Pitfall 4: Ignoring Errors

**Bad**:
```
Try action without validation
```

**Good**:
```
Use /api/validate first
Check execution logs
Handle errors gracefully
```

---

## Testing Checklist

When testing automations:

- [ ] Run `/api/validate` first
- [ ] Start with simple version
- [ ] Add waits between actions
- [ ] Use specific selectors
- [ ] Check execution logs
- [ ] Verify screenshots
- [ ] Test error cases
- [ ] Document expected results
- [ ] Set appropriate timeouts
- [ ] Consider rate limits

---

## Tips for Success

1. **Start Simple**: Begin with navigate + screenshot
2. **Add Incrementally**: Add one action at a time
3. **Test Frequently**: Validate after each addition
4. **Use Specific Selectors**: Avoid generic "button" or "input"
5. **Add Generous Waits**: Especially after navigation
6. **Capture Evidence**: Screenshots prove success
7. **Check Logs**: Review execution logs for timing
8. **Handle Failures**: Plan for what-if scenarios
9. **Document Patterns**: Reuse successful patterns
10. **Monitor Costs**: Track API usage

---

## Need Help?

- **Selector issues**: Use browser DevTools to find correct selectors
- **Timing problems**: Add more wait time between steps
- **Validation failures**: Check `docs/TROUBLESHOOTING.md`
- **Complex flows**: Break into smaller automations
- **Performance**: Review execution logs for bottlenecks
