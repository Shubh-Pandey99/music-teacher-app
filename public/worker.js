// Never store authenticated pages, assets containing account data, or API responses.
self.addEventListener("fetch", event => {
    if (event.request.mode !== "navigate" || event.request.method !== "GET") return
    event.respondWith(fetch(event.request).catch(() => new Response(
        "<!doctype html><meta name=viewport content='width=device-width, initial-scale=1'><title>TeacherPro offline</title><h1>TeacherPro is offline</h1><p>Reconnect to open a new page. Pending group rolls remain on this device until you sync or discard them.</p><a href='/attendance'>Retry attendance</a>",
        { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
    )))
})
