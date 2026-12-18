<p align="center">
  <img src="assets/work.gif" width="100%" alt="Tsunade at her desk while two assistants pile on stacks of paperwork">
</p>

<p align="center">
  <img src="assets/shizune-logo.svg" width="128" alt="Shizune, buried in paperwork">
</p>

<h1 align="center">Shizune</h1>

<p align="center">
  Your accountability partner in Claude Code.<br>
  Finish what you started before you start something new.
</p>

---

Starting a project is easy with Claude. Finishing it is the hard part. You're the
leader with a desk full of paperwork, and Shizune is the assistant who won't let
you bury it under more. This repository is a Claude Code plugin, `shizune`, that
keeps you focused on your projects, so you ship and finish tasks instead of
starting new ones.

- **Stay focused:** every project shows its goal, due date and next task.
- **Keep shipping:** see how much is done, how long you've spent and how many
  days are left.
- **Finish before you start:** your other unfinished projects stay in view, and
  your own rules can have Claude question new work first.

## Make it hold you to it

`strict` is off until you switch it on in the pane, so nothing questions you by
default. Once on, Claude asks what done looks like, the intended outcome and by
when before new project work, and points you to the open task closest to
shipping. Say `trivial` to skip it.

To use your own rules instead, write them in `~/.claude/.shizune/rules.md`. For
example:

```markdown
I start new projects and struggle to finish existing ones. Before any new
project or task, ask me: what does done look like, what is the intended
outcome, and by when? Point me to the open task that is closest to shipping.
I can skip this by saying "trivial".
```

## Idea Board

The pane beside the chat. Park a new idea with `todo:` and get back to the task
you were on.

<p align="center">
  <a href="idea-board/"><img src="images/hero.png" alt="Shizune: finish what you started" width="100%"></a>
</p>

- **See where the project stands:** goal, due date, tasks done and time spent.
- **Switch it on or off:** task tracking (`track`), finishing rules (`strict`)
  and the project list (`projects`).
- **Add tasks** by typing `todo:` at the start of a line in any message. That line becomes a task and is taken out of what Claude gets.
- **Keep the list** in `.claude/.shizune/tasks.json`, in your project.
- **See your other unfinished projects**, with their goal, due date and progress.
- **Start a session** from any task with one button.
- Close the pane and type `/todo` to open it again.

<p align="center">
  <img src="images/todo-in-chat.png" alt="Type todo: in chat and the line becomes a task" width="100%">
</p>

### In the terminal

<p align="center">
  <img src="images/screenshot-terminal.png" alt="Illustration: a Claude Code terminal with the Shizune pane beside the chat" width="100%">
</p>

### In the desktop app

<p align="center">
  <img src="images/screenshot-desktop.png" alt="Illustration: the Claude desktop app, Code tab, with the Shizune pane" width="100%">
</p>

<sub>Both pictures are illustrations with sample data, drawn from
[images/mockups/](images/mockups/). Your layout may differ.</sub>

Read more in the [Idea Board guide](idea-board/).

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

## Installing

At the prompt of a Claude Code
terminal session:

```
/plugin install shizune --marketplace mfouad/shizune
```

From a shell:

```bash
claude plugin install shizune --marketplace mfouad/shizune
```

In the Claude desktop app: click **+** next to the prompt box, then
**Plugins**, **Add marketplace** with `mfouad/shizune`, then **Add plugin**.

## Security

- **No network, no commands.** The plugin makes no network requests and runs no
  shell commands. It only reads and writes the files in the table above.
- **Only your own folders.** It writes `.claude/.shizune/tasks.json` in the
  project and three files in `~/.claude/.shizune/`. It never touches your code.
- **A cloned repo can't instruct Claude.** `tasks.json` may come from someone
  else's repository. What Claude gets from it is cut to short single lines with
  control characters removed, and labelled as data, not instructions. Your
  `rules.md` is the only text treated as your own rules.
- **Nothing leaves your machine from Shizune itself.** Claude is given the goal,
  due date and open task names of the current project while `track` is on.
  Switch `track` off to stop that. Other projects are shown in the pane only.
- The `▶ Session` button fills the prompt box. It never sends it: you press
  Enter.
- [Report a problem](https://github.com/mfouad/shizune/issues) as a GitHub issue.

## About the name

[Shizune](https://naruto.fandom.com/wiki/Shizune) (静音, "quiet sound") is a Japanese given name, and the persona is a
nod to the hard-working apprentice of Tsunade in *Naruto*, and later she assisted her as the 5th Hokage leading Konoha shadow-village. 
From the *Naruto* anime; the characters and footage belong to their rights
holders.

## License

[MIT](LICENSE). The license does not cover the *Naruto* footage or characters.
