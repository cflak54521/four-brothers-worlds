# © 2026 Isaac Flake. All Rights Reserved.
# runs the game in Safari's engine (WebKitGTK), in real time: xvfb-run python3.12 wk.py ROOT script.js [seconds]
# script.js is the body of an async function; what it returns is printed. It gets sleep(ms), click(text), log(...).
import sys, threading, http.server, functools, json, gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import Gtk, WebKit2, GLib
root, script, secs = sys.argv[1], open(sys.argv[2]).read(), int(sys.argv[3]) if len(sys.argv) > 3 else 200
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
import os
m = WebKit2.UserContentManager(); PRE = os.environ.get('PRE')
if PRE: m.add_script(WebKit2.UserScript.new(open(PRE).read(), WebKit2.UserContentInjectedFrames.ALL_FRAMES, WebKit2.UserScriptInjectionTime.START, None, None))
if True: m.register_script_message_handler('out')
def out(_, r):
    s = r.get_js_value().to_string(); print(s[4:] if s.startswith('END ') else s, flush=True)
    if s.startswith('END '): Gtk.main_quit()
m.connect('script-message-received::out', out)
v = WebKit2.WebView.new_with_user_content_manager(m); st = v.get_settings(); st.set_enable_write_console_messages_to_stdout(False)
w = Gtk.Window(); w.set_default_size(1440, 900); w.add(v); w.show_all(); done = []
JS = "(async () => { const out = (s) => window.webkit.messageHandlers.out.postMessage(String(s)), log = (...a) => out(a.join(' ')), sleep = (t) => new Promise((k) => setTimeout(k, t)), click = async (t) => { const b = [...document.querySelectorAll('button')].find((q) => q.offsetParent && q.textContent.trim().startsWith(t)); if (b) b.click(); await sleep(1200); return !!b; }; window.addEventListener('error', (e) => log('ERR', e.message, e.filename, e.lineno)); try { out('END ' + await (async () => {" + script + "\n})()); } catch (e) { out('END failed: ' + e + ' ' + (e.stack || '').slice(0, 400)); } })()"
def ev(_, e):
    if e == WebKit2.LoadEvent.FINISHED and not done: done.append(1); v.evaluate_javascript(JS, -1, None, None, None, None, None)
v.connect('load-changed', ev); v.load_uri('http://127.0.0.1:%d/four-brothers-world-v4/index.html' % srv.server_port)
GLib.timeout_add_seconds(secs, lambda: (print('time is up'), Gtk.main_quit())); Gtk.main()
