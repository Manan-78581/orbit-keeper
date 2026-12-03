# Orbit Keeper: Full Idea and Execution Plan

## 1. Product Definition

**One-line pitch:** Protect a glowing core by rotating a shield against meteors, then build a run with upgrades in a short, addictive loop.

**Target player:** Casual mobile players, with sessions of 2 to 5 minutes.

**What makes it stick:**
- One-finger controls, so anyone can learn it in 5 seconds.
- Runs are short and every run is different because of the random upgrade picks.
- A "one more try" loop: a quick restart, a visible best score, and daily challenges.

**Scope rule:** Ship a small version first (1 enemy, 3 upgrades, 1 theme), then grow. Most solo games die from scope, not from bad ideas.

---

## 2. Game Design

| System | Design |
| --- | --- |
| Core loop | Survive wave, earn crystals, pick 1 of 3 upgrades, next wave |
| Controls | Drag anywhere; the shield points toward your finger |
| Enemies | Normal, fast, splitter (breaks in two), armored (needs 2 hits), boss every 5th wave |
| Upgrades | Wider shield, second shield, slow-motion burst, core regen, reflect shots, magnet for crystals |
| Rarity | Common, rare, epic, with a pity timer so epics aren't pure luck |
| Combo | Consecutive blocks raise the multiplier; a hit resets it |
| Meta progression | Crystals unlock shield skins, core skins, and starting upgrades |
| Modes | Endless, Daily Challenge (same seed for everyone), later Boss Rush |
| Difficulty | Data-driven wave table plus an adaptive tweak: if the player takes no damage for 3 waves, spawn rate rises slightly |

> Use a seeded random number generator from day one. It makes the Daily Challenge and bug reproduction possible.

---

## 3. Visual and UI Design Direction

**Style name:** "Neon observatory": deep space, glowing objects, glass interface panels.

### Palette
- **Background:** near-black navy (`#070B1A`) with a faint violet nebula
- **Core:** electric cyan
- **Shield:** mint/teal
- **Meteors:** coral, with amber for fast ones
- **Accent (rewards, epics):** violet and gold
- **Rule:** color encodes meaning (cool = yours, warm = danger), so colorblind players can still read it. Also vary shapes, not just color.

### Typography
A geometric display font (Sora or Space Grotesk) for titles, and a monospaced or tabular-number font for score so digits don't jitter while counting.

