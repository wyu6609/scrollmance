# Scrollmance

Scrollmance is a static photo and video social app with 10 fictional profiles, 24 posts, Stories, three clips, an inbox, and notifications. It opens as June Park. Use the account menu to switch to Milo Reyes or Nia Avery.

## Run locally

Use Node.js 22.

```sh
npm install
npm run dev
npm run lint
npm run typecheck
npm run build
npm run preview
```

Use `npm ci` for a clean install from the committed lockfile. The production build is in `dist/`.

## Publish with GitHub Pages

1. Push the repository to GitHub with `main` as its default branch.
2. In **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.
3. In **Actions → Deploy Scrollmance**, run the workflow on `main`. Future pushes to `main` deploy automatically.
4. Open the deployment URL shown in **Settings → Pages**.

Vite uses `base: './'`. React Router keeps paths after the hash, so links such as `/scrollmance/#/post/p1` and `/scrollmance/#/u/miloafterdark` work on static hosting, including after refresh. Keep seeded post IDs and profile handles stable when editing the seed.

## Change the demo data

Edit `src/seed.ts` for profiles, posts, follow relationships, Stories, messages, and the first notifications. Story timestamps are relative to the first launch and expire after 24 hours. Place new bundled files under `public/media/`, use `media/…` paths in the seed, and add descriptive alt text. See [media credits](MEDIA-CREDITS.md) for the bundled collection. The optional media preparation script requires Python 3, FFmpeg, and internet access. Normal builds use the committed media files.

To start over, open the account menu, select **Reset demo data**, and confirm. This resets all three accounts in that browser and gives the sample Stories fresh timestamps.

## What stays local

The demo stores account activity in localStorage and uploaded image blobs in IndexedDB. Switch to Milo or Nia to see the other side of a local conversation or a notification from June. Seeded public posts can be shared across devices. New posts and edits are visible in the browser where they were made. Requests to Sol’s private profile remain pending in this demo.

The composer supports JPEG, PNG, WebP, GIF, and AVIF. Each post holds up to six photos, and each image must be under 12 MB. The sample clips are bundled six-second motion edits of licensed photos. They have no audio tracks. The demo has no server or authentication.

