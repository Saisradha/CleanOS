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

## Follow-up verification on LGTV, version 1.0.1

An app-level clock change persisted across a CLI-confirmed close and fresh launch. The observed clock visibility matched the saved value, and the original clock setting was restored.

Under the inspector's offline network emulation, the TV reloaded CleanOS and populated the installed-app shelf. An injected Enter initially failed to activate Settings. Version 1.0.1 explicitly activates focused buttons on Enter and suppresses repeat activation. The desktop suite passed. On the installed 1.0.1 package, the TV passed assertions for opening Settings, moving right, returning with webOS Back code 461, restoring focus and opening Settings with an inspector pointer click. Network emulation was cleared after the test. The physical handset and a power cycle remain unverified.

Each of the ten installed target tiles issued its launch request during the on-device test. The CLI did not identify the foreground streaming app, and the public foreground query returned permission denied. Those requests establish tile operation only. Live TV also has a recorded successful service response. No playback or account interaction was tested.

The installed 1.0.1 IPK is 18,520 bytes. SHA-256 is `32f368df98ae4f3e6ac12efa6d0d3aa4e98f685dfabc37d049fb1aad9f12dd1f`. Use the inspector URL with the TV test script and `--offline` to repeat the offline reload and input assertions.

## 1.1.0 dashboard and personal wallpapers

Installed and launched the updated dashboard on the LG 43UP7550PTZ. The TV decoded the 1920-pixel Horizon image, saved the selection through the settings UI and rendered it on Home. Verified offline startup, Enter, ArrowRight, LG Back and an inspector pointer click. Desktop acceptance passed. Tested the personal-photo conversion and personalized package asset staging in isolation using a sample JPG. A personal photo supplied by the owner has yet to be deployed.
