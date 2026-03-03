/**
 * tests/bot.test.ts
 * Yksikkötestit Bot-luokalle.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Bot } from '../src/bot';

// ---------------------------------------------------------------------------
// Ydinlogiikka
// ---------------------------------------------------------------------------

describe('Bot – ydinlogiikka', () => {
  let bot: Bot;

  beforeEach(() => {
    bot = new Bot({ name: 'TestBot', version: '0.1.0' });
  });

  it('palauttaa vastauksen tyhjälle syötteelle', () => {
    const response = bot.processMessage('');
    expect(response.text).toContain('Tyhjä viesti');
    expect(response.isError).toBe(false);
    expect(response.timestamp).toBeInstanceOf(Date);
  });

  it('palauttaa vastauksen pelkille välilyönneille', () => {
    const response = bot.processMessage('   ');
    expect(response.text).toContain('Tyhjä viesti');
    expect(response.isError).toBe(false);
  });

  it('palauttaa vastauksen tavalliselle viestille', () => {
    const response = bot.processMessage('Hei botti!');
    expect(response.text).toContain('Hei botti!');
    expect(response.isError).toBe(false);
    expect(response.timestamp).toBeInstanceOf(Date);
  });

  it('merkitsee vastauksen virheelliseksi tuntemattomalla komennolla', () => {
    const response = bot.processMessage('/tuntematon123');
    expect(response.isError).toBe(true);
    expect(response.text).toContain('Tuntematon komento');
  });

  it('palauttaa oikean konfiguraation', () => {
    const config = bot.getConfig();
    expect(config.name).toBe('TestBot');
    expect(config.version).toBe('0.1.0');
    expect(config.startTime).toBeInstanceOf(Date);
  });

  it('aikaleima vastauksessa on oikein ajoitettu', () => {
    const before = Date.now();
    const response = bot.processMessage('testi');
    const after = Date.now();
    expect(response.timestamp.getTime()).toBeGreaterThanOrEqual(before);
    expect(response.timestamp.getTime()).toBeLessThanOrEqual(after);
  });

  it('voi rekisteröidä ulkoisen komennon', () => {
    bot.registerCommand({
      name: 'ping',
      description: 'Testipingi',
      usage: '/ping',
      handler: () => ({ success: true, message: 'pong' }),
    });
    const response = bot.processMessage('/ping');
    expect(response.isError).toBe(false);
    expect(response.text).toBe('pong');
  });

  it('palauttaa komentorekisterin', () => {
    const registry = bot.getRegistry();
    expect(registry).toBeDefined();
    expect(registry.has('help')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Oletuskomennot
// ---------------------------------------------------------------------------

describe('Bot – oletuskomennot', () => {
  let bot: Bot;

  beforeEach(() => {
    bot = new Bot();
  });

  it('/help listaa saatavilla olevat komennot', () => {
    const response = bot.processMessage('/help');
    expect(response.isError).toBe(false);
    expect(response.text).toContain('help');
    expect(response.text).toContain('echo');
    expect(response.text).toContain('status');
    expect(response.text).toContain('time');
    expect(response.text).toContain('roll');
  });

  it('/echo toistaa annetun tekstin', () => {
    const response = bot.processMessage('/echo testi viesti');
    expect(response.isError).toBe(false);
    expect(response.text).toBe('testi viesti');
  });

  it('/echo ilman argumentteja palauttaa virheen', () => {
    const response = bot.processMessage('/echo');
    expect(response.isError).toBe(true);
    expect(response.text).toContain('Käyttö');
  });

  it('/status palauttaa botin nimen ja version', () => {
    const response = bot.processMessage('/status');
    expect(response.isError).toBe(false);
    expect(response.text).toContain('BotTI6');
    expect(response.text).toContain('Versio');
    expect(response.text).toContain('Käynnissä');
  });

  it('/time palauttaa nykyisen ajan', () => {
    const response = bot.processMessage('/time');
    expect(response.isError).toBe(false);
    expect(response.text).toContain('Nykyinen aika');
  });

  it('/roll ilman argumentteja palauttaa d6-tuloksen', () => {
    const response = bot.processMessage('/roll');
    expect(response.isError).toBe(false);
    expect(response.text).toContain('Nopan tulos');
    expect(response.text).toContain('1–6');
  });

  it('/roll omalla maksimilla 20 palauttaa d20-tuloksen', () => {
    const response = bot.processMessage('/roll 20');
    expect(response.isError).toBe(false);
    expect(response.text).toContain('1–20');
  });

  it('/roll virheellisellä tekstiargumentilla palauttaa virheen', () => {
    const response = bot.processMessage('/roll abc');
    expect(response.isError).toBe(true);
  });

  it('/roll liian pienellä arvolla (1) palauttaa virheen', () => {
    const response = bot.processMessage('/roll 1');
    expect(response.isError).toBe(true);
  });

  it('/roll negatiivisella arvolla palauttaa virheen', () => {
    const response = bot.processMessage('/roll -5');
    expect(response.isError).toBe(true);
  });
});
