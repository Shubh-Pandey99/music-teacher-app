// Only handle page navigation. Never cache records or replay writes.
self.addEventListener("fetch", event => {
    if (event.request.mode !== "navigate" || event.request.method !== "GET") return
    event.respondWith(fetch(event.request).catch(() => new Response(
        `<!doctype html>
        <html lang="en"><head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>TeacherPro offline</title>
        <style>
            :root { color-scheme: light dark; font: 1rem/1.6 system-ui, sans-serif }
            main { max-width: 30rem; margin: 12vh auto; padding: 1.5rem }
            h1 { font-size: 1.5rem }
            a { display: inline-block; padding: .7rem 1rem; border: 1px solid; border-radius: .75rem; color: inherit }
        </style></head>
        <body><main>
        <h1>TeacherPro is offline</h1>
        <p>Reconnect to open this page. If you saved a group roll on this device, open Attendance and select Sync when you’re back online.</p>
        <a href="">Retry this page</a>
        </main></body></html>`,
        { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
    )))
})
