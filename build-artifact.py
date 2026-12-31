# Une todo en artifact/index.html, para la vista previa privada.
import re,base64,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rd=lambda f:open(f,encoding='utf8').read()
h=rd('index.html')
css=re.sub(r'url\((fonts/[^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open(m[1],'rb').read()).decode()+')',rd('ink.css'))
h=h.replace('<link rel="stylesheet" href="ink.css">','<style>'+css+'</style>')
h=re.sub(r'<link rel="icon"[^>]+>\n','',h);h=re.sub(r'<div id="juegos"></div>\n','',h);h=re.sub(r'<script async[^>]+></script>','<script>window.VISTA_PREVIA=1</script>',h)
h=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+rd(m[1]).replace('</script','<\\/script')+'</script>',h)
h=h.replace('</title>','</title>\n<meta name="claude:search" content="Whereabouts, a daily geography quiz game in English and Spanish. Five mixed questions a day: name the country from its map, spot a language, guess a population, capitals, borders, rivers and mountains. Two-ink pink and blue print look. Similar to Wordle or Worldle.">',1)
os.makedirs('artifact',exist_ok=True);open('artifact/index.html','w',encoding='utf8').write(h);print(len(h))
