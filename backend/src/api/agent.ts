import { Router, Request, Response } from 'express';
import { OpenCodeClient } from '../opencode/OpenCodeClient';

const agentRouter = Router();

/**
 * GET /api/agents
 * List available agents
 */
agentRouter.get('/', async (req: Request, res: Response) => {
  try {
    const opencode = new OpenCodeClient(process.env.OPENCODE_WORKSPACE!);
    const agents = await opencode.listAgents();
    
    res.json({
      success: true,
      agents
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to list agents',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/agents/invoke
 * Invoke an agent with a prompt
 */
agentRouter.post('/invoke', async (req: Request, res: Response) => {
  try {
    const { agent, prompt, context } = req.body;
    
    if (!agent || !prompt) {
      return res.status(400).json({
        error: 'Agent and prompt are required'
      });
    }
    
    const opencode = new OpenCodeClient(process.env.OPENCODE_WORKSPACE!);
    const result = await opencode.invokeAgent({
      agent,
      prompt,
      context
    });
    
    res.json({
      success: true,
      result: result.output,
      raw: result.raw
    });
  } catch (error) {
    res.status(500).json({
      error: 'Agent invocation failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export { agentRouter };
