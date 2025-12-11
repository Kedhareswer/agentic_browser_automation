# Setup Guide

Complete step-by-step instructions to get your agentic browser automation system running.

## Prerequisites

Before starting, ensure you have:

- **Node.js**: Version 20.x or higher ([Download](https://nodejs.org/))
- **npm**: Comes with Node.js
- **Git**: For version control ([Download](https://git-scm.com/))
- **Code Editor**: VS Code recommended ([Download](https://code.visualstudio.com/))

## Step 1: Clone or Create Project

### Option A: Clone Repository

```bash
git clone <your-repository-url>
cd agentic_browser_automation
```

### Option B: Use Existing Files

If you have the project files:

```bash
cd agentic_browser_automation
```

## Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages:
- Next.js
- React
- TypeScript
- Tailwind CSS
- Google Generative AI SDK
- And more...

**Expected time**: 2-3 minutes

## Step 3: Get API Keys

### Browserless.io API Key

1. Go to https://www.browserless.io/
2. Click "Sign Up" (free tier available)
3. After signup, go to Account Dashboard
4. Copy your API key from the dashboard
5. Free tier includes 500 sessions/month

### Google Gemini API Key

1. Go to https://makersuite.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Select or create a Google Cloud project
5. Copy the generated API key
6. Free tier includes 60 requests/minute

## Step 4: Configure Environment Variables

1. **Copy the example file**:

```bash
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env
```

2. **Edit `.env` file**:

Open `.env` in your code editor and add your keys:

```env
# Browserless.io API Key
BROWSERLESS_API_KEY=your_actual_browserless_key_here

# Google Gemini API Key
GEMINI_API_KEY=your_actual_gemini_key_here

# Node Environment (don't change)
NODE_ENV=development
```

⚠️ **Important**: 
- Remove all spaces before and after the `=` sign
- Don't use quotes around the keys
- Never commit `.env` to Git (it's in `.gitignore`)

## Step 5: Verify Setup

Check that your environment is ready:

```bash
# Check Node.js version
node --version
# Should show v20.x.x or higher

# Check npm version
npm --version
# Should show 10.x.x or higher

# Verify .env file exists
# Windows
dir .env

# macOS/Linux
ls -la .env
```

## Step 6: Start Development Server

```bash
npm run dev
```

You should see:

```
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
event - compiled client and server successfully
```

## Step 7: Test the Application

1. **Open your browser**: Navigate to http://localhost:3000

2. **You should see**: The Agentic Browser Automation interface with:
   - Title and description
   - Text area for automation requests
   - Example buttons
   - Run Automation button

3. **Test with a simple example**: Click one of the example buttons or type:
   ```
   Navigate to https://example.com and take a screenshot
   ```

4. **Click "Run Automation"**

5. **Wait for results**: Should take 5-10 seconds for first run

6. **Expected output**:
   - ✅ Success indicator
   - Execution statistics
   - Screenshot of example.com
   - Execution logs

## Step 8: Troubleshooting

### Problem: "Missing API keys" error

**Solution**: 
- Verify `.env` file exists in project root (not in subdirectory)
- Check keys are set correctly with no spaces
- Restart dev server: Stop with Ctrl+C, then `npm run dev`

### Problem: "Cannot find module" errors

**Solution**:
```bash
# Delete and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Problem: Port 3000 already in use

**Solution**:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux  
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

### Problem: Browserless.io connection fails

**Solution**:
- Test your API key at https://www.browserless.io/account
- Check you haven't exceeded free tier limit
- Verify no typos in `.env` file

### Problem: Gemini API fails

**Solution**:
- Verify API key at https://makersuite.google.com/
- Check rate limits (60 requests/minute)
- Wait 1 minute if you hit the limit

## Next Steps

### Explore Examples

Try these automation examples:

**1. Simple Navigation**:
```
Navigate to https://example.com and take a screenshot
```

**2. Form Filling**:
```
Go to https://httpbin.org/forms/post
Fill name field with "Test User"
Fill email with "test@example.com"
Take a screenshot
```

**3. Web Scraping**:
```
Navigate to https://news.ycombinator.com
Wait 2 seconds
Take a screenshot
```

### Read Documentation

- **Architecture**: `docs/ARCHITECTURE.md` - Understand how it works
- **API Reference**: `docs/API.md` - API endpoint details
- **Troubleshooting**: `docs/TROUBLESHOOTING.md` - Common issues

### Customize

1. **Modify agents**: Edit files in `/agents` directory
2. **Adjust UI**: Edit `/pages/index.tsx`
3. **Add features**: Create new API routes in `/pages/api`

### Deploy to Production

When ready:

```bash
# Build production version
npm run build

# Test production build locally
npm start

# Deploy to Vercel
npm i -g vercel
vercel
```

See `docs/DEPLOYMENT.md` for complete deployment guide.

## Development Tips

### VS Code Extensions (Recommended)

Install these extensions for better development experience:

1. **ES7+ React/Redux/React-Native snippets**
2. **Tailwind CSS IntelliSense**
3. **TypeScript Import Sorter**
4. **Prettier - Code formatter**
5. **ESLint**

### Useful Commands

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm start            # Run production build
npm run lint         # Check for linting errors

# Testing
npm test             # Run tests (when available)

# Cleanup
rm -rf .next         # Clear Next.js cache
rm -rf node_modules  # Remove dependencies
```

### Hot Reload

Changes to code automatically reload the browser. If not working:

1. Save the file properly
2. Check terminal for errors
3. Clear `.next` folder and restart

### Debugging

1. **Check browser console**: F12 → Console tab
2. **Check terminal**: Look for errors in dev server output
3. **API logs**: Errors appear in terminal when API routes fail
4. **Use validate endpoint**: Test plans before execution

### File Organization

```
agentic_browser_automation/
├── agents/              # Agent implementations
├── lib/                 # Shared libraries
├── pages/              
│   ├── api/            # API routes
│   └── index.tsx       # Main page
├── types/              # TypeScript types
├── docs/               # Documentation
└── styles/             # CSS styles
```

## Getting Help

If you're stuck:

1. **Check documentation**: Start with README.md
2. **Review logs**: Terminal and browser console
3. **Test incrementally**: Start simple, add complexity
4. **Use validate endpoint**: `/api/validate` to test plans
5. **Check external services**: Browserless.io and Gemini API status

## Success Criteria

You're ready to move forward when:

- ✅ Dev server starts without errors
- ✅ http://localhost:3000 loads the UI
- ✅ Example automation completes successfully
- ✅ Screenshots are captured and displayed
- ✅ Execution logs show completed steps
- ✅ No errors in terminal or browser console

## What's Next?

- **Experiment**: Try different automation scenarios
- **Learn**: Read architecture documentation
- **Customize**: Modify agents for your use case
- **Deploy**: Follow deployment guide for production
- **Scale**: Implement queuing and caching as needed

---

**Need help?** Check `docs/TROUBLESHOOTING.md` or review the examples in the main UI.
