# Sensibull Midpoint Deviation

A lightweight Chrome extension for the **Sensibull Option Strategy Builder** that shows, at a glance, how far the NIFTY spot price has drifted from the centre of your short strikes.

## Where it works

The extension runs only on the **Sensibull Option Strategy Builder**:

```
https://web.sensibull.com/option-strategy-builder?instrument_symbol=NIFTY
```

It stays inactive on every other website and every other Sensibull page. It was designed for NIFTY, but it is not locked to it: it also loads on the builder page of other instruments (for example BANKNIFTY), and works there as long as you hold at least two sell strikes.

## What it does

On that page, the extension:

1. Reads the **spot** price from the page header.
2. Scans your open positions and picks out the **SELL** strikes.
3. Finds the **two sell strikes nearest to spot** and calculates their **midpoint**.
4. Adds two rows to the summary panel, right below *Add. ELM (expiry)*:
   - **Deviation from midpoint**: `spot − midpoint` (negative means spot is below the midpoint).
   - **Mid of X / Y**: the midpoint, labelled with the two sell strikes used.

The deviation value grows in font size as spot moves further from the midpoint, so a drifting position is hard to miss:

| Distance from midpoint | Font size |
|---|---|
| 0 – 25 | 14 px |
| 25 – 50 | 16 px |
| 50 – 70 | 18 px |
| 70 – 100 | 20 px |
| 100+ | 24 px |

You can tune these slabs in the `SLABS` array at the top of `content.js`.

## Why it is useful

If you run short strangles, iron condors or similar strategies, the sweet spot is the middle of your two short strikes. This extension turns that into a single live number: how far spot is from the middle, and how urgently you may need to adjust. No mental arithmetic, no switching tabs.

It updates automatically as prices tick and as you add or remove positions.

## Built to last

Sensibull's CSS class names (such as `sc-iwyYcG`) are regenerated frequently. This extension does not depend on them. It uses only stable hooks (`#new-ticker-text .instrument-ltp`, `.instrument-label`, `.summary-item`, `.secondary-summary`), and its new rows are cloned from an existing row so they inherit the site's own styling. If the layout ever changes beyond recognition, a small floating badge appears instead.

## Installation

1. Download and unzip this folder (it contains `manifest.json`, `content.js` and this `README.md`).
2. Open Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the folder.
5. Open the Sensibull Option Strategy Builder for NIFTY and add your positions. The rows appear automatically.

After editing any file, click the reload icon on the extension card and refresh the Sensibull tab.

## Notes

- "Two nearest sell strikes" means the two closest by absolute distance from spot, with CE and PE at the same strike counted once.
- If you have fewer than two open sell strikes, the deviation shows `n/a`.
- Closed positions are ignored.

## Disclaimer

This tool is for information only and is not investment advice. Please verify numbers against your broker before trading.

## Author

Created by **Yogesh Gandhi**.

If you find this useful, you are welcome to buy me a coffee by sending a little BTC to:

```
bc1qqky52mh2zxcmu7jcxcgtgaf24ennal4hjrv7rt
```

Thank you, and happy trading!