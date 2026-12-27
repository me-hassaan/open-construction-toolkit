"""Compare overview screenshots to reviewed V6 images. Never refresh in CI."""
import os
from pathlib import Path

from base64 import b64encode
from playwright.sync_api import sync_playwright

ART = Path(os.environ.get("OCP_TEST_ARTIFACTS", "artifacts"))
BASE = Path(__file__).with_name("baselines")
SIZES = {"desktop": (1440, 1000), "tablet": (768, 1024), "mobile": (390, 844)}


def compare(name, page, width):
    page.goto("http://127.0.0.1:8765/")
    page.get_by_role("heading", name="Welcome to Open Construction Pro").wait_for()
    page.evaluate("document.fonts.ready")
    path = ART / f"{name}.png"
    page.screenshot(path=path, full_page=True, animations="disabled")
    # Smooth downsampling tolerates small platform differences in font rendering.
    width_px, height, amber, charcoal, error = page.evaluate("""
        async sources => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d", {willReadFrequently: true});
            async function load(data) {
                const img = new Image();
                img.src = "data:image/png;base64," + data;
                await img.decode();
                return img;
            }
            const actual = await load(sources[0]), base = await load(sources[1]);
            canvas.width = actual.width;
            canvas.height = actual.height;
            ctx.drawImage(actual, 0, 0);
            const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            let amber = 0, charcoal = 0;
            for (let i = 0; i < pixels.length; i += 4) {
                const rgb = pixels[i]*65536 + pixels[i+1]*256 + pixels[i+2];
                if (rgb === 0xffac37) amber++;
                if (rgb === 0x111214) charcoal++;
            }
            canvas.width = canvas.height = 96;
            ctx.imageSmoothingQuality = "high";
            function sample(img) {
                ctx.drawImage(img, 0, 0, 96, 96);
                return ctx.getImageData(0, 0, 96, 96).data;
            }
            const a = sample(actual), b = sample(base);
            const sums = [0, 0, 0, 0];
            for (let i = 0; i < a.length; ++i) sums[i%4] += Math.abs(a[i]-b[i]);
            return [actual.width, actual.height, amber, charcoal, Math.max(...sums)/96**2];
        }
    """, [b64encode(p.read_bytes()).decode() for p in (path, BASE / path.name)])
    print(f"{name}: {width_px}x{height}, max channel mean absolute error {error:.2f}/255")
    assert width_px == width, f"{name}: horizontal overflow"
    assert page.locator("#menu").is_visible() == (name == "mobile")
    assert amber > 2000, f"{name}: missing amber accent"
    assert charcoal > width * height * 0.04, f"{name}: missing charcoal background"
    assert error < 6, f"{name}: inspect {path} before accepting any changes"


if __name__ == "__main__":
    ART.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(env={
            **os.environ, "FONTCONFIG_FILE": str(BASE.parent / "fonts.conf")
        })
        for device, (w, h) in SIZES.items():
            page = browser.new_page(viewport={"width": w, "height": h})
            compare(device, page, w)
            page.close()
        browser.close()
