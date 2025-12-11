import type { NextApiRequest, NextApiResponse } from 'next';
import { Orchestrator } from '@/lib/orchestrator';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;
  const browserlessApiKey = process.env.BROWSERLESS_API_KEY;

  if (!geminiApiKey || !browserlessApiKey) {
    return res.status(500).json({ error: 'Missing API keys' });
  }

  try {
    const { request } = req.body;

    if (!request || typeof request !== 'string') {
      return res.status(400).json({ error: 'Invalid request: "request" field is required' });
    }

    const orchestrator = new Orchestrator({
      geminiApiKey,
      browserlessApiKey,
    });

    const result = await orchestrator.validateOnly(request);

    return res.status(200).json(result);

  } catch (error: any) {
    console.error('Validation error:', error);
    return res.status(500).json({ 
      error: error.message || 'Internal server error',
    });
  }
}
