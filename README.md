# empty-repo-test

A tiny page that shows a random kind quote each time you press a button; first, the page with the button.

The first page uses plain HTML and CSS. Open `index.html` directly in a browser,
or use the local preview with Node.js 22 or newer:

```sh
npm start
```

Open http://127.0.0.1:8000/. The native button is ready for keyboard use;
showing and changing quotes will come in a later task.

For the three milestone browser checks, install the development dependency and
Chromium, then run:

```sh
npm install --no-audit --no-fund
npm test
```

The Playwright checks start their own local server on port 8001 and cover both
the home address and direct file opening. Appearance and wording still need the
owner's review through **Try it on this PC**.
