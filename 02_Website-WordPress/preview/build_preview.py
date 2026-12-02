import re, base64, urllib.request, html
BASE='http://localhost:8080'
TH='/tmp/wptest/wp/wp-content/themes/ags-theme/'
pages=['home','services','request','track','my-account','my-requests','join','partner','how-it-works','about','contact','privacy','terms','refund','disclaimer','copyright','cookies','partner-terms','grievance']
def get(p): return urllib.request.urlopen(BASE+('/' if p=='home' else f'/{p}/')).read().decode()
css=open(TH+'style.css').read()
css=re.sub(r'url\((fonts/[^)]+)\)', lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open(TH+m.group(1),'rb').read()).decode()+')', css)
core=open('/tmp/wptest/wp/wp-content/plugins/ags-core/assets/ags.css').read()
js=open(TH+'assets/board.js').read()
first=get('home')
header=re.search(r'<header class="site-header">.*?</header>',first,re.S).group(0)
footer=re.search(r'<footer class="ags-footer".*?</footer>',first,re.S).group(0)
wa=re.search(r'<a class="ags-wa".*?</a>',first,re.S).group(0)
secs=[]
for p in pages:
    h=get(p)
    main=re.search(r'<main class="site-main">(.*?)</main>',h,re.S).group(1)
    cls='ags-home' if p=='home' else ''
    secs.append(f'<section class="ags-page {cls}" id="page-{p}" data-page="{p}">{main}</section>')
body=header+'<div class="site grid-container"><div class="site-content"><div class="content-area"><main class="site-main">'+''.join(secs)+'</main></div></div></div>'+footer+wa
def relink(m):
    url=m.group(1); path=url.replace(BASE,'').split('?')[0].strip('/')
    if url.startswith(BASE) or url.startswith('/'):
        if path=='' : path='home'
        if path in pages: return f'href="#{path}"'
        return 'href="#home"'
    return m.group(0)
body=re.sub(r'href="((?:'+re.escape(BASE)+r')?/[^"]*)"',relink,body)
body=body.replace('href="'+BASE+'"','href="#home"')
body=re.sub(r'<script.*?</script>','',body,flags=re.S)
extra='''
.site-header .inside-header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;max-width:1180px;margin:0 auto}
.main-navigation ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:2px}
.main-navigation .main-nav ul li a{display:block;line-height:44px;text-decoration:none;border-radius:8px}
.site.grid-container{max-width:1180px;margin:0 auto;padding:24px 20px}
.ags-page{display:none}.ags-page.on{display:block}
.ags-page:not(.ags-home) .inside-article{background:#fff;border-radius:16px;padding:clamp(20px,4vw,40px);box-shadow:var(--ags-shadow)}
.entry-header h1{margin-top:0}
#page-home .entry-header{display:none}
body.home-on .site.grid-container{max-width:none;padding:0}
.ags-preview-bar{background:#FEF4E6;color:#5B3A0A;font-size:13px;text-align:center;padding:6px 10px;border-bottom:1px solid #FED7AA}
.ags-preview-note{background:#EAF1FE;color:#1D4ED8;border-radius:10px;padding:10px 14px;margin-top:10px;font-weight:600}
@media(max-width:820px){.main-navigation ul{width:100%;overflow-x:auto;flex-wrap:nowrap}}
'''
router='''
(function(){
 function show(){var id=(location.hash||'#home').slice(1);var el=document.getElementById('page-'+id)||document.getElementById('page-home');
  document.querySelectorAll('.ags-page').forEach(function(s){s.classList.toggle('on',s===el)});
  document.body.classList.toggle('home-on',el.id==='page-home');
  document.querySelectorAll('.main-navigation a').forEach(function(a){a.parentNode.classList.toggle('current-menu-item',a.getAttribute('href')==='#'+el.dataset.page)});
  document.title=(el.querySelector('h1')?el.querySelector('h1').textContent+' – ':'')+'AGS website preview';window.scrollTo(0,0);}
 window.addEventListener('hashchange',show);show();
 document.addEventListener('submit',function(e){e.preventDefault();var f=e.target;var n=f.querySelector('.ags-preview-note');if(!n){n=document.createElement('div');n.className='ags-preview-note';n.textContent='Preview only – this form works on the live website (agsservices.in). · ఇది ప్రివ్యూ మాత్రమే.';f.appendChild(n);}},true);
})();
'''
out=f'''<!DOCTYPE html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>AGS website preview</title><style>{css}\n{core}\n{extra}</style></head>
<body><div class="ags-preview-bar">Preview of agsservices.in (AGS Theme 1.0.0 + AGS Site Kit 1.0.0) – sample contact details. Forms and login work only on the live site. · ఇది ప్రివ్యూ మాత్రమే.</div>
{body}<script>{js}</script><script>{router}</script></body></html>'''
open('/tmp/wptest/AGS-Website-Preview.html','w').write(out)
print(len(out)//1024,'KB', len(secs),'pages')
