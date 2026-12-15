# Gera assets/data/produtos.json e as imagens otimizadas a partir da extração bruta (raw.json).
import sys, json, re, os, shutil, unicodedata
from PIL import Image
raw_path, img_dir, proj = sys.argv[1:4]
raw = json.load(open(raw_path))

def slugify(t, n=60):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')
    return t[:n].strip('-')

CAT_DESC = {
 'eletrica': 'Componentes para alimentação, distribuição e controle de energia.',
 'suprimentos-gerais': 'Insumos, resistências, ferramentas e componentes para aplicações industriais.',
 'instrumentacao-controle': 'Equipamentos para medição, monitoramento e controle de processos térmicos.',
}
A_ENERGIA='Alimentação e distribuição de energia'; A_INTER='Interligação de resistências'; A_CHAVE='Chaveamento e proteção elétrica'
A_PAINEL='Montagem de painéis e quadros'; A_FIX='Fixação e montagem em campo'; A_AQUEC='Aquecimento'; A_ISOL='Isolamento térmico'
A_FABR='Fabricação e reparo de resistências'; A_MED='Medição e registro de temperatura'; A_CTRL='Controle de processo térmico'
K='Termopar Tipo K'
# Curadoria: cada valor abaixo é citado literalmente no texto do produto no site de origem.
C = {
 ('eletrica','003'): dict(tipo='Cabos', material=['Cobre'], apl=A_ENERGIA, dest=[0,2,3]),
 ('eletrica','004'): dict(tipo='Cabos', material=['Cobre'], apl=A_ENERGIA, dest=[0,1,3]),
 ('eletrica','005'): dict(tipo='Cabos', material=['Cobre'], corrente=['60 A'], apl=A_INTER),
 ('eletrica','033'): dict(tipo='Cabos', material=['Cobre'], corrente=['60 A','300 A'], sinal=[K], apl=A_INTER),
 ('eletrica','007'): dict(tipo='Conectores', material=['Cobre'], corrente=['300 A'], apl=A_ENERGIA,
    opcoes=[('Montagem',['Painel (flange)','Linha (Cabo)'])]),
 ('eletrica','008'): dict(tipo='Contatores', corrente=['65 A'], marcas=['WEG'], modelos=['WEG Linha CWB (CWB65)'], apl=A_CHAVE, dest=[1,2,4],
    opcoes=[('Tensão da bobina (comando)',['220V AC','24V DC'])]),
 ('eletrica','010'): dict(tipo='Disjuntores', corrente=['125 A','150 A'], marcas=['WEG'], modelos=['DWP250L-125-3','Série WEG DWP'], apl=A_CHAVE, dest=[1,2,0],
    opcoes=[('Corrente nominal (In)',['125A','150A'])],
    notas=['O título informa 125A e o modelo DWP250L-125-3; os atributos informam "125A ou 150A".']),
 ('eletrica','027'): dict(tipo='Barramentos', material=['Cobre'], apl=A_PAINEL),
 ('eletrica','009'): dict(tipo='Contatores', corrente=['200 A'], apl=A_CHAVE,
    notas=['O título informa "SW 200A"; o atributo "Tipo de Chaveamento" cita faixa típica de 100A a 300A conforme o modelo exato.']),
 ('suprimentos-gerais','012'): dict(tipo='Fitas e selos de fixação', material=['Aço inoxidável','Aço galvanizado'], apl=A_FIX,
    opcoes=[('Material',['Aço Inoxidável AISI 304','Aço Galvanizado']),('Largura',['1/2 polegada (12.7mm)','5/8 polegada (16mm)'])]),
 ('suprimentos-gerais','013'): dict(tipo='Fitas e selos de fixação', material=['Aço inoxidável','Aço galvanizado'], apl=A_FIX,
    opcoes=[('Material',['Aço Inoxidável','Aço Galvanizado']),('Compatibilidade de fita',['1/2"','5/8"'])]),
 ('suprimentos-gerais','014'): dict(tipo='Resistências elétricas', material=['Níquel-Cromo (NiCr 80/20)','Cerâmica de alta alumina'], corrente=['60 A'], temp=['1050 °C'], apl=A_AQUEC, dest=[0,1,2],
    notas=['O título informa o formato 15x10; o nome internacional cita "Size 15x10 or 12x08".']),
 ('suprimentos-gerais','015'): dict(tipo='Resistências elétricas', material=['Níquel-Cromo (NiCr 80/20)','Cerâmica de alta alumina'], temp=['1050 °C'], apl=A_AQUEC, dest=[0,1,2]),
 ('suprimentos-gerais','028'): dict(tipo='Isolantes térmicos', material=['Fibra cerâmica'], temp=['1260 °C'], apl=A_ISOL, dest=[0,2,3],
    opcoes=[('Espessura',['1" (aprox. 25.4mm)','2" (aprox. 50.8mm)']),('Densidade',['96 kg/m³','128 kg/m³'])]),
 ('suprimentos-gerais','020'): dict(tipo='Fios', material=['Níquel-Cromo (NiCr 80/20)'], temp=['~1200 °C'], apl=A_FABR,
    opcoes=[('Diâmetro',['2.052mm (AWG 12)','2.500mm','2.600mm'])]),
 ('suprimentos-gerais','010'): dict(tipo='Consumíveis para registrador', marcas=['Yokogawa','Fuji Electric'], modelos=['B9565AW','DL-5000-B','B9573AN','B9906JA'], sinal=[K], apl=A_MED,
    opcoes=[('Largura do papel gráfico',['100mm','200mm'])],
    notas=['Código "ID: 010" duplicado: o mesmo código é usado pelo Disjuntor Caixa Moldada Tripolar WEG (Elétrica).']),
 ('suprimentos-gerais','016'): dict(tipo='Miçangas cerâmicas', material=['Cerâmica de alta alumina'], temp=['1050 °C'], modelos=['CMBB'], apl=A_FABR, dest=[0,2,4]),
 ('suprimentos-gerais','017'): dict(tipo='Miçangas cerâmicas', material=['Cerâmica de alta alumina'], modelos=['CMBBH'], apl=A_FABR, dest=[0,1,3]),
 ('suprimentos-gerais','018'): dict(tipo='Miçangas cerâmicas', material=['Cerâmica de alta alumina'], modelos=['CMEB'], apl=A_FABR, dest=[0,1,3]),
 ('suprimentos-gerais','019'): dict(tipo='Miçangas cerâmicas', material=['Cerâmica de alta alumina'], modelos=['CTBD'], apl=A_FABR, dest=[0,1,3]),
 ('suprimentos-gerais','006'): dict(tipo='Conectores', material=['Latão'], corrente=['60 A'], apl=A_INTER,
    opcoes=[('Padrão de bitola',['1/2"','7/8"'])],
    notas=['Atributos publicados como parágrafo com marcadores (•), não como lista; grafia "Femea" preservada conforme o título original.']),
 ('suprimentos-gerais','011'): dict(tipo='Ferramentas', apl=A_FIX),
 ('suprimentos-gerais','025'): dict(tipo='Rodas e rodízios', material=['Poliuretano','Ferro fundido'], apl=A_PAINEL,
    opcoes=[('Tipo',['Giratória com freio','Giratória sem freio','Fixa'])]),
 ('suprimentos-gerais','026'): dict(tipo='Ventilação', apl=A_PAINEL,
    opcoes=[('Dimensões de corte',['Padrão 150x150x50mm','Padrão 160x100x55mm']),('Alimentação',['127V AC','220V AC'])]),
 ('instrumentacao-controle','001'): dict(tipo='Controladores', marcas=['Contemp'], modelos=['Contemp C514','Contemp C504','Contemp CTM45'], sinal=[K], apl=A_CTRL, dest=[0,1,2]),
 ('instrumentacao-controle','002'): dict(tipo='Registradores', marcas=['Yokogawa','Fuji Electric'], modelos=['Yokogawa µR10000','Yokogawa GX10/20','Fuji Electric PH series'], sinal=[K], apl=A_MED, dest=[0,3,4],
    opcoes=[('Capacidade',['6 canais','12 canais']),('Tecnologia',['Paperless (Digital)','Com papel (Impressão)'])]),
 ('instrumentacao-controle','021'): dict(tipo='Cabos', sinal=[K], apl=A_MED, opcoes=[('Bitola do condutor',['20 AWG','24 AWG'])]),
 ('instrumentacao-controle','022'): dict(tipo='Fios', sinal=[K], temp=['800 °C'], material=['Fibra de vidro'], apl=A_MED, dest=[0,1,2], opcoes=[('Bitola',['20 AWG','24 AWG'])]),
 ('instrumentacao-controle','023'): dict(tipo='Conectores', sinal=[K], apl=A_MED),
 ('instrumentacao-controle','024'): dict(tipo='Equipamentos de solda', apl=A_MED),
}

