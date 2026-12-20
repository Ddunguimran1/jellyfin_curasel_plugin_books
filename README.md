# Library View — a Jellyfin plugin for books

A 3D curved-lens carousel of your recently added books over a painted night landscape, plus glass "folder" shelves sorted by title. It runs as a Jellyfin server plugin and is served at `/LibraryView/` on your server.

- **Live:** books load from your Jellyfin library each time you open the page, using the sign-in already saved in that browser. If you're not signed in, it links you to Jellyfin's sign-in page.
- **Clean titles:** raw file names like `_OceanofPDF.com_Range_-_DAVID_EPSTEIN` become "Range" by David Epstein (`ui/src/lib/clean-name.ts`).
- **Fast:** one WebGL canvas for the carousel, and scrolling only moves layers.

Built for Jellyfin **12.4** on .NET 10.

## Layout

| Folder | What it is |
|---|---|
| `ui/` | The page: Vite + React + TypeScript + Tailwind + shadcn |
| `plugin/` | The C# plugin. It embeds `ui/dist` and serves it at `/LibraryView/` |

## Build and install

You'll need Node.js and the .NET 10 SDK.

```sh
npm --prefix ui ci
npm --prefix ui run build
dotnet build -c Release plugin
```

The plugin compiles against the DLLs of your installed server. Set `JellyfinDir` in `plugin/Jellyfin.Plugin.LibraryView.csproj` to your Jellyfin install folder.

Then:

1. Copy `plugin/bin/Release/net10.0/Jellyfin.Plugin.LibraryView.dll` into `<jellyfin data>/plugins/Library View_1.0.0.0/`.
2. Restart Jellyfin.
3. Open `http://<server>:8096/LibraryView/`, or go to Dashboard → Plugins → Library View → Open.

## Develop

```sh
npm --prefix ui run dev
```

The dev server proxies `/jf` to `http://localhost:8096`. It runs on a different origin from Jellyfin, so it can't see your Jellyfin sign-in. Create an API key in Jellyfin (Dashboard → API Keys) and put it in `ui/.env.local`:

```
VITE_JELLYFIN_TOKEN=your-key
```

To check the title cleaner:

```sh
node ui/scripts/clean-name.check.ts
```

## Limits

- **Separate page:** it opens as its own page and isn't placed inside Jellyfin's home screen.
- **Base URL:** it assumes Jellyfin runs without a base URL.
