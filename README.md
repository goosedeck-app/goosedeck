<p align="center"><img src="docs/brand/banner.svg" width="520" alt="Goosedeck"></p>

<p align="center">
  <a href="https://goosedeck.app"><b>Website</b></a> ·
  <a href="https://goosedeck.app/install">Install</a> ·
  <a href="https://goosedeck.app/ideas">Ideas</a> ·
  <a href="https://goosedeck.app/security">Security</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-AGPL--3.0-8DB8FF" alt="Licence: AGPL-3.0"></a>
  <img src="https://img.shields.io/badge/device-Echo%20Show%208%20(1st%20gen)-FFC05A" alt="Device: Echo Show 8, 1st gen">
  <img src="https://img.shields.io/badge/languages-EN%20%C2%B7%20FR%20%C2%B7%20ES%20%C2%B7%20PL-FF6B57" alt="Languages: English, French, Spanish, Polish">
  <a href="https://github.com/goosedeck-app/goosedeck/issues?q=label%3Aidea"><img src="https://img.shields.io/github/issues/goosedeck-app/goosedeck/idea?label=ideas&color=FFF3DF" alt="Open ideas"></a>
</p>

**A parent-friendly operating system for your smart display.** Goosedeck replaces the Amazon software on an Echo Show 8, so there's no Alexa and no Amazon shopping built in for kids to open. It puts control back in your home, and the things you want to see at your fingertips.

