export interface BrowserlessConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
}

export interface NavigateOptions {
  url: string;
  waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
}

export interface ScreenshotOptions {
  fullPage?: boolean;
  type?: 'png' | 'jpeg';
  quality?: number;
}

export interface EvaluateOptions {
  expression: string;
  awaitPromise?: boolean;
}

export class BrowserlessClient {
  private apiKey: string;
  private baseUrl: string;
  private timeout: number;
  private sessionId?: string;

  constructor(config: BrowserlessConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || 'https://chrome.browserless.io';
    this.timeout = config.timeout || 30000;
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      throw new Error(`Browserless API error: ${response.status} ${response.statusText}`);
    }

    return response;
  }

  async createSession(): Promise<string> {
    const response = await this.makeRequest(`/session?token=${this.apiKey}`, {
      method: 'POST',
    });
    const data = await response.json();
    this.sessionId = data.id;
    return data.id;
  }

  async navigate(options: NavigateOptions): Promise<void> {
    await this.makeRequest(`/navigate?token=${this.apiKey}`, {
      method: 'POST',
      body: JSON.stringify({
        url: options.url,
        waitUntil: options.waitUntil || 'load',
      }),
    });
  }

  async click(selector: string): Promise<void> {
    await this.makeRequest(`/click?token=${this.apiKey}`, {
      method: 'POST',
      body: JSON.stringify({ selector }),
    });
  }

  async type(selector: string, text: string): Promise<void> {
    await this.makeRequest(`/type?token=${this.apiKey}`, {
      method: 'POST',
      body: JSON.stringify({ selector, text }),
    });
  }

  async select(selector: string, value: string): Promise<void> {
    await this.makeRequest(`/select?token=${this.apiKey}`, {
      method: 'POST',
      body: JSON.stringify({ selector, value }),
    });
  }

  async screenshot(options: ScreenshotOptions = {}): Promise<string> {
    const response = await this.makeRequest(`/screenshot?token=${this.apiKey}`, {
      method: 'POST',
      body: JSON.stringify({
        type: options.type || 'png',
        fullPage: options.fullPage !== false,
        quality: options.quality || 90,
      }),
    });

    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    return `data:image/${options.type || 'png'};base64,${base64}`;
  }

  async evaluate(options: EvaluateOptions): Promise<any> {
    const response = await this.makeRequest(`/function?token=${this.apiKey}`, {
      method: 'POST',
      body: JSON.stringify({
        code: options.expression,
        context: {},
      }),
    });

    const data = await response.json();
    return data.result;
  }

  async scroll(direction: 'up' | 'down' | 'top' | 'bottom', amount?: number): Promise<void> {
    const scrollCommands: Record<string, string> = {
      up: `window.scrollBy(0, -${amount || 500})`,
      down: `window.scrollBy(0, ${amount || 500})`,
      top: 'window.scrollTo(0, 0)',
      bottom: 'window.scrollTo(0, document.body.scrollHeight)',
    };

    await this.evaluate({ expression: scrollCommands[direction] });
  }

  async wait(milliseconds: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
  }

  async getPageInfo(): Promise<{ title: string; url: string }> {
    const result = await this.evaluate({
      expression: 'JSON.stringify({ title: document.title, url: window.location.href })',
    });
    return JSON.parse(result);
  }

  async closeSession(): Promise<void> {
    if (this.sessionId) {
      await this.makeRequest(`/session/${this.sessionId}?token=${this.apiKey}`, {
        method: 'DELETE',
      });
      this.sessionId = undefined;
    }
  }
}
