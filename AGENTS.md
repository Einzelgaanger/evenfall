# Rules for every change

The plan is `docs/BUILD_GUIDE.md`. The look and behaviour are in `docs/prototype-app.html`: open it in a browser.
The guide beats the prototype. The prototype beats your own taste.

- Work on the milestone you were given and nothing else. Read the sections it names first.
- **Numbers and dates come from `packages/core`.** When a review opens, whether a goal is on pace, what a pattern is, where a ray is drawn: it's all there, with tests. Don't write a second version inside a component. If something's missing, add it to core with a test.
- **Words come from `packages/core/src/content.ts`.** Copy new ones exactly from the guide. If something needs words the guide doesn't have, write them, then list them for me.
- **What people write is private.** Never put any of it in a log, an error, a URL, a page title, a notification, an email or an analytics call. Log ids and error codes only. No analytics or crash package that records screens.
- **The app works with no signal and no account.** Pages read `book` from the store and call `put`. They never wait for the network.
- The app never reads or writes Supabase tables. It talks to our own routes, which scramble and unscramble. `SUPABASE_SECRET_KEY` and `DATA_KEY_V1` never appear in `apps/app`.
- A database change is a new file in `apps/site/supabase/migrations`, plus a test that another person can't reach the rows.
- Look: use `apps/app/src/ui/theme.ts`. No component kit, no new colours, no shadows, no emoji, no icon font. The only gradient is the sky.
- One main button on a screen. Lines between things, not boxes around them.
- Everything has a label for screen readers. Targets are 44 points or more. Text can be made bigger. Reduced motion means no motion.
- Every chart can be read by touch, says its numbers in words, and never relies on colour alone.
- Check a 360-point phone, a big phone, a tablet and a 1280 px browser window. Nothing scrolls sideways.
- Expo and Next.js here are newer than your training. Search their docs before using an API you're unsure of: `apps/app/AGENTS.md` says how for Expo, and Next.js keeps its own in `node_modules/next/dist/docs`. Install Expo packages with `npx expo install`, never plain `npm install`.
- Don't add a package without saying why in one line.
- Finish by running `npm run types` and `npm test`. Then tell me what you checked, what you couldn't check, and anything you did differently from the guide.
