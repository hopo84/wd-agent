import fs from 'fs/promises';
import path from 'path';

export class FileService {
  private uploadDir: string;
  private outputDir: string;

  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || './workspace/uploads';
    this.outputDir = process.env.OUTPUT_DIR || './workspace/outputs';
  }

  async ensureDirectories(): Promise<void> {
    await fs.mkdir(this.uploadDir, { recursive: true });
    await fs.mkdir(this.outputDir, { recursive: true });
  }

  async getFileInfo(filePath: string) {
    const stats = await fs.stat(filePath);
    const ext = path.extname(filePath);
    
    return {
      path: filePath,
      name: path.basename(filePath),
      extension: ext,
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime
    };
  }

  async deleteFile(filePath: string): Promise<void> {
    await fs.unlink(filePath);
  }

  async listFiles(directory: 'uploads' | 'outputs'): Promise<string[]> {
    const dir = directory === 'uploads' ? this.uploadDir : this.outputDir;
    const files = await fs.readdir(dir);
    return files.map(file => path.join(dir, file));
  }
}
