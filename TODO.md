# TODO

Goal: one Shizune view with tasks, time spent and my finishing rules
Due: Sun 20 Dec 2026

Tasks, goal and due date are in `.claude/.shizune/tasks.json`. This file holds notes only.

## Resume notes - 2026-12-18

v2 is committed and pushed to main, 0.3.2 with pane icons and a "This project" section. No more UI changes before the commit. 14 tests and `claude plugin validate .` pass.
- Tasks: `TODO.md`. Copy and time: `<project>/.claude/.shizune/tasks.json`. Project list: `~/.claude/.shizune/projects.json`
- Rules: `~/.claude/.shizune/rules.md` (the old `~/.claude/shizune/` copy can be deleted)
- "Local only" and `.claude/ideas.md` are gone
- Demo data: `samples/` (3 made-up projects, listed in your `projects.json`)

Pick up here (about 10 minutes):
- New desktop session on this folder: header `rules: on`, "Other projects to finish" shows the 3 samples
- Then a session in `samples/launch-newsletter` for the per-project view
- Tick "See it working", then commit and push. Due Sun 20 Dec
- 2026-12-18: docs trimmed to current scope (`PLANNED.md` deleted). Keep all marketing images and logos.
- 2026-12-18: built `track` and `strict` toggles (0.4.0, 15 tests pass), global in `~/.claude/.shizune/config.json` (since 0.4.1). Renamed `~/.claude/CLAUDE.md` to `CLAUDE.md.bak`; rules now come only from `~/.claude/.shizune/rules.md` (undo: `mv ~/.claude/CLAUDE.md.bak ~/.claude/CLAUDE.md`)
- 2026-12-18: README has terminal and desktop mockups (`python3 images/mockups/build.py`, then headless Chrome at 1200x700 @2x). Replace with real captures after the pane check if they differ.
- 2026-12-18: added `.claude-plugin/icon.png` from the logo (0.4.2). The directory fixes the listing icon on first submit. Added an MIT `LICENSE` (0.4.3), with relative due dates.
- 2026-12-18: 0.5.0 adds the toolbar and `projects` switch (17 tests pass), installed but not committed.
- 2026-12-18: READMEs and plugin descriptions reframed as "accountability partner"; hero, pane and storage images redrawn (`python3 images/mockups/marketing.py`). Not committed, with 0.5.0.
- 2026-12-18: 0.5.1 adds built-in default rules (used when there is no `rules.md`). Installed, not committed.
- 2026-12-18: 0.6.0 stores tasks in `tasks.json` only (no `TODO.md`), and `strict` is off by default. Installed, not committed. `~/.claude/.shizune/rules.md` still says to keep a `TODO.md`.
- 2026-12-18: 0.6.1 counts engaged time (gaps between activity, capped at 5 minutes). Not committed.

## Product Hunt - 2026-12-18
Kit is ready in `launch/product-hunt.md` (images: `python3 launch/build.py`). Not committed.
Pick up here, in order: 1) commit and push, 2) clean install test, 3) decide on the Naruto assets,
4) schedule on Product Hunt for Sun 20 Dec, 12:01 am Pacific.
- 2026-12-18: 0.6.1 and the launch kit pushed (8e8af50). Installing from GitHub into an empty config works (cloned over SSH).
  Next: open a session in another project and check the pane and `strict`, then schedule the launch.
- 2026-12-18: four social posts drafted in `launch/gallery/` (`social-*`); mockups now show `todo: next big idea`. Not committed.
- 2026-12-18: security review done: no network or shell use; task text sent to Claude is now sanitized and labelled as data (0.6.2, 19 tests pass). Not committed.
- 2026-12-18: validator warning on `prompt.submit` cleared with the documented `.catch(($, e, next) => next(e))` (a failing hook is skipped and the message goes through as typed). `claude plugin validate .` now passes with no warnings; 19 tests pass. Not committed.
- 2026-12-18: pane simplified: no add box, no Open/Done tabs (open tasks only; add with todo: in chat); /ideas is now /todo; active project stats use bigger text. 18 tests pass, validate clean. Mockups, gallery, social and video images redrawn. Not committed.
- 2026-12-18: other projects show a count and only the 5 closest to done (19 tests pass). Stats are not pinned (terminal-only, untested). Images redrawn. Not committed.
- 2026-12-18: project rows show a bar and x/y, with a 🏁 on the closest to done. 19 tests pass. Images redrawn. Not committed.
