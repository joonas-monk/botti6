/**
 * tests/commands.test.ts
 * Yksikkötestit CommandRegistry-luokalle.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { CommandRegistry, CommandContext } from '../src/commands';

const ctx: CommandContext = { timestamp: new Date() };

// ---------------------------------------------------------------------------
// Rekisteröinti
// ---------------------------------------------------------------------------

describe('CommandRegistry – rekisteröinti', () => {
  let registry: CommandRegistry;

  beforeEach(() => {
    registry = new CommandRegistry();
  });

  it('has() palauttaa false ennen rekisteröintiä', () => {
    expect(registry.has('echo')).toBe(false);
  });

  it('has() palauttaa true rekisteröinnin jälkeen', () => {
    registry.register({
      name: 'echo',
      description: 'Testi',
      usage: '/echo',
      handler: () => ({ success: true, message: '' }),
    });
    expect(registry.has('echo')).toBe(true);
  });

  it('has() on case-insensitive', () => {
    registry.register({
      name: 'echo',
      description: 'Testi',
      usage: '/echo',
      handler: () => ({ success: true, message: '' }),
    });
    expect(registry.has('ECHO')).toBe(true);
    expect(registry.has('Echo')).toBe(true);
  });

  it('getAll() palauttaa kaikki rekisteröidyt komennot', () => {
    registry.register({ name: 'a', description: '', usage: '/a', handler: () => ({ success: true, message: '' }) });
    registry.register({ name: 'b', description: '', usage: '/b', handler: () => ({ success: true, message: '' }) });
    expect(registry.getAll()).toHaveLength(2);
  });

  it('getAll() palauttaa tyhjän taulukon jos ei komentoja', () => {
    expect(registry.getAll()).toHaveLength(0);
  });

  it('get() palauttaa komennon määritelmän', () => {
    registry.register({ name: 'ping', description: 'Ping', usage: '/ping', handler: () => ({ success: true, message: 'pong' }) });
    const cmd = registry.get('ping');
    expect(cmd).toBeDefined();
    expect(cmd!.name).toBe('ping');
    expect(cmd!.description).toBe('Ping');
  });

  it('get() palauttaa undefined tuntemattomalle komennolle', () => {
    expect(registry.get('olematon')).toBeUndefined();
  });

  it('myöhempi rekisteröinti korvaa aiemman saman nimisen komennon', () => {
    registry.register({ name: 'cmd', description: 'v1', usage: '/cmd', handler: () => ({ success: true, message: 'v1' }) });
    registry.register({ name: 'cmd', description: 'v2', usage: '/cmd', handler: () => ({ success: true, message: 'v2' }) });
    const result = registry.execute('/cmd', ctx);
    expect(result.message).toBe('v2');
  });
});

// ---------------------------------------------------------------------------
// Komennon suoritus
// ---------------------------------------------------------------------------

describe('CommandRegistry – komennon suoritus', () => {
  let registry: CommandRegistry;

  beforeEach(() => {
    registry = new CommandRegistry();
    registry.register({
      name: 'echo',
      description: 'Toistaa tekstin',
      usage: '/echo <teksti>',
      handler: (args) => ({ success: true, message: args.join(' ') }),
    });
  });

  it('suorittaa rekisteröidyn komennon oikein', () => {
    const result = registry.execute('/echo hei maailma', ctx);
    expect(result.success).toBe(true);
    expect(result.message).toBe('hei maailma');
  });

  it('komennon nimi on case-insensitive suorituksessa', () => {
    const result = registry.execute('/ECHO moi', ctx);
    expect(result.success).toBe(true);
    expect(result.message).toBe('moi');
  });

  it('palauttaa virheen tuntemattomalle komennolle', () => {
    const result = registry.execute('/tuntematon', ctx);
    expect(result.success).toBe(false);
    expect(result.message).toContain('Tuntematon komento');
    expect(result.message).toContain('/tuntematon');
  });

  it('palauttaa virheen jos syöte ei ala /-merkillä', () => {
    const result = registry.execute('echo hei', ctx);
    expect(result.success).toBe(false);
  });

  it('käsittelee handler-poikkeuksen siististi', () => {
    registry.register({
      name: 'virhe',
      description: 'Heittää poikkeuksen',
      usage: '/virhe',
      handler: () => { throw new Error('Testausvirhe'); },
    });
    const result = registry.execute('/virhe', ctx);
    expect(result.success).toBe(false);
    expect(result.message).toContain('Testausvirhe');
  });

  it('välittää argumentit handlerille oikein', () => {
    registry.register({
      name: 'args',
      description: 'Laskee argumentit',
      usage: '/args',
      handler: (args) => ({ success: true, message: String(args.length) }),
    });
    const result = registry.execute('/args a b c', ctx);
    expect(result.message).toBe('3');
  });

  it('välittää kontekstin handlerille', () => {
    const fixedDate = new Date('2024-01-01T12:00:00Z');
    registry.register({
      name: 'ts',
      description: 'Palauttaa aikaleiman',
      usage: '/ts',
      handler: (_args, context) => ({ success: true, message: context.timestamp.toISOString() }),
    });
    const result = registry.execute('/ts', { timestamp: fixedDate });
    expect(result.message).toBe(fixedDate.toISOString());
  });

  it('palauttaa false-tuloksen handlerista oikein', () => {
    registry.register({
      name: 'fail',
      description: 'Epäonnistuu',
      usage: '/fail',
      handler: () => ({ success: false, message: 'Epäonnistui tarkoituksella' }),
    });
    const result = registry.execute('/fail', ctx);
    expect(result.success).toBe(false);
    expect(result.message).toBe('Epäonnistui tarkoituksella');
  });
});
