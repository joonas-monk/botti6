/**
 * src/index.ts
 * BotTI6 – käynnistyspiste.
 *
 * Käynnistää interaktiivisen CLI-botin readline-rajapinnan avulla.
 * Käytä: npm start  tai  tsx src/index.ts
 */

import * as readline from 'readline';
import { Bot } from './bot';

// Lue ympäristömuuttujat (valinnaiset)
const botName = process.env.BOT_NAME ?? 'BotTI6';
const botVersion = process.env.BOT_VERSION ?? '1.0.0';

const bot = new Bot({ name: botName, version: botVersion });
const config = bot.getConfig();

// ---------------------------------------------------------------------------
// Readline-rajapinta
// ---------------------------------------------------------------------------

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// ---------------------------------------------------------------------------
// Apufunktiot
// ---------------------------------------------------------------------------

function printBanner(): void {
  const title = `  🤖  ${config.name} v${config.version}  `;
  const border = '═'.repeat(title.length);
  console.log(`╔${border}╗`);
  console.log(`║${title}║`);
  console.log(`╚${border}╝`);
  console.log('Kirjoita /help nähdäksesi komennot.');
  console.log('Kirjoita /quit tai /exit lopettaaksesi.\n');
}

/**
 * Käsittelee yhden syöterivin.
 * @returns false jos ohjelma pitäisi lopettaa, muuten true
 */
function handleInput(input: string): boolean {
  const trimmed = input.trim();

  if (trimmed === '/quit' || trimmed === '/exit') {
    console.log('\nHeippa! 👋\n');
    return false;
  }

  if (!trimmed) {
    prompt();
    return true;
  }

  const response = bot.processMessage(trimmed);
  const prefix = response.isError ? '⚠️  ' : '🤖  ';
  console.log(`${prefix}${response.text}\n`);
  return true;
}

function prompt(): void {
  rl.question('> ', (input) => {
    const shouldContinue = handleInput(input);
    if (shouldContinue) {
      prompt();
    } else {
      rl.close();
    }
  });
}

// ---------------------------------------------------------------------------
// Käynnistys
// ---------------------------------------------------------------------------

// Siisti Ctrl+C-käsittely
process.on('SIGINT', () => {
  console.log('\n\nHeippa! 👋\n');
  rl.close();
  process.exit(0);
});

printBanner();
prompt();
