# Recovery

Press Home to reach the LG launcher. Hold 0 to edit Quick Access assignments. To repair the dashboard arrangement, open **CleanOS → Settings → Restore defaults** and confirm. This clears local customizations and restores the bundled registry.

For a missing shortcut, check **Device & diagnostics → Refresh app status**. Confirm the app exists on the LG home screen and check its webOS ID under **Manage shortcuts**. Turn on Favorite to expose a manually configured shortcut when the status query is unavailable. A launch failure displays the service’s error or guidance for an uninstalled app.

To remove CleanOS, run `npm run uninstall:tv`. To restore it, run `npm run install:tv` followed by `npm run launch:tv`. The target of removal is com.cleanos.launcher. After Developer Mode expires, check its status on the TV before redeploying.
