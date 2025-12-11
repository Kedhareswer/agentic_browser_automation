# Deployment Guide

## Vercel Deployment (Recommended)

### Prerequisites

1. Vercel account (free tier works)
2. GitHub account
3. Browserless.io API key
4. Google Gemini API key

### Step 1: Prepare Repository

```bash
# Initialize git (if not already)
cd agentic_browser_automation
git init
git add .
git commit -m "Initial commit"

# Create GitHub repository and push
git remote add origin https://github.com/yourusername/your-repo.git
git push -u origin main
```

### Step 2: Connect to Vercel

1. Go to https://vercel.com
2. Click "Add New Project"
3. Import your GitHub repository
4. Select the repository
5. Click "Import"

### Step 3: Configure Environment Variables

In Vercel project settings:

1. Go to "Settings" → "Environment Variables"
2. Add the following:

| Name | Value | Environment |
|------|-------|-------------|
| `BROWSERLESS_API_KEY` | your_key | Production, Preview, Development |
| `GEMINI_API_KEY` | your_key | Production, Preview, Development |

3. Click "Save"

### Step 4: Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy to production
vercel --prod
```

### Step 5: Verify Deployment

1. Visit your Vercel URL: `https://your-app.vercel.app`
2. Test with example automation
3. Check Vercel function logs for errors

---

## Manual Deployment

### Option 1: Docker

```dockerfile
# Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t agentic-automation .
docker run -p 3000:3000 \
  -e BROWSERLESS_API_KEY=your_key \
  -e GEMINI_API_KEY=your_key \
  agentic-automation
```

### Option 2: Railway

1. Install Railway CLI:
```bash
npm i -g @railway/cli
```

2. Initialize and deploy:
```bash
railway login
railway init
railway add
```

3. Add environment variables:
```bash
railway variables set BROWSERLESS_API_KEY=your_key
railway variables set GEMINI_API_KEY=your_key
```

4. Deploy:
```bash
railway up
```

### Option 3: Render

1. Go to https://render.com
2. Click "New Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment**: Node
5. Add environment variables in settings
6. Click "Create Web Service"

---

## Self-Hosted Browserless

If you need more control or higher limits, self-host Browserless:

### Using Docker

```bash
# Pull and run browserless
docker run -p 3000:3000 browserless/chrome

# With custom config
docker run -p 3000:3000 \
  -e "MAX_CONCURRENT_SESSIONS=10" \
  -e "CONNECTION_TIMEOUT=60000" \
  browserless/chrome
```

### Update your .env

```env
# Point to your self-hosted instance
BROWSERLESS_API_KEY=  # Leave empty for local
# Or use custom base URL in browserless-client.ts:
# baseUrl: 'http://localhost:3000'
```

### Modify browserless-client.ts

```typescript
constructor(config: BrowserlessConfig) {
  this.apiKey = config.apiKey || '';
  this.baseUrl = config.baseUrl || 'http://localhost:3000';  // Your instance
  this.timeout = config.timeout || 30000;
}
```

---

## Environment-Specific Configuration

### Development (.env.local)

```env
BROWSERLESS_API_KEY=dev_key_here
GEMINI_API_KEY=dev_key_here
NODE_ENV=development
```

### Production (.env.production)

```env
BROWSERLESS_API_KEY=prod_key_here
GEMINI_API_KEY=prod_key_here
NODE_ENV=production
```

### Staging (.env.staging)

```env
BROWSERLESS_API_KEY=staging_key_here
GEMINI_API_KEY=staging_key_here
NODE_ENV=staging
```

---

## Performance Optimization

### 1. Enable Edge Functions (Vercel)

```javascript
// pages/api/automate.ts
export const config = {
  runtime: 'edge', // Use Edge Runtime for lower latency
};
```

**Note**: Check if all dependencies support Edge Runtime.

### 2. Add Response Caching

```typescript
// In API routes
export default async function handler(req, res) {
  // ... your code ...
  
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate');
  return res.json(result);
}
```

### 3. Implement Request Queuing

For high traffic:

```typescript
// Use Vercel KV for queue
import { kv } from '@vercel/kv';

const queueRequest = async (request: AutomationRequest) => {
  const id = Date.now().toString();
  await kv.lpush('automation-queue', JSON.stringify({ id, request }));
  return id;
};
```

---

## Monitoring & Logging

### Vercel Analytics

Enable in `vercel.json`:

```json
{
  "analytics": {
    "enable": true
  }
}
```

### Custom Logging

Use a logging service:

```typescript
// lib/logger.ts
import { Logger } from 'winston';

export const logger = new Logger({
  transports: [
    new transports.Console(),
    new transports.File({ filename: 'error.log', level: 'error' }),
  ],
});
```

