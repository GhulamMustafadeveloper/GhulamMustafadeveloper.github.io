# Ghulam Mustafa | Portfolio

Personal portfolio for the Web Development course at Iqra University, Karachi.
Hand-coded with **no frameworks, no libraries and no images**. Every visual is drawn with HTML, CSS, SVG or Canvas.

**Live site:** https://YOUR-USERNAME.github.io

## Features
| Feature | Technique |
|---|---|
| Interactive dot-field hero that reacts to the mouse | HTML5 Canvas + `requestAnimationFrame`, paused when off-screen |
| Live amortization calculator with a chart that redraws itself | Loan maths in vanilla JS, SVG generated at runtime |
| Command palette (Ctrl / ⌘ + K) | Keyboard navigation, live search filtering |
| Case-study modals | Data-driven content, focus management, Esc to close |
| Light / dark theme, remembered between visits | CSS custom properties + `localStorage` |
| Scroll reveals, word-by-word heading animation, counters | `IntersectionObserver`, DOM text splitting |
| Live Karachi clock | `Intl.DateTimeFormat` with time zones |
| Custom cursor, magnetic buttons, spotlight cards | Pointer events, CSS variables |
| Project filtering, accordion services | `data-*` attributes, native `<details>` |
| Validated contact form | Regex validation, floating labels, `mailto:` handoff |
| Responsive from 320px up, reduced-motion support | CSS Grid, media queries, `prefers-reduced-motion` |

## Structure
```
index.html
css/style.css
js/main.js
```

## Customise
Edit the `CONFIG` object at the top of `js/main.js` (email and GitHub link).
