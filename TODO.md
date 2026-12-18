# TODO

Goal: one Shizune view with tasks, time spent and my finishing rules
Due: Sun 20 Dec 2026

<!-- idea-board:start (managed by Shizune; edit freely, keep these markers) -->

## Tasks

- [x] Design the one view <!-- ib:{"id":"md-1-Design the one view","c":0} -->
- [x] Build v1 and pass tests <!-- ib:{"id":"md-2-Build v1 and pass tests","c":0} -->
- [x] Build v2: tasks.json, projects.json and demo samples <!-- ib:{"id":"md-6-Build v2","c":0} -->
- [x] See it working in a real desktop session <!-- ib:{"id":"md-3-See it working in a real","c":0,"s":1} -->
- [x] Commit, push and update the installed plugin <!-- ib:{"id":"md-4-Commit, push and update ","c":0} -->
- [ ] Fresh session in another project to confirm the rules still apply (CLAUDE.md is now CLAUDE.md.bak) <!-- ib:{"id":"md-5-Fresh session in another","c":0} -->

<!-- idea-board:end -->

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