### Sentry Integration

```bash
npm install @sentry/nextjs
```

```javascript
// sentry.client.config.js
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0,
});
```

---

## Security Best Practices

### 1. API Key Rotation

Rotate keys every 90 days:
- Generate new Browserless.io key
- Generate new Gemini key
- Update Vercel environment variables
- Delete old keys

### 2. Rate Limiting

Add middleware:

```typescript
// middleware.ts
import { ratelimit } from '@/lib/ratelimit';

export async function middleware(request: Request) {
  const ip = request.headers.get('x-forwarded-for');
  const { success } = await ratelimit.limit(ip);
  
  if (!success) {
    return new Response('Rate limit exceeded', { status: 429 });
  }
}
```

### 3. Input Validation

Already implemented in ValidatorAgent, but add extra checks:

```typescript
// In API routes
if (request.length > 1000) {
  return res.status(400).json({ error: 'Request too long' });
}
```

### 4. CORS Configuration

```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: 'https://yourdomain.com' },
          { key: 'Access-Control-Allow-Methods', value: 'POST' },
        ],
      },
    ];
  },
};
```

---

## Scaling

### Horizontal Scaling

Vercel automatically scales based on traffic.

For self-hosted:
- Use load balancer (Nginx)
- Deploy multiple instances
- Share state via Redis

### Database for State

Add Vercel KV or PostgreSQL:

```bash
npm install @vercel/kv
```

```typescript
// Store execution history
import { kv } from '@vercel/kv';

await kv.set(`automation:${id}`, {
  request,
  result,
  timestamp: Date.now(),
});
```

### Async Execution

For long-running automations:

```typescript
// pages/api/automate-async.ts
export default async function handler(req, res) {
  const jobId = generateId();
  
  // Queue job
  await queueAutomation(jobId, req.body);
  
  // Return immediately
  res.json({ jobId, status: 'queued' });
}

// pages/api/status/[jobId].ts
// Check job status
```

---

## Cost Estimation

### Vercel (Hobby Plan - Free)

- Bandwidth: 100GB/month
- Build time: 100 hours/month
- Serverless function: 100GB-hours/month
- **Cost**: $0

### Vercel (Pro Plan)

- Bandwidth: 1TB/month
- Build time: Unlimited
- Serverless function: 1000GB-hours/month
- **Cost**: $20/month

### Browserless.io

| Tier | Sessions/month | Cost |
|------|----------------|------|
| Free | 500 | $0 |
| Starter | 5,000 | $49/month |
| Pro | 50,000 | $249/month |

### Gemini API

- Free tier: 60 requests/minute
- Paid tier: Contact Google

### Total Cost (Estimate)

- **Development**: $0 (free tiers)
- **Low traffic**: $0 (free tiers)
- **Medium traffic** (1000 automations/month): ~$50/month
- **High traffic** (10000 automations/month): ~$250/month

---

## Rollback Strategy

### Vercel

```bash
# List deployments
vercel ls

# Promote previous deployment
vercel promote <deployment-url>
```

### Docker

```bash
# Tag versions
docker tag agentic-automation:latest agentic-automation:v1.0.0

# Rollback
docker pull agentic-automation:v1.0.0
docker run agentic-automation:v1.0.0
```

---

## Health Checks

Add health endpoint:

```typescript
// pages/api/health.ts
export default async function handler(req, res) {
  try {
    // Check Browserless
    const browserless = new BrowserlessClient({ apiKey: process.env.BROWSERLESS_API_KEY! });
    
    // Check Gemini
    const gemini = new GeminiClient({ apiKey: process.env.GEMINI_API_KEY! });
    
    res.status(200).json({
      status: 'healthy',
      services: {
        browserless: 'up',
        gemini: 'up',
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
    });
  }
}
```

Monitor with UptimeRobot or similar service.

---

## Maintenance

### Regular Tasks

**Weekly**:
- Check error logs
- Monitor API usage
- Review automation success rates

**Monthly**:
- Update dependencies: `npm update`
- Review and rotate API keys
- Check for security updates

**Quarterly**:
- Review and optimize costs
- Update documentation
- Performance benchmarking

### Backup Strategy

**Code**: Git repository (GitHub/GitLab)

**Data** (if using database):
```bash
# Backup Vercel KV
vercel kv export > backup.json

# Restore
vercel kv import < backup.json
```

---

## Checklist

Before going live:

- [ ] API keys set in production environment
- [ ] Error logging configured
- [ ] Health check endpoint working
- [ ] Rate limiting implemented
- [ ] CORS configured
- [ ] Documentation updated
- [ ] Load tested (100 concurrent requests)
- [ ] Monitoring alerts set up
- [ ] Backup strategy in place
- [ ] Rollback plan tested
