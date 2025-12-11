import { GeminiClient } from '@/lib/gemini-client';
import { Plan, Action } from '@/types/automation';

export class PlannerAgent {
  private gemini: GeminiClient;

  constructor(apiKey: string) {
    this.gemini = new GeminiClient({ apiKey });
  }

  async generatePlan(request: string): Promise<Plan> {
    const prompt = `You are a browser automation planner. Convert the following request into a sequence of browser actions.

User Request: "${request}"

Available action types:
- navigate: Navigate to a URL (target: url)
- click: Click an element (target: CSS selector)
- type: Type text into an input field (target: CSS selector, value: text)
- select: Select option from dropdown (target: CSS selector, value: option value)
- wait: Wait for specified milliseconds (value: number in ms)
- screenshot: Take a screenshot
- scroll: Scroll the page (value: "up"|"down"|"top"|"bottom")
- evaluate: Execute JavaScript (target: javascript code)

Guidelines:
1. Use specific CSS selectors (prefer id, class, or data attributes)
2. Add wait actions between steps for page loads
3. Be conservative with timeouts
4. Avoid evaluate unless absolutely necessary
5. Consider adding screenshots at critical steps

Output a plan with:
- actions: Array of action objects
- risks: Potential failure points
- estimatedTime: Total time in seconds
- confidence: 0-1 score of plan reliability`;

    const schema = `{
  "actions": [
    {
      "type": "navigate" | "click" | "type" | "select" | "wait" | "screenshot" | "scroll" | "evaluate",
      "target": "string (optional)",
      "value": "string (optional)",
      "timeout": number (optional),
      "metadata": {} (optional)
    }
  ],
  "risks": ["string"],
  "estimatedTime": number,
  "confidence": number
}`;

    const plan = await this.gemini.generateStructuredOutput<Plan>(prompt, schema);
    
    return this.validatePlan(plan);
  }

  private validatePlan(plan: Plan): Plan {
    if (!plan.actions || !Array.isArray(plan.actions)) {
      throw new Error('Invalid plan: actions must be an array');
    }

    if (plan.actions.length === 0) {
      throw new Error('Invalid plan: must have at least one action');
    }

    const validTypes = ['navigate', 'click', 'type', 'select', 'wait', 'screenshot', 'scroll', 'evaluate'];
    for (const action of plan.actions) {
      if (!validTypes.includes(action.type)) {
        throw new Error(`Invalid action type: ${action.type}`);
      }
    }

    if (typeof plan.estimatedTime !== 'number' || plan.estimatedTime <= 0) {
      plan.estimatedTime = plan.actions.length * 2;
    }

    if (typeof plan.confidence !== 'number' || plan.confidence < 0 || plan.confidence > 1) {
      plan.confidence = 0.7;
    }

    return plan;
  }

  async refinePlan(originalPlan: Plan, feedback: string): Promise<Plan> {
    const prompt = `Refine the following browser automation plan based on feedback.

Original Plan:
${JSON.stringify(originalPlan, null, 2)}

Feedback: "${feedback}"

Provide an improved plan that addresses the feedback while maintaining the original intent.`;

    const schema = `{
  "actions": [...],
  "risks": ["string"],
  "estimatedTime": number,
  "confidence": number
}`;

    return await this.gemini.generateStructuredOutput<Plan>(prompt, schema);
  }
}
