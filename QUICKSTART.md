# 🚀 Quick Start

Get your agentic browser automation running in 5 minutes.

## Prerequisites

- Node.js 20+ installed
- npm installed
- Browserless.io API key ([Get free key](https://www.browserless.io/))
- Gemini API key ([Get free key](https://makersuite.google.com/app/apikey))

## Installation (3 steps)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API Keys

Create `.env` file:

```bash
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env
```

Edit `.env` and add your keys:

```env
BROWSERLESS_API_KEY=your_key_here
GEMINI_API_KEY=your_key_here
```

### 3. Start Server

```bash
npm run dev
```

Open http://localhost:3000

## First Test

Try this example:

```
Navigate to https://example.com and take a screenshot
```

Click **"Run Automation"**

You should see:
- ✅ Success
- Screenshot of example.com
- Execution logs

## Next Steps

**More Examples**:
- Form filling: `docs/EXAMPLES.md`
- Web scraping: `docs/EXAMPLES.md`
- Multi-step flows: `docs/EXAMPLES.md`

**Documentation**:
- Complete setup: `docs/SETUP.md`
- Architecture: `docs/ARCHITECTURE.md`
- API reference: `docs/API.md`
- Troubleshooting: `docs/TROUBLESHOOTING.md`

**Deploy**:
- Vercel deployment: `docs/DEPLOYMENT.md`

## Troubleshooting

**"Missing API keys"**: Check `.env` file exists and has correct keys

**Connection errors**: Verify API keys are valid at provider dashboards

**Need help?**: See `docs/TROUBLESHOOTING.md`

---

**That's it!** You're ready to automate browsers with AI. 🎉
