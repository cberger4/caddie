# Fairway

A mobile-first shot planner for Nintendo Switch Sports Resort golf on Switch 2. React and Vite build a static site and a portable HTML copy from the same source. All calculations run in the browser. There are no accounts, analytics, API keys or application servers.

## Run

Use Node 22.12+ or Node 24 with npm.

```sh
npm ci
npm test
npm run dev
```

For production, run `npm run build` and serve the contents of `dist/` on any static host. Run `npm run preview` to inspect locally. Relative URLs support hosting in a repository subdirectory. The separate `dist/Fairway.html` embeds the app, font and course data. Open it in a JavaScript-capable browser for offline use. Some mobile file previews disable scripts or storage.

## Play

1. Pick a hole. Replace the suggested finish distance with the live pin distance or intended landing lane finish. Changing holes resets shot conditions.
2. Choose Flight or Putt. Select the lie and route. Manually entered distances stay fixed when switching strategies.
3. Face the intended target before copying the upper wind arrow. Zero degrees is a tailwind. A clockwise 90° is a push to the right. Aim is the correction from the original line.
4. Check carry and rollout against the live minimap. Enter edge distances in Slopes & hazards. Zero skips a limit. To scale one club temporarily, lock it and enter a visible map distance and its dot position.
5. Save actual results to History. Enable learning only on a clean trial. It blends 20% of the observed full-scale equivalent into the current calibration. Export CSV regularly. Clearing browser data removes the local log and settings.

## Resort edition

The planner covers 27 holes in Resort, Classic and Special groups. Select the hole by group in the hole menu. The only flight clubs are Wedge, 9I, 7I, 5I, 3I, 3-Wood and Driver. Select Putt for the putter. The 3-Wood is visible in the sampled match footage and can be switched off in Settings. The full bag has not been independently verified on hardware.

- Compare clubs recalculates the same target for each enabled club. Tap a row to lock it. A map scale override applies only to its locked club.
- Guide shows a dynamic carry chart based on Settings. Flat rollout can be calibrated separately. The old Switch PDFs and workbook under public/guides are archived and excluded from both builds.
- Existing Resort settings migrate by club name into a separate storage key. Unsupported and non-Resort history stays available through Export older records. Earlier Special hole selections map to their Resort counterparts.
- The 27 layouts are based on Nintendo and community material linked in Guide. Routes are suggestions. Hole 26 needs a live distance. The test suite uses 150 yards on that hole solely as a synthetic input.

## Model and limits

The estimated club scales, linear power mapping, wind coefficients, terrain limits, rollout, four-dot meter and 14 ft putting scale need personal calibration. No independent gameplay trials establish prediction error. The calculator tries a reachable club with room at the entered boundaries before considering a tighter line. Trees, curves, exact hazard geometry and pin coordinates are outside the model. The 0–60 mph range includes stress tests.

- `src/services/clubs.js` defines the bag, calibration migration, lie limits and automatic selection.
- `src/services/shots.js` estimates wind, carry, release, putting and hazard clearance. Measured pullback adds that many yards to the required carry on checked shots. Hazard checks include both endpoints.
- `src/db.json` and `src/services/courses.js` contain the course and references.
- `src/Coach.jsx` links [NWN Aidan’s seven lessons](https://youtu.be/iHAGdN7Pv7A). Six personal pin labels per hole are provided for recording results.
- `src/services/coaching.js` uses the nearest of 16 sampled HUD speeds up to 33 mph and projects tutorial crosswind ranges using the absolute sine of direction. Three dots as the near-full cutoff is a heuristic. Use either the green-square reference or the independent degree-based correction.
- `src/services/storage.js` handles local data and CSV export. `offline.js` packages the portable build with third-party notices.

This project is unaffiliated with Nintendo.

## NWN Aidan preview evidence

The Guide and hole pages link nine Resort ace sequences. The observed result banners came from 320 × 180 YouTube storyboards sampled every ten seconds. The last visible club may precede a switch, and the purple bar is only an estimate. These are reference observations. The solver never imports the examples. One World Cup video with an older club interface was excluded. All 16 wind presets appeared in sampled match displays. Speeds above 33 mph remain possible as model stress tests without a tutorial level. The samples do not establish the maximum wind, exact swing power or distance errors.

### Ranked match notes

Open a hole in Guide or the planner to compare 48 decisions across the 27 Resort holes. The 216 links index 12 NWN Aidan ranked rounds in submission order. Match 11 used another interface and is excluded. Timestamps are approximate. Notes summarize commentary alongside sampled previews. Wind sorting only compares speeds. A stated target, practice bar and actual impact may differ. These observations do not fit or override the distance model.
