# CleanOS

A local, remote-operated dashboard for the 2021 LG 43UP7550PTZ. Open CleanOS from the LG app list or assign a Quick Access number. The home screen groups favorites, confirmed installed apps and inputs. Select Settings for appearance, clock, shortcut order, visibility, favorites, manual app IDs and diagnostics.

Use arrows to move, OK to open and Back to return. Desktop equivalents are the arrow keys, Enter and Escape. Point and click works through native buttons. Settings are saved in the app’s local storage. Edit an entry in **Settings → Manage shortcuts** or choose **Add shortcut**. A manually added target can be favorited even when the TV cannot confirm its presence..

The application ships as a standalone webOS IPK built from vanilla TypeScript, CSS and LG’s bundled webOSTV.js. The television needs no web server. Streaming apps manage their own internet connections.

- [Build, installation and Quick Access](INSTALLATION.md)
- [Device, shortcut IDs and upstream compatibility](COMPATIBILITY.md)
- [Recovery and removal](RECOVERY.md)
- [Verification record](DEVELOPMENT_PROGRESS.md)

## Wallpaper

Choose **Settings → Wallpaper** with the remote. Horizon is an original layered mountain landscape. Dusk, Forest and Plain are also available.

To apply a personal photo, run the following from this project on the Windows PC connected to LGTV, substituting your file path.

```powershell
npm run wallpaper:tv -- "C:\Pictures\photo.jpg"
```

The command rotates and resizes a JPG or PNG, packages a local copy into CleanOS, installs it and launches the dashboard. A newly imported image becomes active automatically. Select **My photo** to return to it later. The local photo and generated IPK are ignored by Git. A personalized IPK contains the image.
