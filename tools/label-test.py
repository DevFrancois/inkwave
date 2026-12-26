# Put a big label on a test page so a photo of the tablet says which test it was. Usage: label-test.py index.html "label"
import sys
p, label = sys.argv[1], sys.argv[2]
s = open(p, encoding='utf-8').read()
snip = ('<div id="wr-test-label" style="position:fixed;left:0;right:0;top:0;z-index:99999;pointer-events:none;'
        'background:#ffd400;color:#111;font:800 20px/1.25 system-ui,sans-serif;text-align:center;padding:8px 10px">'
        + label.replace('<', '') + '<span id="wr-test-q"></span></div>'
        '<script>if(/[?&]no3d/.test(location.search))document.getElementById("wr-test-q").textContent=" · PRUEBA 4: sin 3D en los menús";</script>')
s = s.replace('<body>', '<body>' + snip, 1) if '<body>' in s else s.replace('</body>', snip + '</body>', 1)
open(p, 'w', encoding='utf-8').write(s)
