# NetClicks Mobile Menu Component

A reusable slide-in-from-left mobile navigation panel for NetClicks client sites.

## Features

- **Slides from left** as a full-height cream panel with dimmed backdrop
- **Brand header**: initials in rounded square (brand color) + serif business name + spaced-caps tagline
- **Grouped navigation**: small spaced-caps section labels, large readable links (~20px)
- **Current page highlight** in brand color
- **Generous spacing**, panel scrolls independently
- **Accessible**: focus trap, Esc to close, backdrop click to close, link click to close, ARIA attributes
- **Hides floating elements**: adds `.nc-menu-open` class to `<body>` so Google preferred-source pill, chat widgets, etc. auto-hide
- **Themable**: all colors/fonts via CSS custom properties
- **No dependencies**: vanilla JS, ~2KB gzipped

## Installation

1. Copy `mobile-menu.css` and `mobile-menu.js` to your site's assets folder
2. Include in your pages:

```html
<head>
  <link rel="stylesheet" href="assets/mobile-menu.css">
</head>
<body>
  ...
  <script src="assets/mobile-menu.js" defer></script>
  <script>
    document.addEventListener('DOMContentLoaded', function () {
      window.NCMobileMenu.init({
        // configuration here
      });
    });
  </script>
</body>
```

## Configuration

```javascript
window.NCMobileMenu.init({
  // Brand (required)
  brand: {
    initials: 'GA',           // 2-3 letters for the brand mark
    name: 'Grand Ascension',  // Business name (serif)
    tagline: 'Credit Consultant Solutions', // Spaced-caps tagline (optional)
    href: 'index.html',       // Home link
    ariaLabel: 'Grand Ascension - home'
  },

  // Current page identifier (matches link href to add .nc-current)
  currentPage: 'home', // or 'services', 'contact', etc.

  // Navigation groups (required)
  groups: [
    {
      label: 'GET STARTED',
      links: [
        { href: 'index.html', text: 'Home' },
        { href: 'how-it-works.html', text: 'How it works' },
        { href: 'fit.html', text: 'Which option fits me?' },
        { href: 'free-blueprint.html', text: 'Free Blueprint' },
        { href: 'contact.html', text: 'Contact' }
      ]
    },
    {
      label: 'SERVICES',
      links: [
        { href: 'services.html', text: 'Packages' },
        { href: 'start-a-business.html', text: 'Start a business' },
        { href: 'areas.html', text: 'Areas we serve' }
      ]
    },
    {
      label: 'LEARN',
      links: [
        { href: 'blog.html', text: 'Blog' },
        { href: 'faq.html', text: 'FAQ' },
        { href: 'partners.html', text: 'Partners' },
        { href: 'about.html', text: 'About Jelinsky' }
      ]
    }
  ],

  // Optional CTA button at bottom
  cta: {
    text: 'Text CREDIT to 617-639-7975',
    href: 'sms:+16176397975?&body=CREDIT'
  },

  // Optional footer note
  note: 'Serving all of Massachusetts • 100% online',

  // Where to inject the burger button (default: header nav)
  headerSelector: 'header nav'
});
```

## Theming

Override these CSS custom properties in your site's CSS (before loading mobile-menu.css, or with higher specificity):

```css
:root {
  /* Panel */
  --nc-menu-bg: #f7f2ea;           /* panel background */
  --nc-menu-overlay: rgba(50,45,40,0.5); /* backdrop */
  --nc-menu-text: #322d28;         /* link text */
  --nc-menu-text-muted: #4e4740;   /* labels, notes */
  --nc-menu-line: #ddd0bd;         /* borders */

  /* Brand (must override per site) */
  --nc-brand-color: #a84b3c;       /* brand primary */
  --nc-brand-color-deep: #7c3127;  /* brand hover/active */

  /* Typography */
  --nc-font-display: "Fraunces", Georgia, serif;
  --nc-font-body: "Outfit", system-ui, sans-serif;

  /* Layout */
  --nc-menu-width: min(420px, 92vw);
  --nc-shadow: 0 10px 30px rgba(50,45,40,0.07);
}
```

## Integration Notes

### Floating Google Preferred-Source Pill (`pref.js`)

The component adds `.nc-menu-open` to `<body>` when open. The existing `pref.js` already has:

```css
.menu-open .gpref { opacity: 0; pointer-events: none; }
```

**Fix required**: Update your `pref.js` to also check for `.nc-menu-open`:

```css
.menu-open .gpref, .nc-menu-open .gpref { opacity: 0; pointer-events: none; }
```

Or update the menu to use `.menu-open` class (the component also adds this for compatibility).

### Chat Widget

Same pattern — ensure chat widget hides when `.nc-menu-open` or `.menu-open` is on body.

### Header Structure

The burger button is appended to `headerSelector` (default: `header nav`). Your header should have a nav element. On desktop (≥900px), the burger is hidden via `@media (min-width: 900px)` — ensure your desktop nav links are visible there.

## API

```javascript
var menu = window.NCMobileMenu.init({ ... });

menu.open();      // programmatically open
menu.close();     // programmatically close
menu.toggle();    // toggle
menu.isOpen();    // boolean
menu.updateCurrentPage('services'); // update highlight after SPA navigation
```

## Browser Support

- Modern browsers (ES6+)
- iOS Safari 13+, Chrome 70+, Firefox 65+, Edge 79+
- Graceful degradation: without JS, menu stays closed; links in header nav work normally

## Files

| File | Size (gz) | Description |
|------|-----------|-------------|
| `mobile-menu.css` | ~1.2 KB | Styles with CSS custom properties |
| `mobile-menu.js` | ~2.1 KB | Vanilla JS component (IIFE, UMD) |

## Example Sites Using This

- Grand Ascension (grandascensionsllc.com)
- Blumer Homes (blumer-homes-preview)
- NetClicks v2 (netclicksbyari.tech)
- Chris Miller Brick Paving (reference implementation)