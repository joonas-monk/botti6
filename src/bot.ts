/**
 * src/bot.ts
 * BotTI6 – pääbottiluokka.
 *
 * Rekisteröi oletuskomennot ja käsittelee käyttäjän syötteen.
 */

import {
  CommandRegistry,
  CommandContext,
  CommandResult,
  CommandDefinition,
} from './commands';

// ---------------------------------------------------------------------------
// Tyypit
// ---------------------------------------------------------------------------

export interface BotConfig {
  name: string;
  version: string;
  startTime: Date;
}

export interface BotResponse {
  text: string;
  isError: boolean;
  timestamp: Date;
}

// ---------------------------------------------------------------------------
// Bot
// ---------------------------------------------------------------------------

export class Bot {
  private readonly registry: CommandRegistry;
  private readonly config: BotConfig;

  constructor(config: Partial<BotConfig> = {}) {
    this.config = {
      name: config.name ?? 'BotTI6',
      version: config.version ?? '1.0.0',
      startTime: config.startTime ?? new Date(),
    };
    this.registry = new CommandRegistry();
    this.registerDefaultCommands();
  }

  // -------------------------------------------------------------------------
  // Sisäiset metodit
  // -------------------------------------------------------------------------

  private registerDefaultCommands(): void {
    // /help – listaa komennot
    this.registry.register({
      name: 'help',
      description: 'Näyttää kaikki saatavilla olevat komennot',
      usage: '/help',
      handler: (): CommandResult => {
        const lines = this.registry
          .getAll()
          .map((cmd) => `  ${cmd.usage.padEnd(22)} – ${cmd.description}`)
          .join('\n');
        return {
          success: true,
          message: `Saatavilla olevat komennot:\n${lines}`,
        };
      },
    });

    // /status – botin tila
    this.registry.register({
      name: 'status',
      description: 'Näyttää botin tilan ja käynnissäoloajan',
      usage: '/status',
      handler: (_args, context): CommandResult => {
        const uptimeSec = Math.floor(
          (context.timestamp.getTime() - this.config.startTime.getTime()) /
            1000
        );
        return {
          success: true,
          message: [
            'Botin tila:',
            `  Nimi:       ${this.config.name}`,
            `  Versio:     ${this.config.version}`,
            `  Käynnissä:  ${uptimeSec}s`,
          ].join('\n'),
        };
      },
    });

    // /echo – toistaa tekstin
    this.registry.register({
      name: 'echo',
      description: 'Toistaa annetun tekstin',
      usage: '/echo <teksti>',
      handler: (args): CommandResult => {
        if (args.length === 0) {
          return { success: false, message: 'Käyttö: /echo <teksti>' };
        }
        return { success: true, message: args.join(' ') };
      },
    });

    // /time – nykyinen aika
    this.registry.register({
      name: 'time',
      description: 'Näyttää nykyisen päivämäärän ja ajan',
      usage: '/time',
      handler: (_args, context): CommandResult => ({
        success: true,
        message: `Nykyinen aika: ${context.timestamp.toLocaleString('fi-FI')}`,
      }),
    });

    // /roll – nopan heitto
    this.registry.register({
      name: 'roll',
      description: 'Heittää nopan (oletuksena d6)',
      usage: '/roll [max]',
      handler: (args): CommandResult => {
        const max = args.length > 0 ? parseInt(args[0], 10) : 6;
        if (isNaN(max) || max < 2) {
          return {
            success: false,
            message:
              'Virheellinen arvo. Käyttö: /roll [max] (max täytyy olla vähintään 2)',
          };
        }
        const result = Math.floor(Math.random() * max) + 1;
        return {
          success: true,
          message: `🎲 Nopan tulos (1–${max}): ${result}`,
        };
      },
    });
  }

  // -------------------------------------------------------------------------
  // Julkinen API
  // -------------------------------------------------------------------------

  /**
   * Käsittelee käyttäjän syötteen ja palauttaa botin vastauksen.
   */
  processMessage(input: string): BotResponse {
    const timestamp = new Date();
    const trimmed = input.trim();

    if (!trimmed) {
      return {
        text: 'Tyhjä viesti. Kirjoita /help nähdäksesi komennot.',
        isError: false,
        timestamp,
      };
    }

    if (trimmed.startsWith('/')) {
      const context: CommandContext = { timestamp };
      const result: CommandResult = this.registry.execute(trimmed, context);
      return {
        text: result.message,
        isError: !result.success,
        timestamp,
      };
    }

    // Tavallinen viesti
    return {
      text: `Sait viestini: "${trimmed}". Kirjoita /help nähdäksesi komennot.`,
      isError: false,
      timestamp,
    };
  }

  /** Palauttaa botin konfiguraation (vain luku). */
  getConfig(): Readonly<BotConfig> {
    return this.config;
  }

  /** Palauttaa komentorekisterin (esim. ulkoisten komentojen lisäämiseksi). */
  getRegistry(): CommandRegistry {
    return this.registry;
  }

  /** Rekisteröi ulkoisen komennon botille. */
  registerCommand(command: CommandDefinition): void {
    this.registry.register(command);
  }
}