### Modern Elements to Include
- Glassmorphism panels (details in section 4)
- Neon glow and bloom on the core, shield, and projectiles (Phaser's WebGL post-effects)
- Parallax starfield with 2 to 3 depth layers that drifts slowly
- Particle trails on meteors, with bursts on block and on hit
- Screen shake, brief hit-pause, and a chromatic aberration flash on damage
- Spring-based UI motion: panels slide and settle, numbers count up, buttons squash slightly on press
- Haptics on block, hit, and level-up (mobile)
- Combo meter that visibly charges and "pops" at thresholds, with audio pitch rising per combo step
- Skeleton or fade transitions between scenes, never hard cuts
- Dynamic backgrounds that shift hue as waves progress
- Safe-area aware layout for notches and rounded corners

---

## 4. Glass UI: Do You Need It?

Yes, but use it selectively. Glassmorphism (frosted translucent panels) suits this game because the starfield and glowing objects behind the panels look beautiful through blur. It's the right look for:
- Main menu cards
- Upgrade selection cards
- Pause and settings sheets
- Game-over summary
- Shop and skin screens

**Where not to use it:** the in-game HUD during active play. Blur recalculates every frame when the canvas behind it is animating, and that costs performance, especially on mid-range phones. For the HUD, use a cheap "fake glass": a semi-transparent fill plus a thin light border, with no blur.

**How to build it:** Make the UI as HTML/CSS overlaid on the Phaser canvas, not drawn inside Phaser. That gives you real `backdrop-filter` blur, crisp text, and easy accessibility.

```css
.glass {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 20px;
  backdrop-filter: blur(16px) saturate(140%);
  -webkit-backdrop-filter: blur(16px) saturate(140%);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
}
@supports not (backdrop-filter: blur(1px)) {
  .glass { background: rgba(20, 26, 50, 0.92); }  /* solid fallback */
}
@media (prefers-reduced-transparency: reduce) {
  .glass { backdrop-filter: none; background: rgba(20, 26, 50, 0.95); }
}
```

### Glass Rules
- Keep blur between 12 and 20px, and never animate the blur value itself (animate opacity and transform instead).
- Keep text contrast at least 4.5:1; add a subtle dark tint behind text on glass.
- Pause or dim the game under full-screen glass so blur doesn't run on a moving scene.
- Test on a low-end Android device early. If it lags, drop to the solid fallback automatically.

---

## 5. Tech Stack

| Layer | Choice |
| --- | --- |
| Language | TypeScript (strict mode) |
| Engine | Phaser 3 (WebGL) |
| UI overlay | HTML/CSS, with a small framework only if needed (Preact or plain TS) |
| Build | Vite |
| Mobile | Capacitor (Android and iOS) |
| Audio | Phaser audio, with sfxr/jsfxr for effects and royalty-free music |
| Storage | `localStorage` first, Capacitor Preferences on mobile |
| Backend (later) | Firebase for leaderboards, daily seeds, and analytics |
| Quality | ESLint, Prettier, Vitest for logic tests, Playwright for smoke tests |
| CI/CD | GitHub Actions deploying web to Netlify or Vercel |

---

## 6. File and Folder Structure

```text
orbit-keeper/
├── public/
│   ├── manifest.webmanifest        # PWA config
│   └── icons/
├── src/
│   ├── main.ts                     # entry: creates the Phaser game
│   ├── config/
│   │   ├── game.config.ts          # Phaser config, scale mode
│   │   ├── balance.ts              # tuning numbers in one place
│   │   └── theme.ts                # colors, fonts, easing
│   ├── scenes/
│   │   ├── BootScene.ts            # load essentials
│   │   ├── PreloadScene.ts         # assets + progress bar
│   │   ├── MenuScene.ts
│   │   ├── GameScene.ts            # core gameplay
│   │   ├── UpgradeScene.ts         # between-wave picks
│   │   └── GameOverScene.ts
│   ├── entities/
│   │   ├── Core.ts
│   │   ├── Shield.ts
│   │   ├── Meteor.ts               # base class
│   │   ├── enemies/                # Fast, Splitter, Armored, Boss
│   │   └── Crystal.ts
│   ├── systems/
│   │   ├── WaveManager.ts          # reads wave data, spawns
│   │   ├── CollisionSystem.ts
│   │   ├── ComboSystem.ts
│   │   ├── UpgradeSystem.ts        # applies/stacks upgrades
│   │   ├── DifficultyDirector.ts   # adaptive tuning
│   │   └── EffectsSystem.ts        # shake, hit-pause, particles
│   ├── data/
│   │   ├── waves.ts                # data-driven wave table
│   │   ├── upgrades.ts             # upgrade definitions
│   │   ├── enemies.ts
│   │   └── skins.ts
│   ├── ui/                         # HTML/CSS overlay layer
│   │   ├── UIManager.ts            # shows/hides panels
│   │   ├── components/             # Hud, UpgradeCard, Modal, Button
│   │   └── styles/
│   │       ├── tokens.css          # colors, spacing, radii
│   │       ├── glass.css
│   │       └── animations.css
│   ├── services/
│   │   ├── SaveService.ts          # load/save progress
│   │   ├── AudioService.ts
│   │   ├── HapticsService.ts
│   │   ├── AnalyticsService.ts
│   │   └── LeaderboardService.ts
│   ├── utils/
│   │   ├── rng.ts                  # seeded random
│   │   ├── math.ts
│   │   └── pool.ts                 # object pooling
│   └── types/
├── assets/
│   ├── audio/{sfx,music}/
│   ├── images/{ui,sprites,backgrounds}/
│   └── fonts/
├── tests/
│   ├── unit/                       # wave manager, combo, upgrades
│   └── e2e/
├── android/                        # generated by Capacitor
├── ios/                            # generated by Capacitor
├── docs/                           # GDD, balance sheet, store listing
├── .github/workflows/ci.yml
├── capacitor.config.ts
├── vite.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

### Architecture Rules
- Game logic (`systems`, `data`) must not depend on rendering, so it stays testable.
- Tuning numbers live in `config/balance.ts` and `data/`, never scattered through code.
- Use object pools for meteors and particles to avoid garbage-collection stutter on phones.
- Scenes talk to the UI through a small event bus, not direct references.

---

## 7. Execution Plan

| Phase | Weeks | Goal | Done when |
| --- | --- | --- | --- |
| 0. Setup | 0.5 | Repo, Vite, Phaser, lint, CI, deploy pipeline | A blank scene is live on a public URL |
| 1. Prototype | 1 | Core, shield, meteors, collisions, score, restart | Fun with plain shapes; 5 friends can play without explanation |
| 2. Structure | 1 | Scenes, wave table, seeded RNG, save system | Full loop menu to game over to menu works |
| 3. Depth | 1.5 | Upgrades, 4 enemy types, combo, crystals, first boss | A run lasts 3+ minutes and feels different each time |
| 4. Look and feel | 2 | Theme, bloom, particles, starfield, glass UI, animations | Screenshot-worthy; stays at 60 FPS on a mid-range phone |
| 5. Audio and haptics | 0.5 | SFX, music, combo pitch, vibration, mute toggle | Playing with sound clearly feels better |
| 6. Meta layer | 1 | Skins, unlocks, high scores, daily challenge | Reasons to return tomorrow |
| 7. Playtest and balance | 1 | 10 to 20 testers, fix difficulty spikes, add tutorial | Most new players pass wave 3 on first try |
| 8. Web release | 0.5 | PWA, SEO, share card, analytics | Public link, install-to-home-screen works |
| 9. Mobile build | 1.5 | Capacitor, icons, splash, safe areas, orientation lock, store assets | Runs on real Android and iOS devices |
| 10. Store launch | 1 | Listing, screenshots, privacy policy, submission | Approved and live |
| 11. Live ops | ongoing | Weekly tuning, new enemies and skins, events | Retention data guiding updates |

Roughly 11 to 12 weeks part-time. A web-only launch is possible by about week 8.

---

## 8. Quality and Testing Checklist

- 60 FPS target; test on one old Android device and one older iPhone.
- Handle tab-switching and app backgrounding: auto-pause the game.
- Test across screen ratios (small phones, tall phones, tablets, desktop).
- Unit-test the wave manager, upgrade stacking, and combo math.
- Keep the first-time experience under 10 seconds to first gameplay, with a tutorial built into the first wave and no text walls.

---

## 9. Accessibility

- Reduced-motion toggle (turns off shake, flashes, parallax)
- Colorblind-safe shapes and a high-contrast mode
- Adjustable shield sensitivity
- Large touch targets (44px or more)
- Separate sliders for music and sound effects, plus haptics on/off

---

## 10. Risks and Fixes

| Risk | Mitigation |
| --- | --- |
| Glass blur lags on low-end phones | Glass only on paused screens; auto-fallback to solid panels |
| Scope creep | Freeze features at the end of Phase 3; new ideas go to a backlog |
| Game feels boring | Don't leave Phase 1 until it's fun with ugly shapes |
| Difficulty spikes cause quits | Analytics on death wave; tune with data |
| Store rejection | Follow guidelines early: privacy policy, no broken links, proper age rating |
| Asset or license issues | Track the license of every asset in `docs/` |

---

## 11. Monetization (Optional, Only After the Game Is Fun)

- Rewarded ads (opt-in, such as "revive once")
- A one-time "remove ads" purchase
- Cosmetic skins only; never sell power, which keeps it fair