# Preços DEMONSTRATIVOS (fictícios) — substituir pela tabela comercial real.
PRECOS = {('eletrica', '003'): 189.9, ('eletrica', '004'): 264.5, ('eletrica', '005'): 1480.0, ('eletrica', '033'): 2350.0, ('eletrica', '007'): 389.0, ('eletrica', '008'): 742.0, ('eletrica', '010'): 1289.0, ('eletrica', '027'): 318.0, ('eletrica', '009'): 1960.0, ('suprimentos-gerais', '012'): 286.0, ('suprimentos-gerais', '013'): 94.9, ('suprimentos-gerais', '014'): 698.0, ('suprimentos-gerais', '015'): 734.0, ('suprimentos-gerais', '028'): 412.0, ('suprimentos-gerais', '020'): 1150.0, ('suprimentos-gerais', '010'): 168.0, ('suprimentos-gerais', '016'): 3.9, ('suprimentos-gerais', '017'): 4.4, ('suprimentos-gerais', '018'): 3.6, ('suprimentos-gerais', '019'): 5.2, ('suprimentos-gerais', '006'): 118.0, ('suprimentos-gerais', '011'): 529.0, ('suprimentos-gerais', '025'): 364.0, ('suprimentos-gerais', '026'): 219.0, ('instrumentacao-controle', '001'): 892.0, ('instrumentacao-controle', '002'): 18450.0, ('instrumentacao-controle', '021'): 12.8, ('instrumentacao-controle', '022'): 1380.0, ('instrumentacao-controle', '023'): 46.5, ('instrumentacao-controle', '024'): 9870.0}

