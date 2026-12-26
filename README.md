# IT Cedolare Secca vs IRPEF (`it-cedolare-secca`)

**Live App**: https://peterkuo.github.io/it-cedolare-secca/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable tax comparison tool for Italian residential landlords (`IT` region only). Compares Italy's optional flat rental tax **Cedolare Secca** (**21%** free market *canone libero*, **10%** *canone concordato*, **26%** short-term 2nd+ property) against **Ordinary IRPEF** (marginal brackets, regional/municipal *addizionali*, 50% *imposta di registro*, and *bollo*).

> **Disclaimer**: For local estimation reference only — not official tax, legal, or financial advice. Calculations model 2025–2026 Italian *Legge di Bilancio* IRPEF brackets (23% ≤ €28k, 33% or 35% €28k–€50k, 43% > €50k), 5% flat deduction (95% base) or extra 30% *canone concordato* deduction (66.5% base), and standard 50% landlord share of the 2% *imposta di registro* (min €67).

## Features

- **Instant Regime Comparison**: Enter monthly rent (EUR), contract type (`Canone Libero 4+4`, `Canone Concordato 3+2`, or `Short-term 2nd+ <30d`), and other annual IRPEF income to see annual and monthly savings, net rental income, and effective tax rates side by side.
- **Interactive Income-Bracket Curve**: Pure inline SVG chart comparing annual tax burden across €0–€70k of other IRPEF income, showing where progressive IRPEF crosses over the flat Cedolare Secca line.
- **2025–2026 Tax Rule Settings in Help (`?`)**: Toggle between the **2026 Legge di Bilancio** (33% middle bracket) and **2025 Baseline** (35% middle bracket), adjust *Addizionali Regionali + Comunali* (`0% / 1.5% / 2.0% / 3.0%`), and toggle the €16 *Imposta di Bollo* assumption.
- **Incapienza IRPEF Alert**: Highlights when €0 other IRPEF income means choosing Cedolare Secca leaves no IRPEF tax capacity for renovation (`50%/36%`) or medical deductions.
- **100% Local & Offline**: Preferences and inputs stay in browser `localStorage` on your device. Zero runtime CDN dependencies, zero data uploads.
- **Languages**: Supports Italian (`it`) and English (`en`) UI per `(A)`-class Beta region rules (`IT`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/it-cedolare-secca/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
