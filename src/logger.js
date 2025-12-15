import fs from 'fs';
import path from 'path';
import csvWriter from 'csv-write-stream';
import { config } from './config.js';

class Logger {
  constructor() {
    this.ensureLogDirectory();
    this.successPath = path.join(config.logging.directory, config.logging.successFile);
    this.errorPath = path.join(config.logging.directory, config.logging.errorFile);

    this.initializeLogFiles();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(config.logging.directory)) {
      fs.mkdirSync(config.logging.directory, { recursive: true });
    }
  }

  initializeLogFiles() {
    // Initialize success log if it doesn't exist
    if (!fs.existsSync(this.successPath)) {
      const writer = csvWriter({
        headers: ['timestamp', 'blend_name', 'transaction_id', 'details']
      });
      writer.pipe(fs.createWriteStream(this.successPath));
      writer.end();
    }

    // Initialize error log if it doesn't exist
    if (!fs.existsSync(this.errorPath)) {
      const writer = csvWriter({
        headers: ['timestamp', 'blend_name', 'error_message', 'details']
      });
      writer.pipe(fs.createWriteStream(this.errorPath));
      writer.end();
    }
  }

  logSuccess(blendName, transactionId, details = '') {
    const writer = csvWriter({ sendHeaders: false });
    writer.pipe(fs.createWriteStream(this.successPath, { flags: 'a' }));

    writer.write({
      timestamp: new Date().toISOString(),
      blend_name: blendName,
      transaction_id: transactionId,
      details: details
    });

    writer.end();
  }

  logError(blendName, errorMessage, details = '') {
    const writer = csvWriter({ sendHeaders: false });
    writer.pipe(fs.createWriteStream(this.errorPath, { flags: 'a' }));

    writer.write({
      timestamp: new Date().toISOString(),
      blend_name: blendName,
      error_message: errorMessage,
      details: details
    });

    writer.end();
  }

  getSuccessLog() {
    if (!fs.existsSync(this.successPath)) {
      return [];
    }
    return fs.readFileSync(this.successPath, 'utf-8');
  }

  getErrorLog() {
    if (!fs.existsSync(this.errorPath)) {
      return [];
    }
    return fs.readFileSync(this.errorPath, 'utf-8');
  }
}

export const logger = new Logger();
