# Product Hunt launch kit

Launch: **Sun 20 Dec 2026, 12:01 am Pacific**. Done means: the launch is live,
the first comment is posted and the install command works for a stranger.

## Before you schedule

- [x] Commit and push 0.6.1.
- [ ] Run the install command below on a clean setup, then open a session in another project.
- [ ] Decide on the Naruto GIF, name and logo (rights belong to others).

## Fields

| Field | Value |
| --- | --- |
| Name | Shizune |
| Tagline (43/60) | Finish what you started, inside Claude Code |
| Link | https://github.com/mfouad/shizune |
| Launch tags (max 3) | Developer Tools, Productivity, Artificial Intelligence |
| Pricing | Free |
| Logo | `launch/gallery/logo-240.png` |
| Gallery | `launch/gallery/1-*` to `4-*`, in number order |
| Video | Skip. It is optional. |
| Role | Maker |

Description (404/500):

> Starting a project with Claude is easy. Finishing is the hard part. Shizune is a Claude Code plugin that keeps your goal, due date, next task and time spent in a pane beside the chat. Type todo: to park an idea without leaving your task. Switch on strict and Claude asks what done looks like, the outcome and by when before new work. Your tasks live in a JSON file in your project. Free and MIT licensed.

The gallery screens are illustrations with sample data. Say so if asked, or swap
in real captures.

## First comment

> Hi Product Hunt 👋
>
> I start new projects and struggle to finish the old ones. Claude Code made
> starting even easier, so my pile grew.
>
> Shizune is the assistant at your desk who points at the paperwork you already
> have. It shows your goal, due date and next task beside the chat. `todo:` parks
> a new idea without derailing you. With **strict** on, Claude asks what done
> looks like before taking on something new, and you can write your own rules.
> It is off by default, and saying `trivial` skips it.
>
> Install: `/plugin install shizune --marketplace mfouad/shizune`
>
> What makes you abandon a project halfway? I'd like to build against that.

## Replies to have ready

- **Why not a todo app?** The list is where you already work, and Claude reads it.
- **Where is my data?** Tasks are in `.claude/.shizune/tasks.json` in your project. Claude is given the goal and open tasks while `track` is on.
- **Does it block me?** No. It asks. `strict` is off until you switch it on.
- **Terminal or desktop?** Both.

## Launch day

1. Check the page is live, and that your first comment is pinned.
2. Share the link where you already post. Ask for feedback, **never for upvotes**: it can get the launch removed.
3. Answer every comment the same day.

Post to share:

> I built Shizune, a Claude Code plugin that helps you finish what you started. It's on Product Hunt today, and I'd love to hear where it falls short: <launch link>

## Rules source

[Build your product page](https://help.producthunt.com/en/articles/17834537-4-build-your-product-page) and
[promotion rules](https://help.producthunt.com/en/articles/17734384-5-how-to-promote-your-launch-and-what-to-avoid).

## Social posts

Each post in `launch/gallery/` is a `social-*.png` (1080x1080) and a `.txt` caption with the same name.
Do not upload these to the Product Hunt gallery.

1. `social-1-launch`: post on launch day, after the page is live.
2. `social-2-questions`, `social-3-todo`, `social-4-pile`: one a day after that.

Replace `<launch link>` in each before posting. Redraw with `python3 launch/social.py`.
