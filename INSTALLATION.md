# Build and install

The verified Windows environment used Node 24.18.0, npm 11.16.0, Edge and webOS CLI 3.2.6. The registered device is LGTV. From the project directory run:

```powershell
npm ci
ares-device -i -d LGTV
npm test
npm run package
npm run install:tv
npm run launch:tv
npm run inspect:tv
```

The package script compiles ES2017 JavaScript, copies local assets to dist and runs `ares-package dist`. The install script selects `com.cleanos.launcher_1.1.0_all.ipk`. The inspector prints a local URL and stays open until Ctrl+C. For a desktop preview, run `npm run dev` and open the printed loopback address. After editing source, rebuild and refresh.

## Assign a remote shortcut

With CleanOS open, hold an unused number from **1 through 8** on the Magic Remote and confirm the assignment. Hold the same number to launch CleanOS later. Hold **0** to review assignments. This step requires the physical remote. [LG Quick Access instructions](https://www.lg.com/uk/lg-experience/lg-lab/magic-remote-user-guide1/)
