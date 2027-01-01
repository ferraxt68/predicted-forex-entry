// Ferra Steady Forex entrypoint: hand the bind receipt to the scorer.
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const receiptName = 'PREDICTED.json';

mkdirSync(outputDir, { recursive: true });
copyFileSync(join(botDir, receiptName), join(outputDir, receiptName));
console.log('Ferra Steady Forex: PREDICTED.json copied to output.');
