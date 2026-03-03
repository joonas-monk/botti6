# BotTI6

Itsenäinen TypeScript-chatbotti interaktiivisella CLI-käyttöliittymällä ja laajennettavalla komentorekisterillä.

## Pika-aloitus

```bash
npm install
npm run build
npm test
npm start
```

## Projektiraenne

```
.
├── src/
│   ├── commands.ts   # CommandRegistry – komentojen rekisteröinti ja reititys
│   ├── bot.ts        # Bot-luokka – oletuskomennot ja viestin käsittely
│   └── index.ts      # Käynnistyspiste – interaktiivinen CLI (readline)
├── tests/
│   ├── bot.test.ts       # Yksikkötestit Bot-luokalle
│   └── commands.test.ts  # Yksikkötestit CommandRegistry-luokalle
├── .env.example      # Ympäristömuuttujien malli
├── package.json
└── tsconfig.json
```

## Komennot

| Komento        | Kuvaus                                    |
|----------------|-------------------------------------------|
| `/help`        | Listaa kaikki saatavilla olevat komennot  |
| `/status`      | Näyttää botin nimen, version ja käynnissäoloajan |
| `/echo <teksti>` | Toistaa annetun tekstin               |
| `/time`        | Näyttää nykyisen päivämäärän ja ajan      |
| `/roll [max]`  | Heittää nopan väliltä 1–max (oletus: d6)  |
| `/quit` / `/exit` | Lopettaa botin                        |

## npm-scriptit

| Komento          | Toiminta                                      |
|------------------|-----------------------------------------------|
| `npm run build`  | Kääntää TypeScriptin (`tsc` → `dist/`)        |
| `npm start`      | Käynnistää botin interaktiivisessa tilassa     |
| `npm test`       | Ajaa kaikki testit (vitest)                    |
| `npm run dev`    | Kehitystila – seuraa muutoksia automaattisesti |

## Ympäristömuuttujat

Kopioi `.env.example` nimelle `.env` ja muokkaa tarvittaessa:

| Muuttuja               | Oletus    | Kuvaus                                        |
|------------------------|-----------|-----------------------------------------------|
| `BOT_NAME`             | `BotTI6`  | Botin näyttönimi                              |
| `BOT_VERSION`          | `1.0.0`   | Botin versio                                  |
| `BOT_EXTERNAL_API_KEY` | –         | Ulkoisen API:n avain (mock-tila ilman avainta)|
| `BOT_EXTERNAL_API_URL` | –         | Ulkoisen API:n osoite                         |

## Ulkoisten komentojen lisääminen

```typescript
import { Bot } from './src/bot';

const bot = new Bot();

bot.registerCommand({
  name: 'greet',
  description: 'Tervehtii käyttäjää',
  usage: '/greet <nimi>',
  handler: (args) => ({
    success: true,
    message: `Hei, ${args[0] ?? 'tuntematon'}!`,
  }),
});
```

## Testien ajaminen

```bash
npm test
# tai yksittäinen tiedosto:
npx vitest run tests/bot.test.ts
```

Testit kattavat:
- Tyhjän syötteen ja välilyöntien käsittely
- Tavallinen viesti (ei-komento)
- Kaikki oletuskomennot (`/help`, `/status`, `/echo`, `/time`, `/roll`)
- Virhetilanteet (tuntematon komento, virheelliset argumentit, handler-poikkeus)
- CommandRegistry: rekisteröinti, has/get/getAll, case-insensitiviisyys
