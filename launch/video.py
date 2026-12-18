"""Draws the 16:9 hero scenes for the video: hero-video (desk theme) and hero-video-plain.
Needs Chrome and PIL."""
import pathlib
import subprocess

from PIL import Image

HERE = pathlib.Path(__file__).parent.resolve()
ROOT = HERE.parent
# Reuse the pane markup from the marketing images without redrawing them.
source = (ROOT / 'images/mockups/marketing.py').read_text().split('for name, body, size in')[0]
scope = {'__file__': str(ROOT / 'images/mockups/marketing.py')}
exec(compile(source, 'marketing.py', 'exec'), scope)
CSS, PANE = scope['CSS'], scope['PANE']
LOGO = (ROOT / 'assets/shizune-logo.svg').as_uri()

LEFT = f'<div class="brand"><img src="{LOGO}" width="150"><span>Shizune</span></div><h1>Finish what<br>you started.</h1>'
BASE = """<style>body{width:1920px;height:1080px;position:relative}
.stage{position:relative;z-index:2;display:flex;align-items:center;padding:0 110px;gap:70px}
.left{flex:1}h1{font-size:172px;line-height:1.04;margin-top:44px;white-space:nowrap}
.brand{display:flex;align-items:center;gap:36px;font-size:84px;font-weight:700;letter-spacing:-.01em}
.right{width:620px;flex:none}.right .card{zoom:1.6}</style>"""

PLAIN = f'{CSS}{BASE}<div class="stage" style="height:1080px"><div class="left">{LEFT}</div><div class="right">{PANE}</div></div>'

# Palette sampled from assets/work.gif: sky, plum outlines, terracotta desk, amber plate, cream paper.
SKY, PLUM, DESK, DARK, AMBER, CREAM, TAN = '#b9f0f5', '#382e40', '#b86956', '#68474c', '#f0b662', '#f1ecdf', '#c4b596'


def stack(left, height):
    sheets = ''.join(
        f'<i style="bottom:{i * 20}px;left:{(i % 3) * 5 - 5}px"></i>' for i in range(height // 20)
    )
    return f'<div class="stack" style="left:{left}px;height:{height}px">{sheets}</div>'


THEMED = f"""{CSS}{BASE}<style>
body{{background:linear-gradient(#8fdde9,{SKY} 55%,#e3f8f9)}}
h1,.brand{{color:{PLUM}}}.brand{{text-shadow:4px 4px 0 {CREAM}}}h1{{text-shadow:7px 7px 0 {CREAM}}}
.cloud{{position:absolute;background:#fff;border-radius:999px;opacity:.85;z-index:0}}
.ground{{position:absolute;left:0;right:0;top:700px;height:180px;background:linear-gradient({TAN},#d8cbad);z-index:0}}
.desk{{position:absolute;left:0;right:0;bottom:0;height:240px;background:linear-gradient(90deg,{DESK},#c9765f 50%,{DESK});border-top:26px solid {DARK};z-index:1;box-shadow:inset 0 -24px 0 #00000014}}
.plate{{position:absolute;left:110px;top:40px;background:{AMBER};border:6px solid {DARK};border-radius:12px;padding:16px 40px;font-size:56px;font-weight:800;letter-spacing:.04em;color:{PLUM}}}
.stack{{position:absolute;bottom:240px;width:110px;z-index:1}}
.stack i{{position:absolute;width:100px;height:22px;background:{CREAM};border:3px solid {PLUM};border-radius:3px}}
.right .card{{border:5px solid {PLUM};border-radius:20px;box-shadow:8px 8px 0 {DARK}}}</style>
<div class="cloud" style="left:620px;top:60px;width:380px;height:90px"></div>
<div class="cloud" style="left:1010px;top:250px;width:150px;height:46px"></div>
<div class="ground"></div>
<div class="stage" style="height:900px"><div class="left">{LEFT}</div><div class="right">{PANE}</div></div>
{stack(1060, 100)}{stack(1830, 80)}
<div class="desk"><div class="plate">FINISH ONE FIRST</div></div>"""

for name, html in {'hero-video': THEMED, 'hero-video-plain': PLAIN}.items():
    page = HERE / 'page.html'
    page.write_text(html)
    big = HERE / f'gallery/{name}-4k.png'
    subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    '--window-size=1920,1080', f'--screenshot={big}', page.as_uri()], check=True, capture_output=True)
    page.unlink()
    Image.open(big).resize((1920, 1080), Image.LANCZOS).save(HERE / f'gallery/{name}.png')
