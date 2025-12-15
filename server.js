import express from 'express';
import fileUpload from 'express-fileupload';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { config, validateConfig } from './src/config.js';
import { waxClient } from './src/wax.js';
import { parseCSV, validateBlendData } from './src/parser.js';
import { logger } from './src/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
  useTempFiles: true,
  tempFileDir: '/tmp/'
}));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Store for active operations (in-memory for simplicity)
const activeOperations = new Map();

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Test WAX connection
app.get('/api/test', async (req, res) => {
  try {
    validateConfig();
    const result = await waxClient.testConnection();

    if (result.success) {
      res.json({
        success: true,
        message: 'Successfully connected to WAX network',
        data: {
          chainId: result.data.chain_id,
          headBlock: result.data.head_block_num,
          account: config.wax.account,
          rpcEndpoint: config.wax.rpcEndpoint
        }
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Upload and preview CSV
app.post('/api/upload', async (req, res) => {
  try {
    if (!req.files || !req.files.csvFile) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const csvFile = req.files.csvFile;
    const tempPath = csvFile.tempFilePath;

    // Parse CSV
    const blends = await parseCSV(tempPath);

    // Validate blends
    const validationResults = blends.map((blend, index) => {
      const validation = validateBlendData(blend);
      return {
        index,
        name: blend.name,
        valid: validation.valid,
        errors: validation.errors
      };
    });

    const invalidCount = validationResults.filter(v => !v.valid).length;

    res.json({
      success: true,
      blends,
      validation: validationResults,
      stats: {
        total: blends.length,
        valid: blends.length - invalidCount,
        invalid: invalidCount
      }
    });

    // Clean up temp file
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create blends
app.post('/api/create', async (req, res) => {
  const { blends, dryRun } = req.body;

  if (!blends || !Array.isArray(blends)) {
    return res.status(400).json({ error: 'Invalid blends data' });
  }

  const operationId = Date.now().toString();

  // Set up SSE for real-time updates
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });

  const sendUpdate = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    if (dryRun) {
      sendUpdate({ type: 'info', message: 'Dry run mode - no blends will be created' });
      sendUpdate({ type: 'complete', stats: { total: blends.length, success: 0, failed: 0, dryRun: true } });
      return res.end();
    }

    validateConfig();

    sendUpdate({ type: 'info', message: 'Testing WAX connection...' });
    const connectionTest = await waxClient.testConnection();

    if (!connectionTest.success) {
      sendUpdate({ type: 'error', message: `Connection failed: ${connectionTest.error}` });
      return res.end();
    }

    sendUpdate({ type: 'success', message: 'Connected to WAX network' });

    const stats = {
      total: blends.length,
      success: 0,
      failed: 0
    };

    for (let i = 0; i < blends.length; i++) {
      const blend = blends[i];
      sendUpdate({
        type: 'progress',
        current: i + 1,
        total: blends.length,
        blendName: blend.name
      });

      let success = false;
      let lastError = null;

      for (let attempt = 0; attempt < config.retry.maxRetries; attempt++) {
        const result = await waxClient.createBlend(blend);

        if (result.success) {
          sendUpdate({
            type: 'blend-success',
            blendName: blend.name,
            transactionId: result.transactionId,
            current: i + 1,
            total: blends.length
          });
          logger.logSuccess(blend.name, result.transactionId);
          stats.success++;
          success = true;
          break;
        } else {
          lastError = result.error;
          if (attempt < config.retry.maxRetries - 1) {
            sendUpdate({
              type: 'retry',
              blendName: blend.name,
              attempt: attempt + 2,
              maxAttempts: config.retry.maxRetries
            });
          }
        }
      }

      if (!success) {
        sendUpdate({
          type: 'blend-error',
          blendName: blend.name,
          error: lastError,
          current: i + 1,
          total: blends.length
        });
        logger.logError(blend.name, lastError);
        stats.failed++;
      }
    }

    sendUpdate({ type: 'complete', stats });
    res.end();

  } catch (error) {
    sendUpdate({ type: 'error', message: error.message });
    res.end();
  }
});

// Delete blends
app.post('/api/delete', async (req, res) => {
  const { startId, endId, dryRun } = req.body;

  if (!startId || !endId) {
    return res.status(400).json({ error: 'Start and end IDs are required' });
  }

  if (startId > endId) {
    return res.status(400).json({ error: 'Start ID must be less than or equal to end ID' });
  }

  // Set up SSE
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });

  const sendUpdate = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    if (dryRun) {
      const count = endId - startId + 1;
      sendUpdate({ type: 'info', message: `Dry run - would delete ${count} blends` });
      sendUpdate({ type: 'complete', stats: { total: count, success: 0, failed: 0, dryRun: true } });
      return res.end();
    }

    validateConfig();

    sendUpdate({ type: 'info', message: 'Testing WAX connection...' });
    const connectionTest = await waxClient.testConnection();

    if (!connectionTest.success) {
      sendUpdate({ type: 'error', message: `Connection failed: ${connectionTest.error}` });
      return res.end();
    }

    sendUpdate({ type: 'success', message: 'Connected to WAX network' });

    const count = endId - startId + 1;
    const stats = {
      total: count,
      success: 0,
      failed: 0
    };

    for (let blendId = startId; blendId <= endId; blendId++) {
      const current = blendId - startId + 1;

      sendUpdate({
        type: 'progress',
        current,
        total: count,
        blendId
      });

      const result = await waxClient.deleteBlend(blendId);

      if (result.success) {
        sendUpdate({
          type: 'blend-success',
          blendId,
          transactionId: result.transactionId,
          current,
          total: count
        });
        logger.logSuccess(`Blend #${blendId}`, result.transactionId, 'Deletion');
        stats.success++;
      } else {
        sendUpdate({
          type: 'blend-error',
          blendId,
          error: result.error,
          current,
          total: count
        });
        logger.logError(`Blend #${blendId}`, result.error, 'Deletion');
        stats.failed++;
      }
    }

    sendUpdate({ type: 'complete', stats });
    res.end();

  } catch (error) {
    sendUpdate({ type: 'error', message: error.message });
    res.end();
  }
});

// Get logs
app.get('/api/logs', (req, res) => {
  try {
    const successLog = logger.getSuccessLog();
    const errorLog = logger.getErrorLog();

    res.json({
      success: true,
      logs: {
        success: successLog,
        errors: errorLog
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Serve main app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         🚀  WAX Bulk Blends Dashboard                      ║
║                                                            ║
║         Server running on:                                 ║
║         http://localhost:${PORT}                              ║
║                                                            ║
║         Ready to manage your NeftyBlocks blends! ✨        ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
});

export default app;
