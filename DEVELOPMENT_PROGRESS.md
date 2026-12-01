# Verification record

## 1 December 2026

- Verified the existing LGTV connection and device identity with CLI 3.2.6. The initial developer-app inventory was empty.
- Built, packaged, installed and launched com.cleanos.launcher. Used the official inspector to read the running document, browser version, viewport, focused element and verified IDs.
- Sent an ArrowRight key through the TV inspector. Focus moved and the active button had a solid outline. The TV rejected a missing target with “not exist” and accepted Live TV with returnValue true.
- Removed only the newly created CleanOS package. Verified the developer-app list was empty, installed the final 18,420-byte IPK and launched it. Final inspector results confirmed ten distinct installed target IDs. The final observed DOMContentLoaded time was 1,328 ms from navigation start, a single sample.
- The offline Edge acceptance test exercised keyboard, pointer selection, nested Back, focus restoration, local persistence across reload, custom IDs, ordering and reset at 1280 × 720. A stationary pointer initially stole restored focus. The corrected build passed with zero page errors or network asset requests.
- Physical remote buttons, pointer motion from the handset, Quick Access assignment, TV-side persistence across a power cycle, disconnected-network TV operation, and playback inside individual streaming services remain manual checks. Offline acceptance testing used the desktop browser. The inspector launch test covered Live TV. Other installed IDs were verified by status query.
- Final IPK SHA-256: `3dfd674763c70afda3e1a51550bad95b455e749359a012e97434fae8808d8811`.

Run `npm test` to repeat the desktop check. With the app inspector open, run `node scripts/tv-check.mjs ws://localhost:PORT/devtools/page/TARGET` using the exact target it printed. Adding `--interaction` exercises focus, a missing application and Live TV, which takes the foreground. Relaunch CleanOS after this check.
