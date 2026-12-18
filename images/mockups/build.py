"""Writes the two README mockups. They are drawings of the UI, not captures."""
import pathlib

HERE = pathlib.Path(__file__).parent

BASE = """<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:700px;overflow:hidden;font:14px/1.55 system-ui,sans-serif;background:#FAF9F5;color:#141413;padding:28px}
.win{height:644px;border-radius:12px;overflow:hidden;box-shadow:0 12px 32px #14141333;display:flex;flex-direction:column}
.bar{display:flex;align-items:center;gap:8px;padding:10px 14px;font-size:13px}
.bar i{width:12px;height:12px;border-radius:50%%;background:#D97757}.bar i+i{background:#e3b341}.bar i+i+i{background:#7fae6b}
.bar b{font-weight:500;margin-left:10px}
.cols{flex:1;display:flex;min-height:0}
.row{display:flex;justify-content:space-between;gap:12px}
.dim{opacity:.6}.clay{color:#D97757}.b{font-weight:700}
.task{margin-top:10px}.task .dim{padding-left:22px;font-size:.92em}
%s</style>%s"""

def pane(rule):
    task = lambda t: f'<div class="task">○ {t}<div class="dim">▶ Session &nbsp; 🗑 Delete</div></div>'
    return f"""
<div class="row" style="margin-bottom:8px"><span>📋 track: on &nbsp; 📏 strict: on &nbsp; 📂 projects: on</span><span>🔄</span></div>
<div class="b">📌 This project: launch-newsletter</div>
<div>🎯 Send the first issue to 50 readers</div>
<div>📊 ▰▰▰▱▱▱ &nbsp;2/4 done</div>
<div class="dim">⏱ 1h 35m spent &nbsp; 📅 due in 5 days (23 Dec)</div>
<div>👉 Next: Set up the signup page</div>
{rule}
<div class="input">Add a task, or type todo: … in the chat</div>
<div class="row"><span><span class="b">📝 Open</span> <span class="dim">2</span> &nbsp; <span class="dim">✅ Done 2</span></span></div>
{task('Set up the signup page')}{task('Send to the first 50 readers')}
<div class="b" style="margin-top:16px">📂 Other projects to finish</div>
<div>portfolio-site · ✅ 1/3</div><div class="dim">🎯 Put the portfolio online · 📅 in 13 days (31 Dec) · ⏱ 3h 10m</div>
<div>invoice-tool · ✅ 1/3</div><div class="dim">🎯 Send one real invoice with it · 📅 in 28 days (15 Jan) · ⏱ 40m</div>"""

terminal = BASE % ("""
.win{background:#1c1b19;color:#e8e6df;font:13.5px/1.55 "DejaVu Sans Mono",monospace}
.bar{background:#2b2a27}
.chat{flex:1;padding:18px;display:flex;flex-direction:column;gap:14px}
.side{width:540px;border-left:1px solid #4a4843;padding:14px 18px;font-size:12.5px}
.box{border:1px solid #6b6860;border-radius:8px;padding:8px 12px}
.input{border:1px solid #6b6860;border-radius:4px;padding:2px 8px;margin:4px 0 8px;opacity:.6}
hr{border:0;border-top:1px solid #4a4843;margin:8px 0}
""", f"""<div class="win"><div class="bar"><i></i><i></i><i></i><b>claude — ~/launch-newsletter</b></div>
<div class="cols"><div class="chat">
<div class="box"><span class="clay b">✻ Claude Code</span><div class="dim">~/launch-newsletter</div></div>
<div>&gt; add a referral program to the newsletter</div>
<div><span class="clay">●</span> Before I add it, three questions:<br><br>
1. What does done look like?<br>2. What is the intended outcome?<br>3. By when?<br><br>
The signup page is still open and the first issue is due Wed 23 Dec. Shall we finish that first?</div>
<div>&gt; todo: referral program after issue one</div>
<div class="dim">⎿ Added "referral program after issue one" to your idea board.</div>
<div style="margin-top:auto"><div class="box">&gt; todo: next big idea▌</div></div>
</div><div class="side">{pane('<hr>')}</div></div></div>""")

desktop = BASE % ("""
.win{background:#fff;border:1px solid #e4e1d8}
.bar{background:#F0EEE6;border-bottom:1px solid #e4e1d8}
.nav{width:210px;background:#F5F4EE;border-right:1px solid #e4e1d8;padding:14px}
.nav div{padding:6px 10px;border-radius:8px}.nav .on{background:#e8e5da}
.chat{flex:1;padding:22px 24px;display:flex;flex-direction:column;gap:16px}
.me{align-self:flex-end;background:#F0EEE6;border-radius:14px;padding:9px 14px;max-width:85%}
.cursor{display:inline-block;width:1.5px;height:1.1em;margin-left:1px;vertical-align:text-bottom;background:#141413}
.compose{margin-top:auto;border:1px solid #d9d5c9;border-radius:14px;padding:14px 16px}
.side{width:440px;border-left:1px solid #e4e1d8;padding:14px 18px;font-size:13px}
.input{border:1px solid #d9d5c9;border-radius:8px;padding:5px 10px;margin:4px 0 10px;opacity:.6}
hr{border:0;border-top:1px solid #e4e1d8;margin:10px 0}
""", f"""<div class="win"><div class="bar"><i></i><i></i><i></i><b>Claude · Code</b></div>
<div class="cols"><div class="nav"><div class="b">＋ New session</div><div class="on">launch-newsletter</div><div class="dim">portfolio-site</div><div class="dim">invoice-tool</div></div>
<div class="chat">
<div class="me">add a referral program to the newsletter</div>
<div>Before I add it, three questions:<br><br>1. What does done look like?<br>2. What is the intended outcome?<br>3. By when?<br><br>The signup page is still open and the first issue is due Wed 23 Dec. Shall we finish that first?</div>
<div class="me">Yes, the signup page first.</div>
<div>Good. It is the next task in the pane. 👉</div>
<div class="compose">todo: next big idea<span class="cursor"></span></div>
</div><div class="side"><div class="b" style="margin-bottom:8px">Shizune</div>{pane('<hr>')}</div></div></div>""")

(HERE / 'terminal.html').write_text(terminal)
(HERE / 'desktop.html').write_text(desktop)
