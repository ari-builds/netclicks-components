# NetClicks Components

Plain HTML, CSS, and JavaScript components for local service websites. There is no framework and no build step.

## Start

1. Copy `index.html`, `USAGE.md`, and the `assets/` folder into your site.
2. In your page, add `assets/netclicks.css` in the head and `assets/netclicks.js` with the `defer` attribute before the closing body tag.
3. Copy the component markup you need from `index.html`.
4. Keep image files under 300 KB and use WebP or JPG. Crop out empty edges without cropping or stretching people.

## Components and settings

| Component | Hook | Main settings |
| --- | --- | --- |
| Rotating headline | `data-nc-rotator` | `data-words` is a JSON array of phrases. |
| Scroll reveal | `class="nc-reveal"` | Works without JavaScript and honors reduced motion. |
| Quote funnel | `data-nc-funnel` | Add `data-nc-email` or `data-nc-phone` on the section for live handoff links. |
| Cost estimator | `data-nc-estimator` | Set `data-currency`. Defaults are editable numbers, not hidden market prices. |
| Sticky contact bar | `data-nc-contact` | Set `data-nc-phone` to the full number with country code. |
| Before and after | `data-nc-compare` | Replace both images with aligned files of the same view. |
| Review strip | `data-nc-reviews` | Put verified reviews in the `application/json` block. Each needs `text`, `name`, and an `http` or `https` `url`. |
| Service-area map | `data-nc-map` | Set `data-lat`, `data-lon`, and `data-span`. |
| FAQ accordion | `details` and `summary` inside `.nc-faq` | Works without JavaScript. |
| Google source button | `data-nc-google` | Set `data-source` to a domain you own. |

## Reviews rule

Do not publish a review unless you can verify it and link to the original source. The demo intentionally ships an empty review list.

## Sending quote requests

The funnel does not send data by itself. It validates the steps and builds a summary the visitor can copy, email, or text. For automatic delivery, connect the form submit event to your own endpoint or form service.

## Responsive checks

The demo is designed for 390px and 1440px widths. Every grid uses `minmax(0, ...)` and media queries stack the main layouts on small screens. Check your own copy after adapting it, because long unbroken words or third-party embeds can still cause overflow.
