# Maaye Cafe — website

A single-page site for Maaye Cafe ("Your Delulu Destination"). Pure HTML, CSS and
vanilla JavaScript — no build step, no dependencies. Open `index.html` and it runs.

The menu, prices, artwork and food photography all come from the cafe's printed
menu card (`images/menu-poster.jpg`, extracted from the original PDF).

---

## ⚠️ Before you go live — fill in 5 values

Everything that depends on real-world contact details is in **one config block** at
the top of [`js/script.js`](js/script.js):

```js
var CAFE = {
  phone:     '',   // digits only, with country code — e.g. '919876543210'
  instagram: '',   // e.g. 'https://instagram.com/maayecafe'
  address:   '',   // shown on the Visit card
  mapsUrl:   '',   // Google Maps link for "Get directions"
  opensAt:   11,   // 24h local time
  closesAt:  23
};
```

Until `phone` is set, the site does **not** link to a broken WhatsApp URL. Instead the
order is copied to the visitor's clipboard with a friendly message. Fill the number in
and every "Order on WhatsApp" button starts working immediately — no other edits needed.

Same for `instagram`, `address` and `mapsUrl`: blank values hide or soften the relevant
bit of UI rather than producing dead links.

---

## What's on the page

| Section | Notes |
|---|---|
| **Hero** | Botanical corners and the kraft "Good Food / Good Vibes / Great Times" tag, both lifted from the printed menu. Live open/closed pill. |
| **About** | Cafe story + the "Made with love, served with happiness" line from the menu card. |
| **Menu** | All 7 categories, 30 dishes. Live search, category filters, and **tap-a-price-to-order**. |
| **Gallery** | Six food shots in a mosaic, click to open full size. |
| **Visit** | Hours with a live status pill, directions and table booking. |
| **Order tray** | Slide-out basket, quantities, running total, sends the order as a formatted WhatsApp message. Survives a page refresh via `localStorage`. |

## Editing the menu

Each category is one `<article class="cat-card">` in `index.html`. A dish is one row:

```html
<li class="dish">
  <span class="dish-name">Paneer Momos</span>
  <button class="price" data-item="Paneer Momos" data-variant="Steam" data-price="79">₹79</button>
  <button class="price" data-item="Paneer Momos" data-variant="Fried" data-price="89">₹89</button>
</li>
```

`data-item`, `data-variant` and `data-price` are what the order tray reads — keep them in
sync with the visible text. Categories with a single price just use one `.price` button.

If you change prices, also update the `application/ld+json` block at the bottom of
`index.html` (it feeds Google's rich results).

## Files

```
index.html          markup + structured data
css/style.css       design tokens, layout, responsive + print styles
js/script.js        CAFE config, nav, filters, order tray, lightbox
images/             food photos, botanical art, menu poster, social preview
```

## Details worth knowing

- **Accessibility** — skip link, keyboard-operable tray and lightbox (Esc closes both),
  focus is trapped back to the trigger on close, `aria-expanded` on the nav and tray,
  and every price button has a descriptive `aria-label`.
- **Reduced motion** — the marquee, sway, float and reveal animations all switch off for
  visitors with `prefers-reduced-motion` set.
- **Print** — `Ctrl/Cmd-P` prints a clean two-column menu with the nav, gallery and
  ordering UI stripped out.
- **SEO** — description, Open Graph/Twitter preview image, and `Restaurant` + `Menu`
  structured data covering all 30 items.

## Hosting

It's a static site — GitHub Pages, Netlify or Vercel all work with zero configuration.
For GitHub Pages: repo **Settings → Pages → Deploy from a branch → `main` / root**.
