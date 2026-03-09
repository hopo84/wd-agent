import { Router, Request, Response } from 'express';
import { OpenCodeClient } from '../opencode/OpenCodeClient';
import { z } from 'zod';

const chartRouter = Router();

const ChartRequestSchema = z.object({
  data: z.record(z.any()),
  type: z.enum(['bar', 'line', 'pie', 'scatter', 'heatmap']),
  title: z.string().optional(),
  options: z.record(z.any()).optional()
});

/**
 * POST /api/charts/generate
 * Generate chart from data
 */
chartRouter.post('/generate', async (req: Request, res: Response) => {
  try {
    const validated = ChartRequestSchema.parse(req.body);
    
    const opencode = new OpenCodeClient(process.env.OPENCODE_WORKSPACE!);
    
    const result = await opencode.invokeAgent({
      agent: 'chart-maker',
      prompt: `
        生成 ${validated.type} 图表:
        
        数据: ${JSON.stringify(validated.data, null, 2)}
        标题: ${validated.title || '图表'}
        选项: ${JSON.stringify(validated.options || {}, null, 2)}
        
        请使用 MCP chart-generator 工具生成高质量的图表,
        保存到 workspace/outputs 目录,
        返回文件路径。
      `
    });

    res.json({
      success: true,
      chart_url: result.output,
      details: result.raw
    });

  } catch (error) {
    console.error('Chart generation error:', error);
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    res.status(500).json({
      error: 'Chart generation failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export { chartRouter };
