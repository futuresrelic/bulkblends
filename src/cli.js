#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { config, validateConfig } from './config.js';
import { waxClient } from './wax.js';
import { parseCSV, validateBlendData } from './parser.js';
import { logger } from './logger.js';
import { displayBlendPreview, displayDeletePreview, displayStatistics } from './preview.js';
import readline from 'readline';

const program = new Command();

program
  .name('blends')
  .description('CLI tool for bulk creation and deletion of NeftyBlocks blends on WAX')
  .version('2.0.0');

// Helper function to prompt user for confirmation
function promptConfirmation(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(chalk.yellow(`${question} (y/n): `), (answer) => {
      rl.close();
      resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
    });
  });
}

// CREATE command
program
  .command('create')
  .description('Create blends from CSV file')
  .option('-f, --file <path>', 'Path to CSV file', 'blends.csv')
  .option('--dry-run', 'Preview blends without creating them')
  .option('-y, --yes', 'Skip confirmation prompt')
  .action(async (options) => {
    try {
      console.log(chalk.blue.bold('\n🚀 WAX Bulk Blend Creator\n'));

      // Validate configuration
      validateConfig();

      // Parse CSV file
      const spinner = ora('Loading blends from CSV...').start();
      const blends = await parseCSV(options.file);
      spinner.succeed(`Loaded ${blends.length} blend(s) from ${options.file}`);

      // Validate blend data
      const invalidBlends = [];
      blends.forEach((blend, index) => {
        const validation = validateBlendData(blend);
        if (!validation.valid) {
          invalidBlends.push({ index: index + 1, name: blend.name, errors: validation.errors });
        }
      });

      if (invalidBlends.length > 0) {
        console.log(chalk.red('\n❌ Found invalid blends:'));
        invalidBlends.forEach(({ index, name, errors }) => {
          console.log(chalk.red(`  [${index}] ${name}:`));
          errors.forEach(error => console.log(chalk.red(`    - ${error}`)));
        });
        process.exit(1);
      }

      // Display preview
      displayBlendPreview(blends);

      if (options.dryRun) {
        console.log(chalk.yellow('\n✓ Dry run complete - no blends were created\n'));
        return;
      }

      // Confirm execution
      if (!options.yes) {
        const confirmed = await promptConfirmation('Do you want to proceed with creating these blends?');
        if (!confirmed) {
          console.log(chalk.gray('\nOperation cancelled.\n'));
          return;
        }
      }

      // Test WAX connection
      spinner.start('Testing WAX connection...');
      const connectionTest = await waxClient.testConnection();
      if (!connectionTest.success) {
        spinner.fail('Failed to connect to WAX network');
        console.log(chalk.red(`Error: ${connectionTest.error}`));
        process.exit(1);
      }
      spinner.succeed('Connected to WAX network');

      // Create blends
      const stats = {
        total: blends.length,
        success: 0,
        failed: 0,
        duration: 0
      };

      const startTime = Date.now();

      for (let i = 0; i < blends.length; i++) {
        const blend = blends[i];
        const blendSpinner = ora(`[${i + 1}/${blends.length}] Creating "${blend.name}"...`).start();

        let success = false;
        let lastError = null;

        for (let attempt = 0; attempt < config.retry.maxRetries; attempt++) {
          const result = await waxClient.createBlend(blend);

          if (result.success) {
            blendSpinner.succeed(`[${i + 1}/${blends.length}] Created "${blend.name}" (TX: ${result.transactionId})`);
            logger.logSuccess(blend.name, result.transactionId, `Attempt ${attempt + 1}`);
            stats.success++;
            success = true;
            break;
          } else {
            lastError = result.error;
            if (attempt < config.retry.maxRetries - 1) {
              blendSpinner.text = `[${i + 1}/${blends.length}] Retrying "${blend.name}" (${attempt + 2}/${config.retry.maxRetries})...`;
            }
          }
        }

        if (!success) {
          blendSpinner.fail(`[${i + 1}/${blends.length}] Failed to create "${blend.name}" after ${config.retry.maxRetries} attempts`);
          logger.logError(blend.name, lastError, `All ${config.retry.maxRetries} attempts failed`);
          stats.failed++;
        }
      }

      stats.duration = Date.now() - startTime;

      // Display statistics
      displayStatistics(stats);

      console.log(chalk.gray(`\nLogs saved to:`));
      console.log(chalk.gray(`  Success: ${config.logging.directory}/${config.logging.successFile}`));
      console.log(chalk.gray(`  Errors:  ${config.logging.directory}/${config.logging.errorFile}\n`));

    } catch (error) {
      console.error(chalk.red(`\n❌ Error: ${error.message}\n`));
      process.exit(1);
    }
  });

