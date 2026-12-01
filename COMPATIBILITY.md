# Compatibility

The registered TV reported LG 43UP7550PTZ, SDK 6.6.0, firmware 03.60.96, board LM21A_DVB_AJ and OTA HE_DTV_W21A_AFADATAA. Its application inspector reported Chromium 79.0.3945.79 and a 1920 × 1080 viewport.

TypeScript 5.9.3 emits a classic ES2017 script. The only bundled runtime library is LG webOSTV.js 1.2.13 from the installed CLI template, including its license. It successfully called Luna on this TV. Playwright Core 1.55.1 runs only on the Windows test host. Layout uses CSS Grid, grid gutters, flex margins and viewport units. Assets load from relative paths.

## Shortcut inventory

The TV restricted full discovery. CleanOS queried each registered target with getAppLoadStatus. An installed ID establishes presence. Playback, sign-in and HDMI signal availability require separate checks. [LG Application Manager](https://webostv.developer.lge.com/develop/references/application-manager)

| Shortcut | Application ID | Result on LGTV |
|---|---|---|
| YouTube | youtube.leanback.v4 | Present |
| Netflix | netflix | Present |
| Prime Video | amazon | Present |
| JioHotstar | hotstar | Present |
| SonyLIV | com.sonyliv2.tvapp | Present |
| ZEE5 | com.zee5.app | Present |
| LG Content Store | com.webos.app.discovery | Present |
| Spotify | spotify-beehive | Absent |
| HDMI 1 / 2 | com.webos.app.hdmi1 / com.webos.app.hdmi2 | Both present |
| Live TV | com.webos.app.livetv | Present, launch accepted |
| YouTube AdFree | youtube.leanback.v4 | Shared ID, edition indeterminate |

The regional IDs also appear in a published on-device inventory. The Spotify ID is documented by an LG remote driver. [Regional IDs](https://github.com/Seagey/couch-tv/blob/main/docs/LG.md) · [Spotify ID](https://driverstore.rticontrol.com/driver/david-bowdler-lg-webos-tv)

## YouTube AdFree

Upstream release v0.5.3 explicitly targets Chrome 79 for webOS 6. Its installation instructions require removal of official YouTube and support prebuilt IPKs. The shared ID cannot distinguish editions. CleanOS includes the alternate label under Manage shortcuts, hidden by default. Installation and playback of that release on this exact firmware remain unverified. [Release](https://github.com/webosbrew/youtube-webos/releases/tag/v0.5.3) · [Build targets](https://github.com/webosbrew/youtube-webos/blob/v0.5.3/.browserslistrc) · [Installation requirements](https://github.com/webosbrew/youtube-webos#requirements)

## Home button

Home Chooser requires root and a root-enabled Homebrew Channel. Its documented webOS 4–12 range includes this generation. Upstream provides no exact qualification for 43UP7550PTZ, 03.60.96 and HE_DTV_W21A_AFADATAA in its requirements. Developer Mode alone does not meet them. The non-root deployment uses LG Quick Access. [Home Chooser requirements](https://github.com/webosbrew/home-chooser#requirements)

## Third-party apps

This webOS 6 TV accepts compatible webOS TV IPKs through Developer Mode. Android APKs need an Android runtime. Brave publishes desktop and mobile builds and offers no webOS TV package. For a compatible custom IPK, install it with `ares-install -d LGTV path-to-package.ipk`, then enter the publisher's app ID under Manage shortcuts. [LG deployment guide](https://webostv.developer.lge.com/develop/tools/webos-tv-cli-dev-guide) · [Brave downloads](https://brave.com/download/)
