from hashlib import sha256
import json
from playwright.sync_api import expect

def exercise_flows(page, assets, base):
    loc=page.locator
    go=lambda n:loc('nav [data-go="'+n+'"]').click()
    click=lambda q:loc(q).first.click()
    fill=lambda q,x:loc(q).fill(str(x))
    js=page.evaluate
    def reset():
        js("localStorage.clear()")
        page.reload()
        loc('.hero').wait_for()

    reset()
    # Um vídeo do movimento exato para cada posição nas duas variações e fichas PPL fixas.
    files=js('colecao')
    for v in files:
        media=(assets/v['file']).read_bytes()
        assert sha256(media).hexdigest()==v['sha256'] and media[4:8]==b'ftyp'
    assert js("modelosTreino.filter(m=>m.id.startsWith('ppl')).flatMap(m=>m.plan).concat(pplAlternado).every(p=>p.slice(1).every(n=>colecao.some(v=>v.name===n)))")
    assert js("trocas.flat().every(n=>colecao.some(v=>v.name===n))")
    assert js("receitasRyota.length===recipes.length && recipes.every(r=>r.ingredients.length>=2 && r.groups.length && r.steps)")
    go('Treino')
    for i in range(3):
        click(f'[data-day="{i}"]')
        for v in [1,0]:
            click(f'[data-variant="{v}"]')
            assert loc('.exercise').count()==loc('.exercise .guide video').count()==5
            if i==2:
                for name in ['Cadeira extensora','flexora','Elevação pélvica','Panturrilha','Agachamento' if v else 'Leg press']:
                    assert name in loc('main').inner_text()
            click('#ex-0 .guide summary')
            assert loc('#ex-0 .guide li').count()>=3
            click('#ex-0 [data-slow]')
            assert loc('#ex-0 video').evaluate('e=>e.playbackRate')==0.5
            click('#ex-0 .guide summary')
    # Testa a reprodução nativa do clipe integrado, inclusive câmera lenta.
    click('#ex-3 .guide summary')
    video=loc('#ex-3 video')
    if video.evaluate("v=>!!v.canPlayType('video/mp4; codecs=\"avc1.4D401E\"')"):
        video.evaluate("v=>v.play()")
        expect(video).to_have_js_property('paused',False)
        video.evaluate("v=>v.pause()")
        print("Reprodução H.264 validada no Chrome.")
    click('#ex-3 .guide summary')
    click('#ex-0 .swap summary')
    click('[data-swap="0"][data-choice="Agachamento ao banco"]')
    expect(loc('#ex-0 h3')).to_have_text('Agachamento ao banco')
    click('[data-act="sessionClock"]')
    for _ in range(9):
        click('[data-addset="0"]')
    assert loc('#sets-0 [data-field="kg"]').count()==11
    for j in [0,1,10]:
        fill(f'#sets-0 [data-set="{j}"][data-field="kg"]',str(j+1.5))
        fill(f'#sets-0 [data-set="{j}"][data-field="r"]',str(j+4))
    click('[data-delset="0"][data-n="8"]')
    page.reload()
    click('[data-act="next"]')
    assert loc('#sets-0 [data-field="kg"]').count()==10
    assert loc('#sets-0 [data-field="kg"]').last.input_value()=='11.5'
    click('[data-act="sessionClock"]')
    click('[data-act="record"]')
    assert js("state.logs[0].items[0].sets.length===3 && state.logs[0].items[0].name==='Agachamento ao banco' && variantOf(2)===1")
    assert js("statsFor(state.logs[0].items).volume") == 1.5*4+2.5*5+11.5*14
    click('.history summary')
    click('[data-editlog]')
    fill('#sets-0 [data-set="0"][data-field="r"]','7')
    click('#edit-session .primary')
    assert js('state.logs[0].items[0].sets[0].r')=='7'
    go('Evolução')
    assert '11,5' in loc('.chart-head').inner_text()
    click('[data-evo="Peso (kg)"]')
    yesterday=js('offsetDay(localDate(),-1)')
    fill('#weight-date',yesterday);fill('#weight-value','60,5');click('#weight-form button')
    fill('#weight-value','61');click('#weight-form button')
    assert loc('svg.chart').count()==1
    click('.chart-controls button')
    assert '60,5' in loc('.chart-head').inner_text()
    click('[data-evo="Bem-estar"]')
    fill('#sleep','8.5');click('#well-form button')
    assert js('state.wellness[localDate()].sleep')==8.5
    go('Nutrição')
    click('[data-water="250"]');click('[data-water="500"]')
    click('#water-block summary');click('[data-dropwater="0"]')
    assert js('waterTotal(localDate())')==500
    click('[data-foodtab="Receitas"]')
    fill('#recipe-query','Aveia com banana')
    click('[data-recipe="1"] summary')
    loc('[data-portions="1"]').select_option('2')
    assert '340' in loc('#ing-1').inner_text()
    assert 'Cálcio' in loc('[data-recipe="1"] .recipe-guide').inner_text()
    click('[data-toplan="1"]');click('[data-tolist="1"]')
    click('[data-foodtab="Planejar"]');click('[data-act="weekShop"]')
    assert js("state.shopping.find(x=>x.title==='Aveia').qty") == 100
    click('[data-bought="0"]')
    fill('#shopping-input','Couve');click('#shopping-form button')
    click('[data-foodtab="Diário"]');click('[data-logplan="0"]')
    click('#meal-form .primary')
    assert js("state.meals[localDate()][0].groups.includes('Frutas')")
    assert js("same(normalize(state,false),state)")
    page.reload()
    assert js("state.shopping.length===4 && Object.keys(state.weights).length===2 && state.logs[0].items[0].sets.length===3")
    for width in [320,393,768]:
        page.set_viewport_size({'width':width,'height':812})
        for pg in ['Início','Treino','Evolução','Histórico','Nutrição']:
            go(pg)
            if pg=='Treino':click('#ex-1 .guide summary')
            assert js("document.documentElement.scrollWidth<=innerWidth"),(pg,width)
        for tab in ['Planejar','Receitas','Compras','Diário']:
            click('[data-foodtab="'+tab+'"]')
            if tab=='Receitas':click('.recipe summary')
            assert js("document.documentElement.scrollWidth<=innerWidth"),(tab,width)
    old=js("({...fresh(),version:8,name:'Restaurado 8.2',plan:ppl82,logs:[{day:'Pull',date:localDate(),items:[{name:'Puxada frontal',kg:'4',r:'9',b:'8'}]}]})")
    path=base/'backup-82.json'
    path.write_text(json.dumps(old))
    click('#settings')
    loc('#restore').set_input_files(str(path))
    # A ficha padrão também pode estar na tela antes do FileReader terminar.
    expect(loc('#name')).to_have_value('Restaurado 8.2')
    expect(loc('#plan-2')).to_have_value(js("pplPadrao[2].slice(1).join('\\n')"))
    assert js("same(state.plan,pplPadrao) && statsFor(state.logs[0].items).volume===68")
    assert js("same(normalize({version:8,plan:ppl82,draft:{2:{1:{r:'7'}}},logs:[]}).plan,ppl82)")
    print('Séries dinâmicas, substituições, 47 vídeos, gráficos, histórico, alimentação e migração 8.2 validados.')
