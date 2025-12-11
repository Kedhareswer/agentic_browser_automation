import { Plan, ValidationResult, Action } from '@/types/automation';

export class ValidatorAgent {
  private dangerousPatterns = {
    evaluate: [
      'localStorage',
      'sessionStorage',
      'document.cookie',
      'fetch(',
      'XMLHttpRequest',
      'window.location.href =',
      'eval(',
      'Function(',
      '.innerHTML =',
      'document.write',
    ],
    navigate: [
      'file://',
      'javascript:',
      'data:',
      'about:',
    ],
  };

  private suspiciousSelectors = [
    'input[type="password"]',
    'input[name*="password"]',
    'input[name*="credit"]',
    'input[name*="card"]',
    'input[name*="ssn"]',
  ];

  validate(plan: Plan): ValidationResult {
    const approvedActions: Action[] = [];
    const blockedActions: number[] = [];
    const warnings: string[] = [];
    const reasons: string[] = [];

    for (let i = 0; i < plan.actions.length; i++) {
      const action = plan.actions[i];
      const validation = this.validateAction(action, i);

      if (validation.blocked) {
        blockedActions.push(i);
        reasons.push(`Step ${i}: ${validation.reason}`);
      } else {
        approvedActions.push(action);
        if (validation.warning) {
          warnings.push(`Step ${i}: ${validation.warning}`);
        }
      }
    }

    return {
      safe: blockedActions.length === 0,
      blockedActions,
      warnings,
      approvedActions,
      reasons,
    };
  }

  private validateAction(action: Action, index: number): { 
    blocked: boolean; 
    reason?: string; 
    warning?: string;
  } {
    switch (action.type) {
      case 'evaluate':
        return this.validateEvaluate(action);
      
      case 'navigate':
        return this.validateNavigate(action);
      
      case 'type':
        return this.validateType(action);
      
      case 'wait':
        return this.validateWait(action);
      
      default:
        return { blocked: false };
    }
  }

  private validateEvaluate(action: Action): { blocked: boolean; reason?: string; warning?: string } {
    if (!action.target) {
      return { 
        blocked: true, 
        reason: 'Evaluate action requires a target (JavaScript code)' 
      };
    }

    for (const pattern of this.dangerousPatterns.evaluate) {
      if (action.target.includes(pattern)) {
        return {
          blocked: true,
          reason: `JavaScript contains dangerous pattern: ${pattern}`,
        };
      }
    }

    if (action.target.length > 500) {
      return {
        blocked: true,
        reason: 'JavaScript code is too long (max 500 characters)',
      };
    }

    return { 
      blocked: false,
      warning: 'JavaScript execution should be used sparingly',
    };
  }

  private validateNavigate(action: Action): { blocked: boolean; reason?: string; warning?: string } {
    if (!action.target) {
      return {
        blocked: true,
        reason: 'Navigate action requires a target (URL)',
      };
    }

    for (const pattern of this.dangerousPatterns.navigate) {
      if (action.target.startsWith(pattern)) {
        return {
          blocked: true,
          reason: `URL scheme not allowed: ${pattern}`,
        };
      }
    }

    try {
      const url = new URL(action.target);
      if (!['http:', 'https:'].includes(url.protocol)) {
        return {
          blocked: true,
          reason: 'Only HTTP and HTTPS URLs are allowed',
        };
      }
    } catch {
      return {
        blocked: true,
        reason: 'Invalid URL format',
      };
    }

    return { blocked: false };
  }

  private validateType(action: Action): { blocked: boolean; reason?: string; warning?: string } {
    if (!action.target || !action.value) {
      return {
        blocked: true,
        reason: 'Type action requires both target (selector) and value (text)',
      };
    }

    for (const suspiciousSelector of this.suspiciousSelectors) {
      if (action.target.includes(suspiciousSelector)) {
        return {
          blocked: false,
          warning: `Typing into sensitive field: ${action.target}`,
        };
      }
    }

    if (action.value.length > 1000) {
      return {
        blocked: true,
        reason: 'Text value is too long (max 1000 characters)',
      };
    }

    return { blocked: false };
  }

  private validateWait(action: Action): { blocked: boolean; reason?: string; warning?: string } {
    const timeout = action.timeout || parseInt(action.value || '0', 10);
    
    if (timeout > 30000) {
      return {
        blocked: true,
        reason: 'Wait time exceeds maximum allowed (30 seconds)',
      };
    }

    if (timeout < 0) {
      return {
        blocked: true,
        reason: 'Wait time cannot be negative',
      };
    }

    return { blocked: false };
  }

  getValidationReport(result: ValidationResult): string {
    const lines: string[] = [
      '=== Validation Report ===',
      `Status: ${result.safe ? '✓ SAFE' : '✗ UNSAFE'}`,
      `Approved Actions: ${result.approvedActions.length}`,
      `Blocked Actions: ${result.blockedActions.length}`,
    ];

    if (result.warnings.length > 0) {
      lines.push('\nWarnings:');
      result.warnings.forEach(w => lines.push(`  - ${w}`));
    }

    if (result.reasons.length > 0) {
      lines.push('\nBlocked Reasons:');
      result.reasons.forEach(r => lines.push(`  - ${r}`));
    }

    return lines.join('\n');
  }
}
