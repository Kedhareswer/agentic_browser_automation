import type { NextApiRequest, NextApiResponse } from 'next';
import { Orchestrator } from '@/lib/orchestrator';
import { AutomationRequest, AutomationResponse } from '@/types/automation';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AutomationResponse | { error: string; details?: any }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;
  const browserlessApiKey = process.env.BROWSERLESS_API_KEY;

  if (!geminiApiKey || !browserlessApiKey) {
    return res.status(500).json({ 
      error: 'Missing API keys',
      details: {
        gemini: !geminiApiKey,
        browserless: !browserlessApiKey,
      },
    });
  }

  try {
    const request: AutomationRequest = req.body;

    if (!request.request || typeof request.request !== 'string') {
      return res.status(400).json({ error: 'Invalid request: "request" field is required' });
    }

    const orchestrator = new Orchestrator({
      geminiApiKey,
      browserlessApiKey,
      maxRetries: request.options?.maxRetries || 2,
      timeout: request.options?.timeout || 30000,
    });

    const result = await orchestrator.run(request);

    return res.status(200).json(result);

  } catch (error: any) {
    console.error('API error:', error);
    return res.status(500).json({ 
      error: error.message || 'Internal server error',
      details: error.stack,
    });
  }
}
