# Blerdent

Website for a dental clinic in Lezhë, Albania. Concept project, built with plain HTML, CSS and JavaScript.

The idea was to explain treatments instead of just listing them. When you open a service, an SVG tooth shows what happens: the filling goes in, the braces straighten the teeth, the implant replaces the root.

## Features

- 12 services linked to an animated SVG tooth
- Booking form that writes the WhatsApp message for the patient
- Live open/closed status, always in Albanian time
- Albanian, Italian and English
- Works on phones, by keyboard and with reduced motion turned on

## Run it

Open `index.html` in a browser. There is nothing to install or build.

## Structure

```
index.html       content (Albanian, with English in data-en)
css/style.css    layout, colours and tooth animations
js/config.js     phone number, opening hours, show or hide prices
js/main.js       language switch, booking, opening hours
js/it.js         Italian texts
```

Add `?lang=it` or `?lang=en` to the address to open the site in that language.

Fonts: Familjen Grotesk and Figtree.
