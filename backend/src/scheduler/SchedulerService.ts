import cron from 'node-cron';
import { OpenCodeClient } from '../opencode/OpenCodeClient';

export interface ScheduledTask {
  id: string;
  name: string;
  cron: string;
  agent: string;
  prompt: string;
  enabled: boolean;
  lastRun?: Date;
  nextRun?: Date;
}

export class SchedulerService {
  private static instance: SchedulerService;
  private tasks: Map<string, { task: ScheduledTask; job: cron.ScheduledTask }> = new Map();
  private opencode: OpenCodeClient;

  private constructor() {
    this.opencode = new OpenCodeClient(process.env.OPENCODE_WORKSPACE!);
  }

  static getInstance(): SchedulerService {
    if (!SchedulerService.instance) {
      SchedulerService.instance = new SchedulerService();
    }
    return SchedulerService.instance;
  }

  async initialize(): Promise<void> {
    // Load tasks from database (if using persistence)
    // For now, just log initialization
    console.log('Scheduler service initialized');
  }

  async createTask(taskData: Omit<ScheduledTask, 'id'>): Promise<ScheduledTask> {
    const id = this.generateId();
    const task: ScheduledTask = {
      id,
      ...taskData
    };

    // Validate cron expression
    if (!cron.validate(task.cron)) {
      throw new Error(`Invalid cron expression: ${task.cron}`);
    }

    // Create cron job
    const job = cron.schedule(task.cron, async () => {
      await this.executeTask(task);
    }, {
      scheduled: task.enabled,
      timezone: process.env.SCHEDULER_TIMEZONE || 'Asia/Shanghai'
    });

    this.tasks.set(id, { task, job });

    console.log(`✅ Created scheduled task: ${task.name} (${task.cron})`);

    return task;
  }

  async listTasks(): Promise<ScheduledTask[]> {
    return Array.from(this.tasks.values()).map(({ task }) => task);
  }

  async getTask(id: string): Promise<ScheduledTask | null> {
    const item = this.tasks.get(id);
    return item ? item.task : null;
  }

  async updateTask(id: string, updates: Partial<ScheduledTask>): Promise<ScheduledTask> {
    const item = this.tasks.get(id);
    if (!item) {
      throw new Error(`Task not found: ${id}`);
    }

    // Stop existing job
    item.job.stop();

    // Update task
    const updatedTask: ScheduledTask = {
      ...item.task,
      ...updates
    };

    // Create new job if cron changed
    if (updates.cron && updates.cron !== item.task.cron) {
      if (!cron.validate(updates.cron)) {
        throw new Error(`Invalid cron expression: ${updates.cron}`);
      }

      const newJob = cron.schedule(updatedTask.cron, async () => {
        await this.executeTask(updatedTask);
      }, {
        scheduled: updatedTask.enabled,
        timezone: process.env.SCHEDULER_TIMEZONE || 'Asia/Shanghai'
      });

      this.tasks.set(id, { task: updatedTask, job: newJob });
    } else {
      // Just update task data and restart job
      if (updatedTask.enabled) {
        item.job.start();
      }
      this.tasks.set(id, { task: updatedTask, job: item.job });
    }

    console.log(`📝 Updated scheduled task: ${updatedTask.name}`);

    return updatedTask;
  }

  async deleteTask(id: string): Promise<void> {
    const item = this.tasks.get(id);
    if (!item) {
      throw new Error(`Task not found: ${id}`);
    }

    item.job.stop();
    this.tasks.delete(id);

    console.log(`🗑️  Deleted scheduled task: ${item.task.name}`);
  }

  async runTask(id: string): Promise<void> {
    const item = this.tasks.get(id);
    if (!item) {
      throw new Error(`Task not found: ${id}`);
    }

    await this.executeTask(item.task);
  }

  private async executeTask(task: ScheduledTask): Promise<void> {
    console.log(`⏰ Executing scheduled task: ${task.name}`);

    try {
      const result = await this.opencode.invokeAgent({
        agent: task.agent,
        prompt: task.prompt,
        timeout: 600000 // 10 minutes for scheduled tasks
      });

      // Update last run time
      const item = this.tasks.get(task.id);
      if (item) {
        item.task.lastRun = new Date();
      }

      console.log(`✅ Task completed: ${task.name}`);
      console.log(`Result: ${result.output}`);

    } catch (error) {
      console.error(`❌ Task failed: ${task.name}`, error);
    }
  }

  private generateId(): string {
    return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
