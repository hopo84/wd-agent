import { spawn } from 'child_process';
import path from 'path';

export interface AgentInvokeOptions {
  agent: string;
  prompt: string;
  context?: any;
  timeout?: number;
}

export interface AgentResult {
  output: string;
  raw: string;
  exitCode: number;
}

export class OpenCodeClient {
  private workspacePath: string;

  constructor(workspacePath: string) {
    this.workspacePath = workspacePath;
  }

  /**
   * Invoke an OpenCode agent
   */
  async invokeAgent(options: AgentInvokeOptions): Promise<AgentResult> {
    const { agent, prompt, context, timeout = 300000 } = options;

    return new Promise((resolve, reject) => {
      const fullPrompt = this.buildPrompt(prompt, context);
      
      // Spawn OpenCode process
      const proc = spawn('opencode', [
        '--non-interactive',
        '--agent', agent,
        '--workspace', this.workspacePath,
        '--prompt', fullPrompt
      ], {
        cwd: this.workspacePath,
        env: {
          ...process.env,
          OPENCODE_NON_INTERACTIVE: 'true'
        }
      });

      let stdout = '';
      let stderr = '';
      let timedOut = false;

      const timer = setTimeout(() => {
        timedOut = true;
        proc.kill();
        reject(new Error(`Agent invocation timed out after ${timeout}ms`));
      }, timeout);

      proc.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      proc.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      proc.on('close', (code) => {
        clearTimeout(timer);
        
        if (timedOut) return;

        if (code === 0) {
          resolve({
            output: this.parseOutput(stdout),
            raw: stdout,
            exitCode: code || 0
          });
        } else {
          reject(new Error(`Agent failed with code ${code}: ${stderr}`));
        }
      });

      proc.on('error', (error) => {
        clearTimeout(timer);
        reject(new Error(`Failed to spawn OpenCode: ${error.message}`));
      });
    });
  }

  /**
   * List available agents
   */
  async listAgents(): Promise<string[]> {
    // This would read from ~/.config/opencode/agents/ and .opencode/agents/
    // For now, return hardcoded list
    return [
      'build',
      'plan',
      'general',
      'explore',
      'file-processor',
      'chart-maker',
      'presentation-builder',
      'data-analyst'
    ];
  }

  /**
   * Build full prompt with context
   */
  private buildPrompt(prompt: string, context?: any): string {
    if (!context) return prompt;
    
    return `${prompt}\n\n## Context\n\`\`\`json\n${JSON.stringify(context, null, 2)}\n\`\`\``;
  }

  /**
   * Parse OpenCode output to extract actual result
   * OpenCode's CLI output may include UI elements and metadata
   */
  private parseOutput(raw: string): string {
    // Simple extraction - in production, use more sophisticated parsing
    // Look for common patterns like file paths, JSON, etc.
    
    // Try to extract JSON if present
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch {
        // Not valid JSON, continue
      }
    }

    // Try to extract file paths
    const pathMatch = raw.match(/\/[\w\/\-\.]+\.(png|jpg|svg|pptx|xlsx|pdf)/);
    if (pathMatch) {
      return pathMatch[0];
    }

    // Return raw output as fallback
    return raw.trim();
  }
}