def resumo(desc):
    parts = re.split(r'(?<=[.!?])\s+(?=[A-ZÀ-Ú0-9])', desc); out=''
    for s in parts:
        out = (out+' '+s).strip()
        if len(out) >= 70: break
    return out

def edge_color(im):
    px = im.convert('RGB'); w,h = px.size; pts=[]
    for i in range(0,w,max(1,w//40)): pts += [px.getpixel((i,1)), px.getpixel((i,h-2))]
    for j in range(0,h,max(1,h//40)): pts += [px.getpixel((1,j)), px.getpixel((w-2,j))]
    r,g,b = [sum(p[k] for p in pts)//len(pts) for k in range(3)]
    return '#%02x%02x%02x' % (r,g,b)

produtos=[]; cats={}; seen_codes={}; img_use={}; relatorio={'imagens':[], 'sem_imagem':[]}
for p in raw['produtos']:
    cs = p['categoria_slug']
    m = re.match(r'^(.*?)\s*-\s*ID:\s*(\d+)\s*$', p['titulo_original'])
    nome, codigo = m.group(1).strip(), m.group(2)
    cur = C[(cs,codigo)]
    sec = {s['titulo']: s for s in p['secoes']}
    desc = ' '.join(t for tag,t in sec['DESCRIÇÃO TÉCNICA DETALHADA']['texto']).replace(' ¦ ',' ').strip()
    specs=[]
    for tag,t in sec['ATRIBUTOS / MODELO']['texto']:
        items = [x.strip() for x in t.split('¦')] if tag=='p' else [t.replace(' ¦ ',' ').replace('¦','').strip()]
        for it in items:
            it = re.sub(r'^[•\-\s]+','',it).strip()
            if not it: continue
            it = re.sub(r'\s+',' ',it)
            if ':' in it:
                a,b = it.split(':',1); specs.append({'rotulo':a.strip(),'valor':b.strip()})
            else: specs.append({'rotulo':'','valor':it})
    com={}
    for tag,t in sec['INFORMAÇÃO COMERCIAL']['texto']:
        mm = re.match(r'^(Nome Internacional|Sugestão NCM|Aplicação):\s*(.*)$', t.replace('¦',' '))
        if mm: com[mm.group(1)] = re.sub(r'\s+',' ',mm.group(2)).strip()
    slug = slugify(nome)
    pid = f'{cs}-{codigo}-{slug}'
    folder = f'assets/images/produtos/{cs}/{codigo}-{slugify(nome,40)}'
    os.makedirs(f'{proj}/{folder}', exist_ok=True)
    imgs=[]
    for n,i in enumerate(p['imagens'],1):
        url = i['cands'][0][1] if i['cands'] else i['src']
        fn = url.split('/')[-1]; src = f'{img_dir}/{fn}'
        if not os.path.exists(src): relatorio['sem_imagem'].append((pid,url)); continue
        im = Image.open(src); im.load()
        rgb = im.convert('RGB')
        full=f'{folder}/{n:02d}.webp'; th=f'{folder}/{n:02d}-600.webp'
        rgb.save(f'{proj}/{full}','WEBP',quality=90,method=6)
        t = rgb.copy(); t.thumbnail((600,600), Image.LANCZOS); t.save(f'{proj}/{th}','WEBP',quality=84,method=6)
        os.makedirs(f'{proj}/assets/images/produtos/_originais', exist_ok=True)
        shutil.copyfile(src, f'{proj}/assets/images/produtos/_originais/{fn}')
        imgs.append({'src':full,'thumb':th,'largura':im.width,'altura':im.height,'fundo':edge_color(im),
                     'alt':f'{nome} — fotografia oficial' + (f' {n} de {len(p["imagens"])}' if len(p['imagens'])>1 else ''),
                     'origem':url})
        img_use.setdefault(fn,[]).append(pid)
        relatorio['imagens'].append((pid,fn,im.width,im.height,os.path.getsize(src),os.path.getsize(f'{proj}/{full}'),os.path.getsize(f'{proj}/{th}')))
    dest = [specs[k] for k in cur.get('dest',[0,1,2]) if k < len(specs)]
    notas = list(cur.get('notas',[]))
    prod = {
      'id':pid,'codigo':codigo,'slug':slug,'nome':nome,'tituloOriginal':p['titulo_original'],
      'categoria':{'slug':cs,'nome':p['categoria']},
      'tipo':cur['tipo'],
      'resumo':resumo(desc),'descricao':desc,
      'especificacoes':specs,'destaques':dest,
      'marcasReferencia':cur.get('marcas',[]),'modelosReferencia':cur.get('modelos',[]),
      'opcoes':[{'nome':a,'valores':b} for a,b in cur.get('opcoes',[])],
      'facetas':{'aplicacao':[cur['apl']],'corrente':cur.get('corrente',[]),'temperatura':cur.get('temp',[]),'material':cur.get('material',[]),'sinal':cur.get('sinal',[])},
      'aplicacao':com.get('Aplicação',''),'nomeInternacional':com.get('Nome Internacional',''),'ncm':com.get('Sugestão NCM',''),
      'imagens':imgs,'origem':p['origem'],'ordem':len(produtos)+1,
      # Pontos de integração futura (sem dados no catálogo de origem):
      'comercial':{'modelo':'venda','preco':PRECOS[(cs,codigo)],'moeda':'BRL','precoIlustrativo':True,'disponibilidade':None,'estoque':None},
      'notas':notas,
    }
    seen_codes.setdefault(codigo,[]).append(pid)
    produtos.append(prod)
    c = cats.setdefault(cs,{'slug':cs,'nome':p['categoria'],'descricao':CAT_DESC[cs],'origem':p['origem'],'total':0}); c['total']+=1
for fn,ids in img_use.items():
    if len(ids)>1:
        for pr in produtos:
            if pr['id'] in ids: pr['notas'].append('Fotografia compartilhada no site de origem com: ' + ', '.join(f'ID {x.split("-")[-0] and next(q["codigo"] for q in produtos if q["id"]==x)}' for x in ids if x!=pr['id']) + f' (arquivo {fn}).')
intro = {k: v[0]['text'][1] for k,v in raw['intro'].items()}
for k,c in cats.items(): c['textoOrigem']=intro.get(k,'')
cat_img = {'eletrica':('eletrica','010'),'suprimentos-gerais':('suprimentos-gerais','019'),'instrumentacao-controle':('instrumentacao-controle','001')}
for k,(a,b) in cat_img.items():
    pr = next(q for q in produtos if q['categoria']['slug']==a and q['codigo']==b); cats[k]['imagem']=pr['imagens'][0]['thumb']; cats[k]['imagemFundo']=pr['imagens'][0]['fundo']
data = {'versao':2,'geradoEm':'2026-12-01','fonte':'https://hotworkbrasil.com.br/produtos/','moeda':'BRL','precosIlustrativos':True,'avisoPrecos':'Valores fictícios, criados apenas para o protótipo. Não representam preços comerciais do Grupo Hotwork Brasil.',
        'categorias':list(cats.values()),'produtos':produtos}
os.makedirs(f'{proj}/assets/data', exist_ok=True)
json.dump(data, open(f'{proj}/assets/data/produtos.json','w'), ensure_ascii=False, indent=2)
ids=[p['id'] for p in produtos]; assert len(ids)==len(set(ids))
print(len(produtos),'produtos', {k:v['total'] for k,v in cats.items()})
print('codigos duplicados:', {k:v for k,v in seen_codes.items() if len(v)>1})
print('imagens compartilhadas:', {k:v for k,v in img_use.items() if len(v)>1})
print('sem imagem:', relatorio['sem_imagem'])
tot_o=sum(r[4] for r in relatorio['imagens']); tot_f=sum(r[5] for r in relatorio['imagens']); tot_t=sum(r[6] for r in relatorio['imagens'])
print('imagens:',len(relatorio['imagens']),'orig KB',tot_o//1024,'webp KB',tot_f//1024,'thumb KB',tot_t//1024)
allc=sorted(int(p['codigo']) for p in produtos); print('codigos:',allc,'ausentes 1..36:',[n for n in range(1,37) if n not in allc])
for p in produtos: print(p['id'],'|',len(p['especificacoes']),'specs |',len(p['imagens']),'img |',p['resumo'][:60])
json.dump(relatorio, open(sys.argv[4],'w'), ensure_ascii=False)
