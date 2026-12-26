# Fairway

A mobile-first shot planner for Nintendo Switch Sports Golf. React and Vite build a static site and a portable HTML copy from the same source. All calculations run in the browser. There are no accounts, analytics, API keys or application servers.

## Run

Use Node 22.12+ or Node 24 with npm.

```sh
npm ci
npm test
npm run dev
```

For production, run `npm run build` and serve the contents of `dist/` on any static host. Run `npm run preview` to inspect locally. Relative URLs support hosting in a repository subdirectory. The separate `dist/Fairway.html` embeds the app, font and reference downloads. Open it in a JavaScript-capable browser for offline use. Some mobile file previews disable scripts or storage.

## Play

1. Pick a hole. Replace the suggested finish distance with the live pin distance or intended landing lane finish. Changing holes resets shot conditions.
2. Choose Flight or Putt. Select the lie and route. Manually entered distances stay fixed when switching strategies.
3. Face the intended target before copying the upper wind arrow. Zero degrees is a tailwind. A clockwise 90° is a push to the right. Aim is the correction from the original line.
4. Check carry and rollout against the live minimap. Enter edge distances in Slopes & hazards. Zero skips a limit. To scale one club temporarily, lock it and enter a visible map distance and its dot position.
5. Save actual results to History. Enable learning only on a clean trial. It blends 20% of the observed full-scale equivalent into the current calibration. Export CSV regularly. Clearing browser data removes the local log and settings. The static workbook keeps its original defaults.

## Project map

- `src/services/shots.js` computes wind, carry, rollout, putting, strategy targets and feasible wind bands.
- `src/services/clubs.js` owns club characteristics, lie limits, eligibility and selection.
- `src/services/storage.js` stores local preferences and history and exports CSV.
- `src/db.json` includes 21 holes, player reports and source URLs.
- `src/main.jsx`, `src/Course.jsx` and `src/style.css` define the planner, guide, history, calibration, decorative landscape and responsive design.
- `public/guides/` contains the field guide, reference cards and Excel workbook.
- `test/planner.test.js` covers all 61,488 default route and wind scenarios, plus regression, lie, spin, hazard and putting cases.
- `offline.js` packages a portable build. Third-party licenses are in `public/THIRD-PARTY-NOTICES.txt`.

## Accuracy

This independent guide uses estimated coefficients. No independent gameplay trials establish real shot error. The club service chooses the shortest capable candidate that meets the entered longitudinal limits, or reports a blocked or short result. The model assumes linear map marks, proportional wind response and simplified roll. Curves, tree collisions, exact hazard boundaries and pin coordinates are outside the model. The 0–60 mph input range is a stress-test range. Club scales, route lengths and the 14 ft putting scale need personal calibration. The workbook and PDFs describe the underlying model and earlier validation. See the Guide tab for sources.

This project is unaffiliated with Nintendo.

## Resort edition

New installations open on the 27-hole Switch 2 course. Existing Switch profiles open on Original · 21. Change editions above the hole selector. Original holes 19, 20 and 21 correspond to Resort 24, 23 and 25. Hole 23 has a longer tee and a new par. Unmatched holes return to 1 on the original course. The layouts also cover the 21 holes of Wii Sports Resort. The calculator uses Switch estimates and does not simulate Wii physics.

- `src/services/courses.js` combines 18 shared holes and nine Special layouts. Course notes and estimated targets are separate. Enter live yardage on 26. Original survival scoring, workbook and PDF downloads remain original-edition references.
- `src/Coach.jsx` links the seven chapters of [NWN Aidan’s tutorial](https://youtu.be/iHAGdN7Pv7A). The six pin labels are personal memory slots. Calibration is separate between editions. Old log entries retain original numbering.
- `src/services/coaching.js` estimates level by rounding mph divided by 2.236936, then scales the creator's crosswind ranges by the absolute sine of direction. The level dropdown uses illustrative mph values. Three dots as the near-full cutoff is an app heuristic. Use one aiming reference only. Direction, square projection and skim warnings are practice aids. The degree-based predictor remains independent.
- Measured pullback adds that many yards to the required carry for checked shots. Hazard checks include both endpoints. The default is zero. Curves and launch rolls have no calibrated distance model.
