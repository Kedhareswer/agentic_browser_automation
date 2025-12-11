import { BrowserlessClient } from '@/lib/browserless-client';
import { Action, ExecutionLog, ExecutionResult } from '@/types/automation';

export class ExecutorAgent {
  private browserless: BrowserlessClient;
  private captureScreenshots: boolean;

  constructor(
    browserless: BrowserlessClient,
    options: { captureScreenshots?: boolean } = {}
  ) {
    this.browserless = browserless;
    this.captureScreenshots = options.captureScreenshots !== false;
  }

  async execute(actions: Action[]): Promise<ExecutionResult> {
    const logs: ExecutionLog[] = [];
    const screenshots: string[] = [];
    let completed = 0;
    let error: string | undefined;

    try {
      for (let i = 0; i < actions.length; i++) {
        const action = actions[i];
        const startTime = Date.now();

        try {
          const result = await this.executeAction(action);
          const duration = Date.now() - startTime;

          logs.push({
            action: action.type,
            status: 'success',
            timestamp: startTime,
            duration,
            result,
          });

          if (action.type === 'screenshot' && result) {
            screenshots.push(result);
          }

          completed++;

        } catch (err: any) {
          const duration = Date.now() - startTime;
          const errorMessage = err.message || 'Unknown error';

          logs.push({
            action: action.type,
            status: 'error',
            timestamp: startTime,
            duration,
            error: errorMessage,
          });

          error = `Failed at step ${i + 1} (${action.type}): ${errorMessage}`;
          break;
        }
      }

      if (this.captureScreenshots && completed > 0) {
        try {
          const finalScreenshot = await this.browserless.screenshot({ fullPage: true });
          screenshots.push(finalScreenshot);
        } catch (err) {
          console.error('Failed to capture final screenshot:', err);
        }
      }

      const finalState = await this.captureState();

      return {
        success: completed === actions.length,
        completed,
        total: actions.length,
        logs,
        screenshots,
        finalState,
        error,
      };

    } catch (err: any) {
      return {
        success: false,
        completed,
        total: actions.length,
        logs,
        screenshots,
        error: err.message || 'Execution failed',
      };
    }
  }

  private async executeAction(action: Action): Promise<any> {
    switch (action.type) {
      case 'navigate':
        if (!action.target) throw new Error('Navigate requires a target URL');
        await this.browserless.navigate({ url: action.target });
        await this.browserless.wait(2000);
        return { url: action.target };

      case 'click':
        if (!action.target) throw new Error('Click requires a target selector');
        await this.browserless.click(action.target);
        await this.browserless.wait(500);
        return { selector: action.target };

      case 'type':
        if (!action.target || !action.value) {
          throw new Error('Type requires both target selector and value');
        }
        await this.browserless.type(action.target, action.value);
        await this.browserless.wait(300);
        return { selector: action.target, text: action.value };

      case 'select':
        if (!action.target || !action.value) {
          throw new Error('Select requires both target selector and value');
        }
        await this.browserless.select(action.target, action.value);
        await this.browserless.wait(300);
        return { selector: action.target, value: action.value };

      case 'wait':
        const waitTime = action.timeout || parseInt(action.value || '1000', 10);
        await this.browserless.wait(waitTime);
        return { duration: waitTime };

      case 'screenshot':
        const screenshot = await this.browserless.screenshot({
          fullPage: action.metadata?.fullPage !== false,
          type: action.metadata?.type || 'png',
        });
        return screenshot;

      case 'scroll':
        const direction = (action.value || 'down') as 'up' | 'down' | 'top' | 'bottom';
        await this.browserless.scroll(direction);
        await this.browserless.wait(300);
        return { direction };

      case 'evaluate':
        if (!action.target) throw new Error('Evaluate requires target JavaScript code');
        const result = await this.browserless.evaluate({ expression: action.target });
        return result;

      default:
        throw new Error(`Unknown action type: ${action.type}`);
    }
  }

  private async captureState(): Promise<any> {
    try {
      const pageInfo = await this.browserless.getPageInfo();
      return {
        title: pageInfo.title,
        url: pageInfo.url,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      return { error: 'Failed to capture state' };
    }
  }

  async cleanup(): Promise<void> {
    try {
      await this.browserless.closeSession();
    } catch (err) {
      console.error('Failed to cleanup session:', err);
    }
  }
}
