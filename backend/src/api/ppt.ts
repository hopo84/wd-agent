import { Router, Request, Response } from 'express';
import { OpenCodeClient } from '../opencode/OpenCodeClient';
import { z } from 'zod';

const pptRouter = Router();

const SlideSchema = z.object({
  title: z.string(),
  bullets: z.array(z.string()),
  image: z.string().optional()
});

const PPTRequestSchema = z.object({
  title: z.string(),
  slides: z.array(SlideSchema),
  template: z.string().optional()
});

/**
 * POST /api/ppt/create
 * Create PowerPoint presentation
 */
pptRouter.post('/create', async (req: Request, res: Response) => {
  try {
    const validated = PPTRequestSchema.parse(req.body);
    
    const opencode = new OpenCodeClient(process.env.OPENCODE_WORKSPACE!);
    
    const result = await opencode.invokeAgent({
      agent: 'presentation-builder',
      prompt: `
        创建 PowerPoint 演示文稿:
        
        标题: ${validated.title}
        
        幻灯片内容:
        ${JSON.stringify(validated.slides, null, 2)}
        
        ${validated.template ? `模板: ${validated.template}` : ''}
        
        请使用 MCP ppt-generator 工具创建专业的 PPT,
        保存到 workspace/outputs 目录,
        返回文件路径。
      `
    });

    res.json({
      success: true,
      ppt_url: result.output,
      details: result.raw
    });

  } catch (error) {
    console.error('PPT creation error:', error);
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    res.status(500).json({
      error: 'PPT creation failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export { pptRouter };
