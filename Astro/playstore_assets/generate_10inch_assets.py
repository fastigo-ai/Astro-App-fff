import base64
import os
import subprocess

def get_base64(path):
    with open(path, 'rb') as f:
        return 'data:image/jpeg;base64,' + base64.b64encode(f.read()).decode('utf-8')

slides = [
    {
        "id": "1_vedic_garbh_sanskar",
        "tag": "✨ SACRED VEDIC MOTHERHOOD",
        "title": "Vedic Garbh Sanskar",
        "subtitle": "Nurturing divine health, positivity & intelligence in the womb",
        "bg": "linear-gradient(175deg, #FFF1F2 0%, #FFF7ED 40%, #FEF3C7 100%)",
        "tag_bg": "rgba(234, 88, 12, 0.12)",
        "tag_color": "#C2410C",
        "tag_border": "#FDBA74",
        "img_path": "Astro/playstore_assets/phone_screenshots/screenshot_1_home_dashboard.jpg",
        "badges": ["🕉️ Vedic Shlokas & Mantras", "🧘 Guided Trimester Meditation", "🌿 Ayurvedic Nutrition"]
    },
    {
        "id": "2_learning_space",
        "tag": "🌸 DAILY TRANQUILITY & ROUTINES",
        "title": "Today's Sacred Routine",
        "subtitle": "Morning Yognidra, Brainopedia Music Therapy & Garbh Samvaad",
        "bg": "linear-gradient(175deg, #FAF5FF 0%, #F5F3FF 40%, #EFF6FF 100%)",
        "tag_bg": "rgba(124, 58, 237, 0.12)",
        "tag_color": "#6D28D9",
        "tag_border": "#DDD6FE",
        "img_path": "Astro/playstore_assets/phone_screenshots/screenshot_2_learning_space.jpg",
        "badges": ["🎧 432Hz Brain Stimulation", "💬 Heart-to-Heart Bonding", "✨ Habit Tracking"]
    },
    {
        "id": "3_fertility_tracker",
        "tag": "🌺 FERTILITY & CONCEPTION",
        "title": "Vedic Fertility Tracker",
        "subtitle": "28-day cycle wheel, auspicious Muhurats & Beej Shuddhi guidance",
        "bg": "linear-gradient(175deg, #FFFBEB 0%, #FEF3C7 40%, #FFF7ED 100%)",
        "tag_bg": "rgba(217, 119, 6, 0.12)",
        "tag_color": "#B45309",
        "tag_border": "#FDE68A",
        "img_path": "Astro/playstore_assets/phone_screenshots/screenshot_3_fertility_tracker.jpg",
        "badges": ["🎯 Peak Conception Window", "⭐ Vedic Muhurat Timings", "🥑 Beej Shuddhi Diet"]
    },
    {
        "id": "4_daily_sanskar_routine",
        "tag": "❤️ COMPREHENSIVE MATERNAL CARE",
        "title": "Holistic Development",
        "subtitle": "Fetal vitality tracking, expert coach classes & doctor guidance",
        "bg": "linear-gradient(175deg, #F0FDF4 0%, #ECFDF5 40%, #F5F3FF 100%)",
        "tag_bg": "rgba(16, 185, 129, 0.12)",
        "tag_color": "#047857",
        "tag_border": "#A7F3D0",
        "img_path": "Astro/playstore_assets/phone_screenshots/screenshot_5_routine_details.jpg",
        "badges": ["👣 Kick & Vitality Counter", "👩‍⚕️ Doctor Verified Routines", "📚 Complete 9-Month Guide"]
    }
]

