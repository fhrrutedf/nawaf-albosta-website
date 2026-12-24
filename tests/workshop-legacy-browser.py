#!/usr/bin/env python3
"""Playwright + Chromium, local HTTP; no phone/analytics/production calls."""
from pathlib import Path
import http.server, json, os, re, threading
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get("WORKSHOP_BROWSER_ARTIFACTS", str(ROOT / "evidence")))
OUT.mkdir(exist_ok=True, parents=True)
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def log_message(self, fmt, *values):
        pass
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
prefix = f"http://127.0.0.1:{server.server_port}"
cases = {
    "contact": ({"#cName":"شخص اختبار","#cPhone":"0991234567","#cNotes":"نص اختبار غير حقيقي"}, {}, "#cBtn", "#cStatus"),
    "work-with-me": ({"#pOrg":"مؤسسة اختبار","#pPhone":"0991234567","#pNotes":"نص اختبار غير حقيقي"}, {"#pService":"أتمتة"}, "#pBtn", "#pStatus"),
    "programs": ({"#wOrg":"مؤسسة اختبار","#wPhone":"0991234567","#wTeachers":"10"}, {}, "#wBtn", "#wStatus"),
    "index": ({"#hbName":"شخص اختبار","#hbOrg":"مؤسسة اختبار","#hbPhone":"0991234567", "#hbTeam":"1-10"}, {}, "#hbBtn", "#hbErr"),
}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/tmp/chromium"), args=["--no-sandbox","--disable-dev-shm-usage"])
    for route_name,(texts,choose,btn,err) in cases.items():
        page=browser.new_page(viewport={"width":390,"height":844})
        seen=[]
        def intercept(r):
            address=r.request.url
            if address==prefix+"/api/workshop-request":
                seen.append((r.request.headers.get("idempotency-key"), r.request.post_data_json))
                if len(seen)==1:
                    return r.fulfill(status=503, json={"ok":False,"error":"تعذّر تأكيد حفظ الطلب"})
                return r.fulfill(status=200, json={"ok":True,"request_id":"999","notification":{"status":"ok"}})
            if not address.startswith(prefix + "/"): return r.abort()
            return r.continue_()
        page.route("**/*",intercept)
        page.goto(prefix+"/"+route_name+".html", wait_until="domcontentloaded")
        def fill():
            for node,value in texts.items(): page.fill(node,value)
            for node,value in choose.items(): page.select_option(node, value=value)
            if route_name == "contact": page.check("#cConsent")
        fill()
        page.locator(btn).click()
        page.wait_for_function("(id)=>document.querySelector(id)?.textContent.includes('تعذّر تأكيد حفظ الطلب')", arg=err)
        assert all(page.input_value(n)==v for n,v in texts.items()), route_name
        if route_name=="contact":
            page.locator("#contactForm").screenshot(path=OUT/"workshop-legacy-contact-recoverable.png")
        page.reload(wait_until="domcontentloaded")
        fill()
        page.locator(btn).click()
        page.wait_for_function("(args)=>args[1]?getComputedStyle(document.querySelector('#hbDone')).display !== 'none':document.querySelector(args[0])?.textContent.includes('تم استلام')",arg=[err,route_name=="index"])
        assert len(seen)==2 and seen[0]==seen[1], route_name
        assert re.fullmatch(r"[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}",seen[0][0]), route_name
        assert seen[0][1].get("website")=="", route_name
        if route_name != "index":
            fill()
            page.locator(btn).click()
            page.wait_for_timeout(120)
            assert len(seen)==3 and seen[2][0]!=seen[0][0],route_name
        print(f"PASS /{route_name}.html: retained fields, recreated identical key after reload, accepted explicit storage receipt")
        page.close()
    page=browser.new_page(viewport={"width":1000,"height":920})
    fake_workshops=[
        {"id":901,"organization_name":"شركة اختبار وهمية","contact_name":"جهة اختبار","email":"example@example.test","service_type":"جلسة استشارية مجانية للشركات","subject":"","notes":"طلب تحديد فرصة للأتمتة","status":"new","created_at":"2026-12-10T12:00:00Z"},
        {"id":902,"organization_name":"معهد اختبار وهمي","contact_name":"موظف اختبار","service_type":"الذكاء الاصطناعي للمعلمين","batch_type":"دفعة خارجية","subject":"","phone":"0900000000","status":"contacted","created_at":"2026-12-10T12:01:00Z"}
    ]
    def crm_intercept(r):
        address=r.request.url
        if address==prefix+"/api/admin-data":
            return r.fulfill(json={"ok":True,"leads":[],"orders":[],"events":[],"workshops":fake_workshops})
        if not address.startswith(prefix + "/"): return r.abort()
        return r.continue_()
    page.route("**/*",crm_intercept)
    page.goto(prefix+"/lib/admin-dashboard.html",wait_until="domcontentloaded")
    page.locator("#loadCrmBtn").click()
    cards=page.locator("#crmWorkshops .content-item")
    cards.nth(1).wait_for()
    assert "جلسة استشارية مجانية للشركات" in cards.nth(0).inner_text()
    assert "جهة اختبار" in cards.nth(0).inner_text()
    assert "example@example.test" in cards.nth(0).inner_text()
    assert "طلب تحديد فرصة للأتمتة" in cards.nth(0).inner_text()
    assert "الاستلام:" in cards.nth(0).inner_text()
    assert "دفعة خارجية" in cards.nth(1).inner_text()
    assert cards.nth(1).locator("select").input_value()=="contacted"
    page.locator("#crmWorkshops").screenshot(path=OUT/"workshop-crm-fixture.png")
    print("PASS admin isolated rendering: consultation classification, institute cohort, contact details, need, date, and status")
    browser.close()
server.shutdown()
