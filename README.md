# `document.title` is empty after a Server Action until the metadata row arrives

Minimal reproduction for Next.js with `cacheComponents: true`.

## Run

```bash
npm install
npm run build
npm run start
```

In a second terminal:

```bash
npm run proxy
```

Open `http://localhost:3001` and click **Run the action**. The page lists every change of `document.title`:

```
845 ms: document.title = ""
2339 ms: document.title = "Title after action"
```

Opened directly at `http://localhost:3000`, the title never changes.

## What the proxy does

`slow-title-proxy.mjs` forwards everything to the Next server. For Server Action responses it delivers
the row that carries the `<title>` last, 1500 ms after the other rows. Nothing in the response is
changed, only the order in which its rows reach the browser.

## What happens

The action calls `revalidatePath('/')`. When the refreshed tree commits, the existing `<title>` is
removed, and a new one is inserted only when the metadata row arrives. In between the document has no
`<title>`. The metadata is a static `export const metadata`, the same before and after.
