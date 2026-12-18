"""Draws the social posts: one square image and one caption each. Needs Chrome."""
import pathlib
import subprocess

HERE = pathlib.Path(__file__).parent.resolve()
OUT = HERE / 'gallery'
LOGO = (HERE.parent / 'assets' / 'shizune-logo.svg').as_uri()
INSTALL = '/plugin install shizune --marketplace mfouad/shizune'

CSS = """<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1080px;overflow:hidden;padding:80px;display:flex;flex-direction:column;background:#FAF9F5;color:#141413;font:30px/1.5 Inter,"Noto Sans",system-ui,sans-serif}
h1{font-family:"Source Serif 4","Noto Serif",Georgia,serif;font-weight:400;font-size:92px;line-height:1.08;letter-spacing:-.02em}
.brand{display:flex;align-items:center;gap:18px;font-size:28px}
.main{flex:1;display:flex;flex-direction:column;justify-content:center;gap:48px}
.card{background:#fff;border:1px solid #e4e1d8;border-radius:28px;padding:40px 44px;box-shadow:0 16px 48px #14141314}
.me{align-self:flex-end;background:#F0EEE6;border-radius:28px;padding:20px 32px}
.mono{font-family:"JetBrains Mono","DejaVu Sans Mono",monospace}
.dim{color:#6b6a65}.clay{color:#D97757}
.cmd{font-size:22px;background:#141413;color:#f0eee6;border-radius:16px;padding:24px 28px}</style>"""

POSTS = {
    '1-launch': (
        f'<h1>Finish what<br>you started.</h1><p class="dim">Your accountability partner<br>in Claude Code.</p><div class="mono cmd">{INSTALL}</div>',
        'I built Shizune, a free Claude Code plugin that helps you finish what you started. '
        "It's on Product Hunt today. Tell me where it falls short: <launch link>",
    ),
    '2-questions': (
        '<h1>New feature?<br>Not so fast.</h1><div class="me">add a referral program</div>'
        '<div class="card">Before I add it:<br><br>1. What does done look like?<br>2. What is the intended outcome?<br>3. By when?</div>',
        'Claude makes starting things very easy. With strict on, Shizune has it ask three questions first: '
        'what does done look like, what is the outcome, and by when? <launch link>',
    ),
    '3-todo': (
        '<h1>Park the idea.<br>Stay on the task.</h1>'
        '<div class="card mono"><span class="clay">todo:</span> next big idea▌</div>'
        '<p class="dim">The line becomes a task.<br>Claude never gets distracted by it.</p>',
        'Your next big idea always shows up mid-task. Type "todo: next big idea" and Shizune parks it '
        'on your list while you keep going. <launch link>',
    ),
    '4-pile': (
        '<h1>How many projects<br>are half done?</h1><div class="card">📌 launch-newsletter · ▰▰▰▱▱▱ 2/4 🏁<br>'
        '<span class="dim">📅 in 5 days</span><br><br>portfolio-site · ▰▰▱▱▱▱ 1/3<br><span class="dim">📅 in 13 days</span>'
        '<br><br>invoice-tool · ▰▰▱▱▱▱ 1/3<br><span class="dim">📅 in 28 days</span></div>',
        'Shizune keeps your unfinished projects in view inside Claude Code, with progress and due dates. '
        'How many are on your pile? <launch link>',
    ),
}

for name, (body, caption) in POSTS.items():
    page = OUT / 'page.html'
    page.write_text(f'{CSS}<div class="brand"><img src="{LOGO}" width="64"><b>Shizune</b></div><div class="main">{body}</div>')
    subprocess.run(
        ['google-chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars',
         '--window-size=1080,1080', f'--screenshot={OUT / f"social-{name}.png"}', page.as_uri()],
        check=True, capture_output=True,
    )
    page.unlink()
    (OUT / f'social-{name}.txt').write_text(caption + '\n')
    length = len(caption.replace('<launch link>', 'x' * 23))
    assert length <= 280, (name, length)
    print(name, length)

WHEN = ('Launch day', 'Day 2', 'Day 3', 'Day 4')
readme = ('# Social posts\n\nReplace `<launch link>` before posting. These images are not for the '
          'Product Hunt gallery.\nProduct Hunt text is in [product-hunt.md](../product-hunt.md).\n'
          'This file is written by `launch/social.py`.\n')
for (name, (_, caption)), when in zip(POSTS.items(), WHEN):
    readme += f'\n## {name[0]}. {when}\n\n![](social-{name}.png)\n\n```text\n{caption}\n```\n'
(OUT / 'README.md').write_text(readme)
