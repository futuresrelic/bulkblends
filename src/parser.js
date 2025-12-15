import fs from 'fs';
import csv from 'csv-parser';

export async function parseCSV(filePath) {
  const blends = [];

  return new Promise((resolve, reject) => {
    if (!fs.existsSync(filePath)) {
      reject(new Error(`CSV file not found: ${filePath}`));
      return;
    }

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        blends.push(row);
      })
      .on('end', () => {
        resolve(blends);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

export function validateBlendData(blendData) {
  const errors = [];

  if (!blendData.authorized_account) {
    errors.push('Missing authorized_account');
  }

  if (!blendData.name) {
    errors.push('Missing name');
  }

  if (!blendData.collection_name) {
    errors.push('Missing collection_name');
  }

  if (!blendData.ingredients) {
    errors.push('Missing ingredients');
  } else {
    try {
      JSON.parse(blendData.ingredients);
    } catch (e) {
      errors.push('Invalid JSON in ingredients field');
    }
  }

  if (!blendData.rolls) {
    errors.push('Missing rolls');
  } else {
    try {
      JSON.parse(blendData.rolls);
    } catch (e) {
      errors.push('Invalid JSON in rolls field');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
