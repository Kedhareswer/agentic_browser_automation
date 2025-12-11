import { PlannerAgent } from '@/agents/planner-agent';
import { ValidatorAgent } from '@/agents/validator-agent';
import { ExecutorAgent } from '@/agents/executor-agent';
import { BrowserlessClient } from '@/lib/browserless-client';
import { AutomationRequest, AutomationResponse } from '@/types/automation';

export interface OrchestratorConfig {
  geminiApiKey: string;
  browserlessApiKey: string;
  maxRetries?: number;
  timeout?: number;
}

export class Orchestrator {
  private planner: PlannerAgent;
  private validator: ValidatorAgent;
  private browserless: BrowserlessClient;
  private maxRetries: number;
  private timeout: number;

  constructor(config: OrchestratorConfig) {
    this.planner = new PlannerAgent(config.geminiApiKey);
    this.validator = new ValidatorAgent();
    this.browserless = new BrowserlessClient({
      apiKey: config.browserlessApiKey,
      timeout: config.timeout || 30000,
    });
    this.maxRetries = config.maxRetries || 1;
    this.timeout = config.timeout || 30000;
  }

  async run(request: AutomationRequest): Promise<AutomationResponse> {
    const startTime = Date.now();
    let attempt = 0;
    let lastError: string | undefined;

    while (attempt < this.maxRetries) {
      try {
        const plan = await this.planner.generatePlan(request.request);
        console.log('✓ Plan generated:', { actions: plan.actions.length, confidence: plan.confidence });

        const validation = this.validator.validate(plan);
        console.log('✓ Plan validated:', { safe: validation.safe, approved: validation.approvedActions.length });

        if (!validation.safe) {
          if (attempt < this.maxRetries - 1) {
            console.log('⚠ Plan unsafe, refining...');
            const feedback = `The following actions were blocked: ${validation.reasons.join('; ')}. Please create a safer alternative plan.`;
            const refinedPlan = await this.planner.refinePlan(plan, feedback);
            attempt++;
            continue;
          } else {
            return {
              success: false,
              plan,
              validation,
              execution: {
                success: false,
                completed: 0,
                total: 0,
                logs: [],
                screenshots: [],
                error: 'Could not create a safe plan after retries',
              },
              duration: Date.now() - startTime,
            };
          }
        }

        const executor = new ExecutorAgent(this.browserless, {
          captureScreenshots: request.options?.captureScreenshots !== false,
        });

        console.log('⚙ Executing plan...');
        const execution = await executor.execute(validation.approvedActions);
        
        await executor.cleanup();

        console.log('✓ Execution complete:', { 
          success: execution.success, 
          completed: execution.completed,
          total: execution.total,
        });

        return {
          success: execution.success,
          plan,
          validation,
          execution,
          duration: Date.now() - startTime,
        };

      } catch (error: any) {
        lastError = error.message;
        console.error('✗ Orchestration error:', error);
        attempt++;

        if (attempt >= this.maxRetries) {
          return {
            success: false,
            plan: { actions: [], risks: [], estimatedTime: 0, confidence: 0 },
            validation: { 
              safe: false, 
              blockedActions: [], 
              warnings: [], 
              approvedActions: [],
              reasons: [lastError || 'Unknown error'],
            },
            execution: {
              success: false,
              completed: 0,
              total: 0,
              logs: [],
              screenshots: [],
              error: lastError,
            },
            duration: Date.now() - startTime,
          };
        }
      }
    }

    throw new Error('Orchestration failed after all retries');
  }

  async validateOnly(request: string) {
    const plan = await this.planner.generatePlan(request);
    const validation = this.validator.validate(plan);
    return {
      plan,
      validation,
      report: this.validator.getValidationReport(validation),
    };
  }
}
