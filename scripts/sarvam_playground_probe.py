import json
from playwright.sync_api import sync_playwright

URL = "https://www.sarvam.ai/text-to-speech"
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 1000})
    page.set_default_timeout(20000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    response = page.goto(URL, wait_until="domcontentloaded", timeout=90000)
    page.wait_for_timeout(12000)
    result = {
        "status": response.status if response else None,
        "title": page.title(),
        "url": page.url,
        "body": page.locator("body").inner_text()[:8000],
        "textareas": [],
        "inputs": [],
        "buttons": [],
        "selects": [],
        "page_errors": errors,
    }
    for el in page.locator("textarea").all():
        result["textareas"].append({
            "placeholder": el.get_attribute("placeholder"),
            "aria_label": el.get_attribute("aria-label"),
            "name": el.get_attribute("name"),
            "id": el.get_attribute("id"),
            "visible": el.is_visible(),
        })
    for el in page.locator("input").all():
        result["inputs"].append({
            "placeholder": el.get_attribute("placeholder"),
            "aria_label": el.get_attribute("aria-label"),
            "type": el.get_attribute("type"),
            "value": el.input_value(),
            "visible": el.is_visible(),
        })
    for el in page.get_by_role("button").all():
        try:
            if el.is_visible():
                result["buttons"].append({
                    "text": (el.inner_text() or "").strip()[:100],
                    "aria_label": el.get_attribute("aria-label"),
                    "disabled": el.is_disabled(),
                })
        except Exception:
            pass
    for el in page.locator("select").all():
        result["selects"].append({
            "name": el.get_attribute("name"),
            "value": el.input_value(),
            "options": el.locator("option").all_text_contents(),
        })
    with open("sarvam-probe.json", "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    page.screenshot(path="sarvam-probe.png", full_page=True)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    browser.close()
