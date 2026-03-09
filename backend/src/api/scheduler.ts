import { Router, Request, Response } from 'express';
import { SchedulerService } from '../scheduler/SchedulerService';
import { z } from 'zod';

const schedulerRouter = Router();

const CreateTaskSchema = z.object({
  name: z.string(),
  cron: z.string(),
  agent: z.string(),
  prompt: z.string(),
  enabled: z.boolean().optional().default(true)
});

const UpdateTaskSchema = CreateTaskSchema.partial();

/**
 * GET /api/scheduler/tasks
 * List all scheduled tasks
 */
schedulerRouter.get('/tasks', async (req: Request, res: Response) => {
  try {
    const scheduler = SchedulerService.getInstance();
    const tasks = await scheduler.listTasks();
    
    res.json({
      success: true,
      tasks
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to list tasks',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/scheduler/tasks
 * Create a new scheduled task
 */
schedulerRouter.post('/tasks', async (req: Request, res: Response) => {
  try {
    const validated = CreateTaskSchema.parse(req.body);
    
    const scheduler = SchedulerService.getInstance();
    const task = await scheduler.createTask(validated);
    
    res.status(201).json({
      success: true,
      task
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }
    
    res.status(500).json({
      error: 'Failed to create task',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * PUT /api/scheduler/tasks/:id
 * Update a scheduled task
 */
schedulerRouter.put('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const validated = UpdateTaskSchema.parse(req.body);
    
    const scheduler = SchedulerService.getInstance();
    const task = await scheduler.updateTask(id, validated);
    
    res.json({
      success: true,
      task
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }
    
    res.status(500).json({
      error: 'Failed to update task',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * DELETE /api/scheduler/tasks/:id
 * Delete a scheduled task
 */
schedulerRouter.delete('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const scheduler = SchedulerService.getInstance();
    await scheduler.deleteTask(id);
    
    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to delete task',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/scheduler/tasks/:id/run
 * Manually trigger a task
 */
schedulerRouter.post('/tasks/:id/run', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const scheduler = SchedulerService.getInstance();
    await scheduler.runTask(id);
    
    res.json({
      success: true,
      message: 'Task triggered successfully'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to run task',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export { schedulerRouter };
