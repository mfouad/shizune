"""Draws the Product Hunt gallery and logo from images/. Needs Chrome."""
import pathlib
import subprocess

HERE = pathlib.Path(__file__).parent.resolve()
IMG = HERE.parent / 'images'

CSS = """<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1270px;height:760px;overflow:hidden;background:#FAF9F5;color:#141413;font-family:Inter,"Noto Sans",system-ui,sans-serif;text-align:center}
h1{font-family:"Source Serif 4","Noto Serif",Georgia,serif;font-weight:400;font-size:46px;padding:30px 0 4px}
p{font-size:19px;color:#6b6a65;margin-bottom:14px}</style>"""


def slide(title, sub, image, style):
    return f'{CSS}<h1>{title}</h1><p>{sub}</p><img src="{(IMG / image).as_uri()}" style="{style}">'


PAGES = {
    # name: (html, width, height)
    'gallery/1-hero': (f'{CSS}<img src="{(IMG / "hero.png").as_uri()}" style="width:1270px;margin-top:62px">', 1270, 760),
    'gallery/2-rules': (slide('It asks before you start something new',
                              'Switch on <b>strict</b>: what does done look like, what is the outcome, by when?',
                              'screenshot-desktop.png', 'width:1050px'), 1270, 760),
    'gallery/3-todo': (f'{CSS}<img src="{(IMG / "todo-in-chat.png").as_uri()}" style="width:1270px;max-height:760px;object-fit:contain;height:760px">', 1270, 760),
    'gallery/4-terminal': (slide('In your terminal too',
                                 'Goal, due date, tasks and time beside the chat.',
                                 'screenshot-terminal.png', 'width:1050px'), 1270, 760),
    'gallery/logo-240': ('<!doctype html><body style="margin:0"><img style="display:block;width:240px;height:240px" '
                 f'src="{(HERE.parent / "assets/shizune-logo.svg").as_uri()}">', 240, 240),
}

for name, (html, width, height) in PAGES.items():
    page = HERE / 'page.html'
    page.write_text(html)
    # Headless Chrome enforces a minimum window width, so small sizes are cropped after.
    out = HERE / f'{name}.png'
    subprocess.run(
        ['google-chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000',
         f'--window-size={max(width, 600)},{max(height, 600)}', f'--screenshot={out}', page.as_uri()],
        check=True, capture_output=True,
    )
    if width < 600:
        from PIL import Image
        Image.open(out).crop((0, 0, width, height)).save(out)
    page.unlink()
