<p align="center">
  <img src="assets/work.gif" width="100%" alt="Tsunade at her desk while two assistants pile on stacks of paperwork">
</p>

<p align="center">
  <img src="assets/shizune-logo.svg" width="128" alt="Shizune, buried in paperwork">
</p>

<h1 align="center">Shizune</h1>

<p align="center">
  Your assistant for Claude Code, for when you're buried in work.
</p>

---

You're the leader with a desk full of paperwork. Shizune is the assistant who
keeps it in order. This repository is a Claude Code plugin, `shizune`, that
helps you finish the projects you have open.

## Idea Board

A task list in a pane beside the chat, so the ideas you have mid-session don't
get lost.

<p align="center">
  <a href="idea-board/"><img src="images/hero.png" alt="Idea Board: ideas, kept beside the chat" width="100%"></a>
</p>

- **See where the project stands:** goal, due date, tasks done and time spent.
- **Set your own rules** for Claude in `~/.claude/.shizune/rules.md`, and switch
  them (`strict`) or task tracking (`track`) off.
- **Add tasks** in the pane, or type `todo:` at the start of a line in any
  message. That line becomes a task and is taken out of what Claude gets.
- **Keep the list** in `TODO.md`, plain Markdown you can edit by hand.
- **See your other unfinished projects**, with their goal, due date and progress.
- **Start a session** from any task with one button.
- Close the pane and type `/ideas` to open it again.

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

## About the name

[Shizune](https://naruto.fandom.com/wiki/Shizune) (静音, "quiet sound") is a Japanese given name, and the persona is a
nod to the hard-working apprentice of Tsunade in *Naruto*, and later she assisted her as the 5th Hokage leading Konoha shadow-village. 
From the *Naruto* anime; the characters and footage belong to their rights
holders.

## License

[MIT](LICENSE). The license does not cover the *Naruto* footage or characters.
