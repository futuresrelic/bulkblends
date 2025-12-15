import chalk from 'chalk';

export function displayBlendPreview(blends) {
  console.log(chalk.cyan.bold('\n=== BLEND PREVIEW ===\n'));
  console.log(chalk.gray(`Total blends to create: ${blends.length}\n`));

  blends.forEach((blend, index) => {
    console.log(chalk.yellow(`[${index + 1}/${blends.length}] ${blend.name}`));

    try {
      const ingredients = JSON.parse(blend.ingredients);
      console.log(chalk.gray(`  Collection: ${blend.collection_name}`));
      console.log(chalk.gray(`  Ingredients (${ingredients.length}):`));
      ingredients.forEach((ing, i) => {
        console.log(chalk.gray(`    ${i + 1}. Template ${ing.template_id} x${ing.amount}`));
      });

      const rolls = JSON.parse(blend.rolls);
      console.log(chalk.gray(`  Possible outcomes (${rolls.length}):`));
      rolls.forEach((roll, i) => {
        const totalResults = roll.results.length;
        console.log(chalk.gray(`    ${i + 1}. ${roll.odds}% chance → ${totalResults} result(s)`));
      });

      if (blend.category) {
        console.log(chalk.gray(`  Category: ${blend.category}`));
      }

      if (blend.is_hidden === 'true' || blend.is_hidden === true || blend.is_hidden === 1) {
        console.log(chalk.red('  ⚠ Hidden blend'));
      }

    } catch (e) {
      console.log(chalk.red(`  Error parsing blend data: ${e.message}`));
    }

    console.log('');
  });

  console.log(chalk.cyan('='.repeat(50)));
}

export function displayBlendSummary(blend) {
  console.log(chalk.cyan('\n--- Blend Details ---'));
  console.log(chalk.white(`Name: ${blend.name}`));
  console.log(chalk.white(`Collection: ${blend.collection_name}`));

  try {
    const ingredients = JSON.parse(blend.ingredients);
    console.log(chalk.white(`Ingredients: ${ingredients.length} item(s)`));

    const rolls = JSON.parse(blend.rolls);
    const totalOdds = rolls.reduce((sum, roll) => sum + roll.odds, 0);
    console.log(chalk.white(`Total Roll Odds: ${totalOdds}`));
  } catch (e) {
    console.log(chalk.red(`Error: ${e.message}`));
  }
}

export function displayDeletePreview(startId, endId) {
  const count = endId - startId + 1;
  console.log(chalk.cyan.bold('\n=== DELETE PREVIEW ===\n'));
  console.log(chalk.yellow(`Blend ID Range: ${startId} to ${endId}`));
  console.log(chalk.yellow(`Total blends to delete: ${count}`));
  console.log(chalk.red.bold('\n⚠ WARNING: This action cannot be undone!\n'));
  console.log(chalk.cyan('='.repeat(50)));
}

export function displayStatistics(stats) {
  console.log(chalk.cyan.bold('\n=== EXECUTION STATISTICS ===\n'));
  console.log(chalk.green(`✓ Successful: ${stats.success}`));
  console.log(chalk.red(`✗ Failed: ${stats.failed}`));
  console.log(chalk.yellow(`⊙ Total: ${stats.total}`));

  if (stats.duration) {
    console.log(chalk.gray(`\nDuration: ${(stats.duration / 1000).toFixed(2)}s`));
  }

  console.log(chalk.cyan('\n' + '='.repeat(50)));
}
