"""Draws hero.png, pane.png and storage.png. Run from anywhere; needs Chrome."""
import pathlib
import subprocess

HERE = pathlib.Path(__file__).parent
LOGO = '../../assets/shizune-logo.svg'

CSS = """<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{overflow:hidden;background:#FAF9F5;color:#141413;font:14px/1.55 Inter,"Noto Sans",system-ui,sans-serif}
h1,h2{font-family:"Source Serif 4","Noto Serif",Georgia,serif;font-weight:400;letter-spacing:-.02em;line-height:1.1}
.card{background:#fff;border:1px solid #e4e1d8;border-radius:16px;box-shadow:0 12px 40px #14141314}
.head{padding:14px 20px;border-bottom:1px solid #eeece4;font-weight:600}
.body{padding:14px 20px 18px;font-size:13px}
.row{display:flex;justify-content:space-between;gap:12px}
.dim{color:#6b6a65}.b{font-weight:700}
.input{border:1px solid #d9d5c9;border-radius:8px;padding:6px 10px;margin:10px 0;color:#77756f}
.task{margin-top:10px}.task div{padding-left:18px;font-size:12px}
hr{border:0;border-top:1px solid #e4e1d8;margin:10px 0}
code,.mono{font-family:"JetBrains Mono","DejaVu Sans Mono",monospace}
</style>"""


def task(title):
    return f'<div class="task">○ {title}<div class="dim">▶ Session &nbsp; 🗑 Delete</div></div>'


PANE = f"""<div class="card"><div class="head">Shizune</div><div class="body">
<div class="row"><span>📋 track: on &nbsp; 📏 strict: on &nbsp; 📂 projects: on</span><span>🔄</span></div>
<div class="b" style="margin-top:12px">📌 This project: launch-newsletter</div>
<div>🎯 Send the first issue to 50 readers</div>
<div>📊 ▰▰▰▱▱▱ &nbsp;2/4 done</div>
<div class="dim">⏱ 1h 35m spent &nbsp; 📅 due in 5 days (23 Dec)</div>
<div>👉 Next: Set up the signup page</div><hr>
<div class="input">Add a task, or type todo: … in the chat</div>
<div><span class="b">📝 Open</span> <span class="dim">2 &nbsp; ✅ Done 2</span></div>
{task('Set up the signup page')}{task('Send to the first 50 readers')}
<div class="b" style="margin-top:16px">📂 Other projects to finish</div>
<div>portfolio-site · ✅ 1/3</div><div class="dim">📅 in 13 days (31 Dec) · ⏱ 3h 10m</div>
</div></div>"""

HERO = f"""<style>body{{width:1280px;height:640px;display:flex;align-items:center;padding:0 96px;gap:80px}}
.left{{flex:1}}.brand{{display:flex;align-items:center;gap:14px;font-size:16px}}
h1{{font-size:68px;margin:30px 0 26px}}p{{font-size:20px;color:#3d3c39}}
.cmd{{display:inline-block;margin-top:34px;background:#F0EEE6;border:1px solid #e4e1d8;border-radius:10px;padding:13px 18px;font-size:14px}}
.right{{width:400px;flex:none}}.right .card{{zoom:.86}}</style>
<div class="left"><div class="brand"><img src="{LOGO}" width="44"><span><b>Shizune</b> <span class="dim">· for Claude Code</span></span></div>
<h1>Finish what<br>you started.</h1>
<p>Your accountability partner in Claude Code. It keeps your goal, due date and next task in view, so you ship before you start something new.</p>
<div class="cmd mono">/plugin install shizune --marketplace mfouad/shizune</div></div>
<div class="right">{PANE}</div>"""

SINGLE = f'<style>body{{width:400px;height:640px;background:#fff}}.card{{height:640px;box-shadow:none}}</style>{PANE}'

FILES = [
    ('tasks.json', '.claude/.shizune/ in your project', 'The goal, due date, tasks and time spent. Edit it by hand or ask Claude.'),
    ('projects.json', '~/.claude/.shizune/', 'Every unfinished project, with its progress.'),
    ('config.json', '~/.claude/.shizune/', 'The track, strict and projects switches.'),
]
cards = ''.join(
    f'<div class="card c"><div class="mono b">{n}</div><div class="dim mono where">{w}</div><p>{t}</p></div>'
    for n, w, t in FILES
)
STORAGE = f"""<style>body{{width:1200px;height:630px;padding:70px 80px}}
h2{{font-size:48px;margin:10px 0 40px}}.cols{{display:flex;gap:20px}}.c{{flex:1;padding:22px;font-size:17px}}
.where{{font-size:11.5px;margin:4px 0 12px}}p{{font-size:15px}}
pre{{background:#141413;color:#f0eee6;border-radius:14px;padding:20px 26px;margin-top:28px;font-size:14px;line-height:1.7}}</style>
<div class="dim">Where it lives</div><h2>Your list, in a file you own.</h2><div class="cols">{cards}</div>
<pre class="mono">{{ "goal": "Send the first issue to 50 readers", "due": "23 Dec 2026",
  "tasks": [
    {{ "text": "Draft issue one", "isDone": true }},
    {{ "text": "Set up the signup page" }} ] }}</pre>"""

for name, body, size in [('hero', HERO, '1280,640'), ('pane', SINGLE, '400,640'), ('storage', STORAGE, '1200,630')]:
    page = HERE / f'{name}.html'
    page.write_text(CSS + body)
    subprocess.run(
        ['google-chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
         f'--window-size={size}', f'--screenshot={HERE.parent / (name + ".png")}', page.resolve().as_uri()],
        check=True, capture_output=True,
    )
