/**
 * src/commands.ts
 * Komentorekisteri ja komentojärjestelmä BotTI6-botille.
 */

// ---------------------------------------------------------------------------
// Tyypit
// ---------------------------------------------------------------------------

/** Komennon suorituksen kontekstitiedot */
export interface CommandContext {
  timestamp: Date;
  userId?: string;
}

/** Komennon suorituksen tulos */
export interface CommandResult {
  success: boolean;
  message: string;
  data?: unknown;
}

/** Komentojen käsittelijäfunktio */
export type CommandHandler = (
  args: string[],
  context: CommandContext
) => CommandResult;

/** Komennon määritelmä */
export interface CommandDefinition {
  name: string;
  description: string;
  usage: string;
  handler: CommandHandler;
}

// ---------------------------------------------------------------------------
// CommandRegistry
// ---------------------------------------------------------------------------

/**
 * Komentorekisteri, johon kaikki komennot rekisteröidään.
 * Hoitaa myös komennon reitityksen syöteriviltä.
 */
export class CommandRegistry {
  private readonly commands: Map<string, CommandDefinition> = new Map();

  /**
   * Rekisteröi uuden komennon. Korvaa saman nimisen, jos se on jo olemassa.
   */
  register(command: CommandDefinition): void {
    this.commands.set(command.name.toLowerCase(), command);
  }

  /**
   * Suorittaa komennon syöterivin perusteella.
   * @param input  Koko syöterivi, esim. "/echo hei maailma"
   * @param context Suorituskonteksti
   */
  execute(input: string, context: CommandContext): CommandResult {
    if (!input.startsWith('/')) {
      return {
        success: false,
        message: 'Syöte ei ole komento (komennot alkavat /-merkillä).',
      };
    }

    const parts = input.slice(1).trim().split(/\s+/);
    const name = parts[0].toLowerCase();
    const args = parts.slice(1).filter(Boolean);

    const command = this.commands.get(name);
    if (!command) {
      return {
        success: false,
        message: `Tuntematon komento: /${name}. Kirjoita /help nähdäksesi komennot.`,
      };
    }

    try {
      return command.handler(args, context);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Tuntematon virhe';
      return {
        success: false,
        message: `Virhe suoritettaessa komentoa /${name}: ${msg}`,
      };
    }
  }

  /** Palauttaa kaikki rekisteröidyt komennot taulukkona. */
  getAll(): CommandDefinition[] {
    return Array.from(this.commands.values());
  }

  /** Tarkistaa onko komento rekisteröity (case-insensitive). */
  has(name: string): boolean {
    return this.commands.has(name.toLowerCase());
  }

  /** Palauttaa yksittäisen komennon määritelmän, tai undefined. */
  get(name: string): CommandDefinition | undefined {
    return this.commands.get(name.toLowerCase());
  }
}
