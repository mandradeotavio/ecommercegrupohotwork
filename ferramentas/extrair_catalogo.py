import sys, json, re
from bs4 import BeautifulSoup
old=sys.argv[1]
cats=[('eletrica','Elétrica'),('suprimentos-gerais','Suprimentos Gerais'),('instrumentacao-controle','Instrumentação e Controle')]
def norm(t): return re.sub(r'\s+',' ',t.replace('\xa0',' ')).strip()
out=[]; intro={}
for slug,name in cats:
    s=BeautifulSoup(open(f'{old}/{slug}.html',encoding='utf-8',errors='replace').read(),'html.parser')
    rows=s.select('.fl-builder-content-primary > .fl-row')
    for ri,r in enumerate(rows):
        mods=r.select('.fl-module')
        heads=[m for m in mods if 'fl-module-heading' in m.get('class')]
        title=next((norm(h.get_text()) for h in heads if re.search(r'\bID\b',h.get_text())),None)
        if not title:
            t=[norm(m.get_text(' ')) for m in mods if norm(m.get_text(' '))]
            imgs=[im.get('src') for im in r.find_all('img')]
            if t or imgs: intro.setdefault(slug,[]).append({'row':ri,'text':t,'imgs':imgs,'bg':re.findall(r'url\(([^)]+)\)',str(r))[:3]})
            continue
        p={'categoria_slug':slug,'categoria':name,'row':ri,'titulo_original':title,'secoes':[], 'imagens':[], 'origem':f'https://hotworkbrasil.com.br/produtos/{slug}/'}
        cur=None
        for m in mods:
            c=m.get('class')
            if 'fl-module-heading' in c:
                t=norm(m.get_text())
                if t==title: continue
                cur={'titulo':t,'html':'','texto':[]}; p['secoes'].append(cur)
            elif 'fl-module-photo' in c or m.find('img'):
                for im in m.find_all('img'):
                    cand=[]
                    for a in ('srcset','data-srcset'):
                        if im.get(a):
                            for part in im[a].split(','):
                                u=part.strip().split(' ')
                                if u[0]: cand.append((int(re.sub(r'\D','',u[1]) or 0) if len(u)>1 else 0,u[0]))
                    for a in ('src','data-src','data-lazy-src','data-full'):
                        if im.get(a) and not im[a].startswith('data:'): cand.append((int(im.get('width') or 0),im[a]))
                    par=im.find_parent('a')
                    p['imagens'].append({'src':im.get('src'),'alt':im.get('alt'),'w':im.get('width'),'h':im.get('height'),'cands':sorted(set(cand),reverse=True),'link':par.get('href') if par else None})
            else:
                if cur is None: cur={'titulo':'(sem título)','html':'','texto':[]}; p['secoes'].append(cur)
                inner=m.decode_contents()
                cur['html']+=inner
                for el in m.find_all(['p','li','td','th','h4','h5']):
                    if el.name=='p' and el.find_parent('li'): continue
                    for br in el.find_all('br'): br.replace_with(' ¦ ')
                    cur['texto'].append((el.name, norm(el.get_text(' '))))
        out.append(p)
json.dump({'produtos':out,'intro':intro},open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
from collections import Counter
print(Counter(p['categoria'] for p in out), len(out))
for p in out:
    print('\n##',p['categoria_slug'],'|',p['titulo_original'],'| imgs:',[ (i['src'].split('/')[-1], i['cands'][0][1].split('/')[-1] if i['cands'] else None) for i in p['imagens']])
    for sct in p['secoes']:
        print('  [',sct['titulo'],']')
        for tag,t in sct['texto']: print('    ',tag+':',t)
print(json.dumps(intro,ensure_ascii=False)[:2500])