// DELETE command
program
  .command('delete')
  .description('Delete blends by ID range')
  .requiredOption('-s, --start <id>', 'Start blend ID', parseInt)
  .requiredOption('-e, --end <id>', 'End blend ID', parseInt)
  .option('-a, --account <name>', 'Authorized account (defaults to WAX_ACCOUNT from .env)')
  .option('--dry-run', 'Preview deletion without executing')
  .option('-y, --yes', 'Skip confirmation prompt')
  .action(async (options) => {
    try {
      console.log(chalk.blue.bold('\n🗑️  WAX Bulk Blend Deleter\n'));

      // Validate configuration
      validateConfig();

      // Validate ID range
      if (options.start > options.end) {
        throw new Error('Start ID must be less than or equal to end ID');
      }

      // Display preview
      displayDeletePreview(options.start, options.end);

      if (options.dryRun) {
        console.log(chalk.yellow('\n✓ Dry run complete - no blends were deleted\n'));
        return;
      }

      // Confirm execution
      if (!options.yes) {
        const confirmed = await promptConfirmation('⚠️  Are you ABSOLUTELY SURE you want to delete these blends?');
        if (!confirmed) {
          console.log(chalk.gray('\nOperation cancelled.\n'));
          return;
        }
      }

      // Test WAX connection
      const spinner = ora('Testing WAX connection...').start();
      const connectionTest = await waxClient.testConnection();
      if (!connectionTest.success) {
        spinner.fail('Failed to connect to WAX network');
        console.log(chalk.red(`Error: ${connectionTest.error}`));
        process.exit(1);
      }
      spinner.succeed('Connected to WAX network');

      // Delete blends
      const count = options.end - options.start + 1;
      const stats = {
        total: count,
        success: 0,
        failed: 0,
        duration: 0
      };

      const startTime = Date.now();

      for (let blendId = options.start; blendId <= options.end; blendId++) {
        const index = blendId - options.start + 1;
        const blendSpinner = ora(`[${index}/${count}] Deleting blend ID ${blendId}...`).start();

        const result = await waxClient.deleteBlend(blendId, options.account);

        if (result.success) {
          blendSpinner.succeed(`[${index}/${count}] Deleted blend ID ${blendId} (TX: ${result.transactionId})`);
          logger.logSuccess(`Blend #${blendId}`, result.transactionId, 'Deletion');
          stats.success++;
        } else {
          blendSpinner.warn(`[${index}/${count}] Failed to delete blend ID ${blendId}: ${result.error}`);
          logger.logError(`Blend #${blendId}`, result.error, 'Deletion failed');
          stats.failed++;
        }
      }

      stats.duration = Date.now() - startTime;

      // Display statistics
      displayStatistics(stats);

      console.log(chalk.gray(`\nLogs saved to:`));
      console.log(chalk.gray(`  Success: ${config.logging.directory}/${config.logging.successFile}`));
      console.log(chalk.gray(`  Errors:  ${config.logging.directory}/${config.logging.errorFile}\n`));

    } catch (error) {
      console.error(chalk.red(`\n❌ Error: ${error.message}\n`));
      process.exit(1);
    }
  });

// PREVIEW command
program
  .command('preview')
  .description('Preview blends from CSV file without creating them')
  .option('-f, --file <path>', 'Path to CSV file', 'blends.csv')
  .action(async (options) => {
    try {
      console.log(chalk.blue.bold('\n👁️  Blend Preview\n'));

      const spinner = ora('Loading blends from CSV...').start();
      const blends = await parseCSV(options.file);
      spinner.succeed(`Loaded ${blends.length} blend(s) from ${options.file}`);

      displayBlendPreview(blends);

      console.log(chalk.green('\n✓ Preview complete\n'));

    } catch (error) {
      console.error(chalk.red(`\n❌ Error: ${error.message}\n`));
      process.exit(1);
    }
  });

// TEST command
program
  .command('test')
  .description('Test WAX connection and configuration')
  .action(async () => {
    try {
      console.log(chalk.blue.bold('\n🔧 Testing Configuration\n'));

      // Validate configuration
      const spinner = ora('Validating configuration...').start();
      validateConfig();
      spinner.succeed('Configuration is valid');

      console.log(chalk.gray(`  Account: ${config.wax.account}`));
      console.log(chalk.gray(`  RPC Endpoint: ${config.wax.rpcEndpoint}`));
      console.log(chalk.gray(`  Contract: ${config.nefty.contract}\n`));

      // Test connection
      spinner.start('Testing WAX connection...');
      const result = await waxClient.testConnection();

      if (result.success) {
        spinner.succeed('Successfully connected to WAX network');
        console.log(chalk.gray(`  Chain ID: ${result.data.chain_id}`));
        console.log(chalk.gray(`  Head Block: ${result.data.head_block_num}`));
        console.log(chalk.green('\n✓ All tests passed\n'));
      } else {
        spinner.fail('Failed to connect to WAX network');
        console.log(chalk.red(`  Error: ${result.error}\n`));
        process.exit(1);
      }

    } catch (error) {
      console.error(chalk.red(`\n❌ Error: ${error.message}\n`));
      process.exit(1);
    }
  });

program.parse();