![The home screen: a clock, the weather, what's next on the calendar and the markets, over a drawing of Vancouver](docs/screenshots/home.png)

> **No warranty. Use at your own risk.** Installing erases the display, removes Amazon's software and Alexa, and could leave the display unusable if it's interrupted. This project isn't made or endorsed by Amazon or LineageOS.

## Why families use it

- **You choose what's on it.** Turn each app on or off during setup, or any time later in Settings.
- **Learning can come first.** An optional parental control, behind your PIN, lets kids earn playing time with right answers.
- **Your details stay home.** No Goosedeck account, no ads and no tracking. Names, lists, scores and photos are kept on the display. [What it does connect to](#privacy).
- **It runs by itself.** No computer or subscription needed once it's installed.
- **It speaks your language.** English, French, Spanish or Polish.

It still has a web browser, for opening news stories. Links open in private windows, but a browser can reach any website, so it isn't a web filter. The optional [firewall](#firewall) can limit what each app connects to.

## What's on it

| | |
|---|---|
| **Home** | Clock, weather, what's next, your teams' games and your stocks on one screen |
| **Calendar** | Day, week, month and list views of a calendar you connect, such as Google Calendar |
| **Weather** | By the hour and the week, at home and in other cities you add |
| **Sports** | 22 leagues and tours. Tap a game for both teams' records, stats, where to watch, betting lines and recent stories |
| **Stocks** | Prices, charts and news for the companies and coins you pick |
| **Family** | Shopping list, chores and birthdays |
| **Games** | Retro arcade games, puzzles, 126 color-by-number pictures, and high scores for each player |
| **Learn** | Geography, science, history, math, French, Spanish and Polish, for ages 4 to 12 |
| **Music** | A remote for Spotify |
| **Claude** | Ask by voice or typing. Optional, and needs your own key |
| **Photos** | Your own pictures when nobody's touching the screen, added from a phone or computer, iPhone photos included |
| **Backgrounds** | Every Canadian province and territory, every US state, 47 European countries and ten bold designs, each with three scenes and six color palettes |

| | |
|---|---|
| ![A week on the calendar](docs/screenshots/calendar.png) | ![Lessons to choose from](docs/screenshots/learn.png) |
| ![A hockey game's page with stats and where to watch](docs/screenshots/game.png) | ![Backgrounds and settings](docs/screenshots/settings.png) |

The family, teams and stories in these pictures are made up.

## What it works with

| | |
|---|---|
| **Display** | Amazon Echo Show 8, **1st generation (2019)** only. Other models won't work, and trying could ruin them |
| **Android** | LineageOS 18.1 (Android 11), added during the install |
| **Unlocking the display** | A Windows or Linux computer, once |
| **Installing Goosedeck** | Windows, Mac or Linux. So far it's been used on a real display from Windows 11 only; the Mac and Linux installer hasn't been tried on one yet |
| **Also needed** | A micro-USB cable and Wi-Fi |

### Which Echo Show models

Goosedeck can only go on a display whose bootloader can be unlocked, and its screens are built for one size.

- **Works, and tested:** Echo Show 8, 1st generation (2019). This is the only display Goosedeck is made and tested for.
- **Can be unlocked, but untested:** The Echo Show 5 (2019), Echo Spot (1st gen) and Echo Dot (2nd gen) can also run LineageOS, but Goosedeck hasn't been tried on them and its screens aren't sized for their displays.
- **Won't work:** Newer models — the Echo Show 8 (2nd and 3rd gen), Show 10, Show 15 and Show 21 — have locked bootloaders with no public way in, so no custom software can be installed. Don't try; you could ruin the device.

Unlocking is only possible on the older models because of a flaw in their chips that the newer ones don't have. This can change over time, so check the [XDA forums](https://xdaforums.com/) for your exact model before you buy one to flash.

## Install

1. **Unlock the display once**, on Windows or Linux: [docs/UNLOCK.md](docs/UNLOCK.md).
2. Download and unpack the installer from the [Releases page](https://github.com/goosedeck-app/goosedeck/releases/latest): the `.zip` for Windows, the `.tar.gz` for Mac and Linux.
3. Plug the display into your computer and open:
   - Windows: `Install on Windows.cmd`
   - Mac: open Terminal, type `bash` and a space, drag `install.sh` onto the window and press Return
   - Linux: `install.sh`
4. Follow the setup guide on the display.

A display that already runs LineageOS 18.1 skips step 1. Running the installer again updates everything and keeps your family's data.

Extras: `--calendar` sends your private calendar address over the cable, and `--photos FOLDER` adds pictures. On Windows they're `-Calendar` and `-Photos FOLDER`.

## Add photos

On the display, open **Settings > Photos > Change > Add photos** (it's also a step in the setup guide). Scan the code with your phone and choose your photos, or on a computer open the short address shown and type the six numbers. JPG, PNG and iPhone HEIC pictures all work. Each one is made smaller, turned into JPG and stripped of its location before it's sent. To take photos off, tap them on the same screen.

There's no sign-in to Google Photos or iCloud. On a phone, the photo chooser shows the pictures you already have in Apple Photos or Google Photos.

## Type on your phone

Tap any text box on the display, tap **Type on your phone**, and scan the code. Type or paste on your phone and it appears on the display. Both must be on the same Wi-Fi.

## Updates

| What | How |
|---|---|
| Goosedeck | Every night around 3 AM. Updates must carry the project's signature. If a new version doesn't start, the old one comes back by itself. |
| Webview Kiosk, Termux, firewall | Settings tells you when one is old. Run the newest installer to update it. Android 11 doesn't let an ordinary app update others silently. |
| Android (LineageOS) | Never automatic, because it can erase the display. |

## Firewall

The installer adds [Rethink](https://github.com/celzero/rethink-app), a free firewall. Open it from Settings > Firewall. See [docs/FIREWALL.md](docs/FIREWALL.md).

## Privacy

There are no accounts, ads or tracking. Your names, lists, scores, calendar address, photos and Spotify sign-in stay on the display. It does ask these services for data: Open-Meteo (weather, and the city you pick), Yahoo Finance (the stocks you pick), ESPN, the NHL and MLB (scores, and where to watch), your calendar's own address, and Spotify if you connect it.
If you connect Claude, your questions go to Anthropic as text, with any calendar, list, weather, score or stock details needed to answer them. Speech is turned into text on the display and never sent anywhere, and the microphone is off until you turn it on in Settings; after that it listens only when you tap. Your Claude key is kept on the display. Claude Opus 5.6 keeps questions for up to 30 days.
The screens can only be reached from the display itself, not from your network. Other apps on the display can't open them either: the installer makes a private pass that only the full-screen app has. The two exceptions are "Type on your phone" and "Add photos": while you use one, a page at a random address opens on your home Wi-Fi. It can send text or photos to the display but can't read anything from it, and it closes after 10 minutes without use. The photo page can also be opened from a computer with a six-digit code, and ten wrong codes close it. What you send isn't encrypted on its way across your own Wi-Fi, so don't use it on a public network.

## Security

Goosedeck is built so your family's information stays on the display. Every way in has its own lock: the screens answer only the full-screen app, the phone and photo pages open only while you use them, and the parent settings sit behind a PIN.

Before each release, Goosedeck is attacked, not only read. A real copy holding a made-up family's details is put through attacks from another app on the display, someone on the Wi-Fi, hostile websites, calendars and news, a child without the PIN, and floods of requests. Forged and damaged updates are tried too. A release ships only when none of it gets through. The code has also been reviewed line by line for security problems, and what that found has been fixed.

No software is perfectly secure, and these limits are known:

- What you send from a phone isn't encrypted on your own Wi-Fi.
- Right after a restart, another app installed on the display could pretend to be the screens, so don't add apps you don't trust.
- USB debugging lets a computer control the display. The installer turns it off when it finishes. If you turn it on again, turn it off afterwards.

Found a security problem? Please email hello@goosedeck.app instead of opening a public issue.

## For developers

`cd screens && npm install && npm start`, then open http://localhost:8088. Releasing, and the checks to run first: [docs/RELEASING.md](docs/RELEASING.md). Website: `node site/build.mjs` writes it to `site/public`, ready for any web host. Every push to `main` rebuilds goosedeck.app automatically. Ideas and bug reports: [GitHub issues](https://github.com/goosedeck-app/goosedeck/issues). Want to help? See [CONTRIBUTING.md](CONTRIBUTING.md).

Licence: [AGPL-3.0](LICENSE). You can use, change and share Goosedeck. If you share a changed version, or let other people use one over a network, you have to offer them its code under the same licence. Other people's work: [THIRD-PARTY.md](THIRD-PARTY.md).
