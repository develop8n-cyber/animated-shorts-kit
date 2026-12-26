import base64
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = "https://www.sarvam.ai/text-to-speech"
TEXT = """Great Wall के कुछ desert sections के अंदर, सूखी branches की layers छुपी थीं।
Han dynasty के western desert में, builders ने मिट्टी और gravel को दबाकर जमाया।
फिर बीच में reeds और tamarisk की सूखी टहनियाँ बिछाकर, ऊपर से एक और layer दबा दी।
एक worker हँस पड़ा: “झाड़ियाँ? इनसे दीवार मज़बूत होगी?”
शुरुआत में उसका मज़ाक सही लगा — ढीली रेत हवा में उड़ने लगी।
लेकिन builders ने layer by layer, मिट्टी और branches को साथ जमाया।
You see, जैसे roots ज़मीन को पकड़ती हैं, वैसे ये woody bundles packed earth को reinforce करने में मदद करते थे।
यानी desert की इस दीवार का secret उसकी मोटी दीवारों में नहीं… उनके बीच छिपी टहनियों में था।"""

responses = []
requests = []
console_errors = []
page_errors = []
OUT = Path("probe-output")
OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(accept_downloads=True)
    page = context.new_page()
    page.set_viewport_size({"width": 1440, "height": 1100})
    page.set_default_timeout(25000)
    page.on("pageerror", lambda e: page_errors.append(str(e)))
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("request", lambda req: requests.append({
        "url": req.url, "method": req.method, "resource_type": req.resource_type,
        "post_data": (req.post_data or "")[:2000]
    }) if req.resource_type in ("fetch", "xhr") else None)
    def on_response(resp):
        try:
            req = resp.request
            ct = resp.headers.get("content-type", "")
            url = resp.url
            item = {"url": url, "status": resp.status, "content_type": ct,
                    "resource_type": req.resource_type}
            if req.resource_type in ("fetch", "xhr") or "audio" in ct.lower():
                try:
                    body = resp.body()
                    if body and len(body) <= 8_000_000:
                        name = "response-%02d.bin" % len(responses)
                        (OUT / name).write_bytes(body)
                        item["saved_as"] = str(OUT / name)
                        item["bytes"] = len(body)
                        item["body_preview"] = body[:500].decode("utf-8", errors="replace") if ("json" in ct or "text" in ct) else ""
                except Exception as e:
                    item["body_error"] = str(e)
            responses.append(item)
        except Exception as e:
            responses.append({"response_error": str(e)})
    page.on("response", on_response)

    response = page.goto(URL, wait_until="domcontentloaded", timeout=90000)
    page.wait_for_timeout(8000)
    textarea = page.locator("textarea").first
    textarea.fill(TEXT)
    input_value_after_fill = textarea.input_value()
    (OUT / "before-click.png").write_bytes(page.screenshot(full_page=False))

    # Do not click the small voice-sample previews. The large black play button in the text panel generates speech.
    page.wait_for_timeout(750)

    controls = []
    for i, el in enumerate(page.get_by_role("button").all()):
        try:
            if el.is_visible():
                controls.append({
                    "index": i,
                    "text": (el.inner_text() or "").strip()[:100],
                    "aria": el.get_attribute("aria-label"),
                    "title": el.get_attribute("title"),
                    "html": el.evaluate("(e) => e.outerHTML")[:700],
                    "box": el.bounding_box(),
                    "disabled": el.is_disabled(),
                })
        except Exception:
            pass

    # The first unlabeled button is the large black play button beneath the text box (not the small voice demos).
    blank = [el for el in page.get_by_role("button").all() if el.is_visible() and not (el.inner_text() or "").strip()]
    if not blank:
        raise RuntimeError("Could not locate the TTS generate/play control. Visible buttons: " + json.dumps(controls, ensure_ascii=False))
    generate_button = blank[0]
    generate_button_html = generate_button.evaluate("(e) => e.outerHTML")
    generate_button_box = generate_button.bounding_box()
    generate_button.click()
    try:
        page.wait_for_function(
            "() => document.querySelectorAll('audio').length > 0 || document.body.innerText.toLowerCase().includes('error')",
            timeout=60000
        )
    except Exception:
        pass
    page.wait_for_timeout(2500)

    audios = []
    for el in page.locator("audio").all():
        info = el.evaluate("(a) => ({src:a.src,currentSrc:a.currentSrc,duration:a.duration,readyState:a.readyState,controls:a.controls})")
        audios.append(info)
        src = info.get("currentSrc") or info.get("src")
        if src and (src.startswith("blob:") or src.startswith("data:")):
            b64 = el.evaluate("""async (a) => {
              const r = await fetch(a.currentSrc || a.src);
              const b = new Uint8Array(await r.arrayBuffer());
              let s = '';
              const chunk = 0x8000;
              for (let i=0; i<b.length; i+=chunk) s += String.fromCharCode(...b.subarray(i, i+chunk));
              return btoa(s);
            }""")
            raw = base64.b64decode(b64)
            (OUT / "sarvam-playground-audio.bin").write_bytes(raw)
            audios[-1]["saved_as"] = str(OUT / "sarvam-playground-audio.bin")
            audios[-1]["bytes"] = len(raw)

    result = {
        "http_status": response.status if response else None,
        "title": page.title(),
        "text_chars": len(TEXT),
        "textarea_value_after_fill": input_value_after_fill,
        "textarea_value_length": len(input_value_after_fill),
        "visible_buttons": controls,
        "generate_button_html": generate_button_html,
        "generate_button_box": generate_button_box,
        "audio_elements": audios,
        "request_log": requests,
        "captured_responses": responses,
        "page_errors": page_errors,
        "console_errors": console_errors[-30:],
        "body_tail": page.locator("body").inner_text()[-2500:],
    }
    (OUT / "sarvam-generation-result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    page.screenshot(path=str(OUT / "after-click.png"), full_page=False)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    browser.close()