def render_10inch_html(slide, width=1600, height=2560):
    img_b64 = get_base64(slide["img_path"])
    badges_html = "".join([f'<span class="badge">{b}</span>' for b in slide["badges"]])
    
    phone_w = 960
    phone_h = 2016
    
    return f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * {{ margin: 0; padding: 0; box-sizing: border-box; }}
  body {{
    width: {width}px;
    height: {height}px;
    overflow: hidden;
    background: {slide["bg"]};
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    padding-top: 100px;
  }}
  .tag {{
    display: inline-flex;
    align-items: center;
    padding: 16px 36px;
    background: {slide["tag_bg"]};
    border: 2px solid {slide["tag_border"]};
    border-radius: 999px;
    color: {slide["tag_color"]};
    font-size: 30px;
    font-weight: 700;
    letter-spacing: 2px;
    margin-bottom: 28px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.04);
  }}
  .title {{
    font-size: 86px;
    font-weight: 800;
    color: #0F172A;
    text-align: center;
    line-height: 1.15;
    letter-spacing: -1.5px;
    margin-bottom: 20px;
    padding: 0 60px;
  }}
  .subtitle {{
    font-size: 38px;
    font-weight: 500;
    color: #475569;
    text-align: center;
    line-height: 1.4;
    max-width: 85%;
    margin-bottom: 48px;
  }}
  .badges-container {{
    display: flex;
    gap: 20px;
    margin-bottom: 56px;
    flex-wrap: wrap;
    justify-content: center;
    padding: 0 40px;
  }}
  .badge {{
    padding: 14px 30px;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    border: 1.5px solid rgba(0, 0, 0, 0.08);
    border-radius: 28px;
    font-size: 26px;
    font-weight: 600;
    color: #1E293B;
    box-shadow: 0 4px 12px rgba(0,0,0,0.04);
  }}
  .mockup-wrapper {{
    position: relative;
    width: {phone_w}px;
    height: {phone_h}px;
    background: #0F172A;
    border-radius: 68px;
    padding: 18px;
    box-shadow:
      0 40px 80px -20px rgba(15, 23, 42, 0.38),
      0 0 0 2px rgba(255, 255, 255, 0.12) inset,
      0 0 0 5px #334155;
  }}
  .notch {{
    position: absolute;
    top: 28px;
    left: 50%;
    transform: translateX(-50%);
    width: 140px;
    height: 30px;
    background: #000;
    border-radius: 24px;
    z-index: 10;
  }}
  .screen {{
    width: 100%;
    height: 100%;
    border-radius: 52px;
    object-fit: cover;
    object-position: top;
    display: block;
  }}
</style>
</head>
<body>
  <div class="tag">{slide["tag"]}</div>
  <div class="title">{slide["title"]}</div>
  <div class="subtitle">{slide["subtitle"]}</div>
  <div class="badges-container">{badges_html}</div>
  <div class="mockup-wrapper">
    <div class="notch"></div>
    <img class="screen" src="{img_b64}" />
  </div>
</body>
</html>
"""

chrome_bin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

os.makedirs("Astro/playstore_assets/tablet_10inch", exist_ok=True)

print("Rendering 10-inch tablet assets (1600x2560)...")
for idx, slide in enumerate(slides, 1):
    html_content = render_10inch_html(slide, 1600, 2560)
    html_path = f"/tmp/tablet_10inch_slide_{idx}.html"
    with open(html_path, "w") as f:
        f.write(html_content)
    
    out_png = f"Astro/playstore_assets/tablet_10inch/tablet_10inch_{idx}_{slide['id']}.png"
    out_jpg = f"Astro/playstore_assets/tablet_10inch/tablet_10inch_{idx}_{slide['id']}.jpg"
    
    cmd = [
        chrome_bin,
        "--headless",
        "--hide-scrollbars",
        "--screenshot=" + out_png,
        f"--window-size=1600,2560",
        "file://" + html_path
    ]
    subprocess.run(cmd, check=True)
    
    # Convert to pure 24-bit JPEG with no alpha for Play Store
    subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "95", out_png, "--out", out_jpg], check=True)
    print(f"Created 10-inch tablet asset: {out_jpg}")

print("All 10-inch tablet graphics generated successfully!")
