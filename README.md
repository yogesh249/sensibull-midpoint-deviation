# Sensibull Midpoint Deviation

Chrome extension for Sensibull Option Strategy Builder. Shows how far SPOT is from the midpoint of your sell strikes.

## Rule
1. PE = sell PE strike nearest to SPOT
2. CE = sell CE strike nearest to SPOT
3. Midpoint = (PE + CE) / 2
4. Deviation = SPOT - midpoint

Example (SPOT 25,280; sell 24900 PE, 24850 PE, 25800 CE):
PE = 24,900, CE = 25,800, midpoint = 25,350, deviation = -70.

## Notes
- Shows `n/a` if SPOT, a sell PE or a sell CE is missing.
- Closed positions are ignored. Unticked legs and other expiries are not filtered out.
- Font size of the deviation grows with distance (14px to 24px).

## Fix history
- Old rule took the 2 sell strikes nearest to SPOT regardless of CE/PE, so two PEs could be paired.
- CE/PE detection now works when label text is joined, e.g. `24900PE`.

## Install / update
1. Unzip into a folder.
2. Open `chrome://extensions`, enable Developer mode.
3. Load unpacked (or Reload if already loaded).
4. Refresh the Sensibull page.
