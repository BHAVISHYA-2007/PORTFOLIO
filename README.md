# Bhavishya Bhati

Open Portfolio.html for a standalone preview. For development use Node 22.20 or newer, run `npm ci` and `npm run dev -- --port 5183`. Run `npm run build` and publish the contents of `dist` to a static host. For GitHub Pages, the workflow in `.github/workflows/pages.yml` builds and deploys `dist` on pushes to `main`. In the repository settings, set **Pages > Build and deployment > Source** to **GitHub Actions**. Set the Open Graph image in index.html to an absolute URL on your domain before publishing.

## Contact

Without configuration the form opens an addressed email draft. The visitor sends it in their email app. For direct delivery create and verify a Formspree form for the address in src/profile.ts. Set VITE_FORM_ENDPOINT in .env.local or your host’s build environment to the public HTTPS form submission URL. Rebuild, deploy and test with your own inbox. Never put a private API key in a VITE variable. The form posts name, email, subject and message as multipart form data and expects a successful HTTP status. Enable spam filtering at the provider.

## Content

Edit src/profile.ts for profile, social links, skills, projects, milestones and experience. Optional project fields include role, features, problem, image, repo and live. Add files under public and use paths beginning with ./ . Omitted fields stay hidden. Replace public/Bhavishya-Bhati.pdf with your approved résumé or run `node --experimental-strip-types resume.mjs` with Chrome installed to regenerate the one-page summary. Review the supplied skills and campus involvement before publishing. The LinkedIn profile export supplied role dates and certification titles. Public LinkedIn posts confirmed the Bronze reward and campus events.

Profile details and public contact come from the brief and [GitHub profile](https://github.com/BHAVISHYA-2007). The Smart Home image is a screenshot of the [public dashboard](https://smart-home-iot-nu.vercel.app/). Delhi Sudarshan, Kolam and Q-fficient were captured from the linked live demos. Q-fficient displays simulated data. Suvidha shows its README logo and repository screenshot because its public app failed to start. Tatva, MediaBox and Predictive Analytics use original illustrations. The hero portrait is from DSC_4151.JPG. The About portrait comes from the shared Portfolio album. Run node media-test.mjs after rebuilding to test the simulator. The simulator exports standalone JavaScript logic, not ESP32 firmware. The page uses local fonts and images.

## Verification

With Chrome installed and the development server on port 5183, run `node test.mjs` for five viewport sizes. Create a sibling work folder for screenshots first. After a build run `node offline.mjs` to refresh the standalone file and `node verify.mjs` to check dialogs, download and simulated form responses. For an offline preview leave VITE_FORM_ENDPOINT unset at build time.


## Digital toolbox

Tool definitions are in src/Toolbox.tsx. Brand artwork comes from Devicon, Simple Icons (Espressif) and LobeHub Icons (Gemini and AI Studio). Generic concepts use Lucide. Run node toolbox-test.mjs with the development server running to check desktop, keyboard, touch and offline behavior.

## Interactive components

Drag or flick the four hero stickers. Double-click or press Enter while focused to return one to its original position. Use the circular arrow to reset them together. Arrow keys move stickers and board parts.

In the lab, choose a component by tapping it or drag it onto the circuit with a mouse. The hardware illustrations represent a simulated DHT11, photoresistor, soil moisture probe, ESP32, fan, lamp and pump. Arrange resets the layout while preserving sensor and output choices. Run node interaction-test.mjs and node touch-test.mjs after refreshing Portfolio.html to verify the interactions.
The 27 tool keys share a collision area. Drag or flick them, or focus a key and use arrow keys. Tap for details. Reset logos or Escape restores the grid. Run node physics-test.mjs to check desktop and touch interactions.

## Explore the lab

Open #explore for Ask ME AI, Event globe and Pixel booth. Ask ME AI also appears in the hero. Its local Naive Bayes intent classifier and portfolio search use src/guide.ts and src/profile.ts. It retrieves portfolio facts and supports simple project follow-ups. No remote model, chat storage or API key is involved.

The globe uses D3 orthographic projection with Natural Earth land data from world-atlas. The Delhi NCR inset is schematic. Points represent approximate public venues or the city, never a private address. Edit the stops in src/Atlas.tsx.

Camera capture works best on HTTPS or localhost with browser permission. Open the site with npm run dev for local testing. If a browser restricts file URLs, choose a JPEG, PNG or WebP instead. Images are processed in browser memory. Save PNG explicitly to keep a card.

Tap BB five times quickly for After hours. Type ORBIT outside a form for Star trail. The exit control restores the standard palette. Reduced motion suppresses the moving trail.

Run npm run build then node offline.mjs to regenerate Portfolio.html. With the dev server running at localhost port 5183, node extras-test.mjs checks the hosted and standalone experiences in Chrome using simulated camera input.

## Pocket arcade

Open #arcade, pick a game, then use the play button. Sound starts off. Each game has its own local high score in browser storage. The fullscreen control uses native fullscreen when available and an expanded layout otherwise. Leave fullscreen to change games. Snake uses the arrow keys or pad. Move the paddle in Brick Breaker by dragging or using left/right. Pixel Runner uses tap or Up. Circuit Connect, Debug the Code and Memory Match use buttons. Type the displayed JavaScript exactly in the 60-second typing game.

Run node arcade-test.mjs after npm run build and node offline.mjs with the dev server on port 5183. Tests cover desktop and touch controls in Chrome.
