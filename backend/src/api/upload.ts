import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { OpenCodeClient } from '../opencode/OpenCodeClient';
import { FileService } from '../services/FileService';

const uploadRouter = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || './workspace/uploads';
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
      'application/vnd.ms-excel', // xls
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
      'text/csv'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'));
    }
  }
});

/**
 * POST /api/upload
 * Upload and process file with OpenCode agent
 */
uploadRouter.post('/', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { task } = req.body;
    if (!task) {
      return res.status(400).json({ error: 'Task description is required' });
    }

    const opencode = new OpenCodeClient(process.env.OPENCODE_WORKSPACE!);
    const fileService = new FileService();

    // Get file info
    const fileInfo = {
      originalName: req.file.originalname,
      filename: req.file.filename,
      path: req.file.path,
      mimetype: req.file.mimetype,
      size: req.file.size
    };

    // Invoke OpenCode agent to process the file
    const result = await opencode.invokeAgent({
      agent: 'file-processor',
      prompt: `
        文件: ${fileInfo.path}
        原始文件名: ${fileInfo.originalName}
        任务: ${task}
        
        请完成以下步骤:
        1. 解析文件内容
        2. 根据任务要求处理数据
        3. 返回处理结果
      `,
      context: {
        file: fileInfo,
        task
      }
    });

    res.json({
      success: true,
      data: {
        file_info: fileInfo,
        result: result.output,
        agent_response: result.raw
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      error: 'File processing failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export { uploadRouter };
