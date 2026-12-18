<p align="center">
  <img src="../images/hero.png" alt="Shizune: finish what you started" width="100%">
</p>

# Idea Board

A mod in [Shizune](../README.md), your accountability partner in Claude Code. It
keeps your project's goal, due date and tasks in a pane beside the chat, so you
stay on what you're finishing. Type `todo:` in a message to park a new idea
without leaving the chat.

It works in the Claude desktop app (Code tab) and in the terminal.

## Install

Idea Board comes with Shizune. At the prompt of a Claude Code terminal session:

```
/plugin install shizune --marketplace mfouad/shizune
```

From a shell:

```bash
claude plugin install shizune --marketplace mfouad/shizune
```

In the Claude desktop app, where `/plugin` does not run: click **+** next to
the prompt box, then **Plugins**, **Add marketplace** with `mfouad/shizune`,
then **Add plugin**.

Once it is installed, the pane opens when a session starts. If you close it,
type `/todo` to open it again.

## The pane at a glance

The first line is a toolbar with three switches and the 🔄 reload button. Under
it, **📌 This project** shows the goal, a progress bar, the time you've spent, the due
date and the next open task. A due date written as `20 Dec 2026` or
`2026-12-20` is shown relative to today, such as `in 2 days (20 Dec)`. To set
the goal or due date, ask Claude or edit `tasks.json`.

## Files

| File | Holds | Written by |
| --- | --- | --- |
| `<project>/.claude/.shizune/tasks.json` | The goal, due date, tasks and time spent. The only place tasks live. | The pane, `todo:`, Claude, or you |
| `~/.claude/.shizune/projects.json` | Every unfinished project, with its progress. | Shizune |
| `~/.claude/.shizune/config.json` | The `track`, `strict` and `projects` switches, for every project. | The toolbar |
| `~/.claude/.shizune/rules.md` | Optional: your own rules for `strict`. | You |

A `tasks.json` looks like this. A task you add by hand needs only its `text`:

```json
{
  "goal": "Send the first issue to 50 readers",
  "due": "23 Dec 2026",
  "spentMs": 5700000,
  "tasks": [
    { "id": "draft", "text": "Draft issue one", "isDone": true },
    { "text": "Set up the signup page" }
  ]
}
```

`tasks.json` sits inside your project folder, so git sees it. Commit it to keep
the list with the code, or add `.claude/.shizune/` to `.gitignore` to keep it
(and your time spent) to yourself.

## Behavior

- A folder is a project once it has a `tasks.json`. Adding your first task
  creates it.
- The file is read again before every change and after every Claude turn, so
  edits made by hand, by Claude or by another session are kept.
- A file that is not valid JSON is reported in the pane and never written over.
- A project joins **Other projects to finish** when you open a session in it,
  and leaves when every task is done. The pane shows how many there are and lists the five closest to done, each with a progress bar. A 🏁 marks the closest one.
- Time is your engaged time with Claude: the gaps between session start, your
  messages, finished turns and session end, each counted up to 5 minutes, so
  time away is left out. It is saved as you go. Two sessions open on one project
  both count. It is only kept once the project has a `tasks.json`.
- `TODO.md` is not read or written.

| Switch | Default | When on |
| --- | --- | --- |
| `📋 track` | on | Claude gets the goal, due date and open tasks (again when they change) and is told to keep `tasks.json` up to date. |
| `📏 strict` | off | Claude is given your `rules.md`, or a short built-in rule: ask what done looks like, the intended outcome and by when before new project work. Say `trivial` to skip it. |
| `📂 projects` | on | The pane lists your other unfinished projects. Off only hides them. |

<p align="center">
  <img src="../images/storage.png" alt="tasks.json in your project, and Shizune's files in your Claude folder" width="100%">
</p>

## Using it

### The pane

<p align="center">
  <img src="../images/pane.png" alt="The Shizune pane: toolbar, this project, tasks and other projects" width="400">
</p>

- **Add a task** by typing `todo:` in the chat (see below), or by adding it to
  `tasks.json`. The first line is the title, and any further lines are shown as
  detail under it.
- **Tick the circle** to mark a task done. The pane lists open tasks only; done
  ones stay in `tasks.json`, and the progress bar counts them.
- **▶ Session** puts a request for a new Claude session into your prompt box,
  with the task as its brief. Press Enter to send it. A small orange `▸`
  marks tasks you have started a session for.
- **🗑 Delete** removes a task.

### `todo:` in the chat

<p align="center">
  <img src="../images/todo-in-chat.png" alt="A todo: line is taken out of the message and added to the board" width="100%">
</p>

Any line of a message you send that **starts** with `todo:` (any
capitalisation) is added to the board and taken out of the message:

| You send | What happens |
| --- | --- |
| `todo: write the README` | The task is added and the message is not sent. You see a note saying it was added. |
| Several lines that all start with `todo:` | All of them are added and the message is not sent. |
| A request plus a `todo:` line | The task is added, the `todo:` line is cut out, and Claude gets the rest. A notification says what was added. |

`todo:` in the middle of a sentence is left alone. Only messages you type (or
send from Remote Control) are read: slash commands and messages from other
plugins or background tasks are never changed.

## Developing

```
idea-board/
├── register.tsx        the mod
├── register.test.tsx   tests
└── README.md           this file
```

The mod is loaded by Shizune's `hooks/hooks.json`, and its state types are in
`types/index.d.ts` at the repository root. From the repository root:

```bash
claude --plugin-dir .
```

```bash
claude plugin validate .
```

```bash
claude plugin test .
```

## Designs

The images in [`images/`](../images/) are drawn in Claude's palette: Ivory
`#FAF9F5`, Slate `#141413` and Clay `#D97757`, with a serif headline over a
sans body. The hero, pane, storage and screenshot images are built from
[`images/mockups/`](../images/mockups/); `todo-in-chat.png` is an export of the
Shizune design canvas.
