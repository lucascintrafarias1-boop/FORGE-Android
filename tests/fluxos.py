from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json
import os
import tempfile
import shutil
assets=Path(__file__).resolve().parents[1] / 'app/src/main/assets'
with tempfile.TemporaryDirectory() as scratch, sync_playwright() as pl:
    base=Path(scratch)
    browser=pl.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium'),headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':393,'height':850},is_mobile=True,has_touch=True,device_scale_factor=1)
    page=ctx.new_page()
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('dialog',lambda dialog:dialog.accept())
    nav=lambda target:page.locator('nav').get_by_role('button',name=target,exact=True).click()
    click=lambda act:page.locator('[data-act="'+act+'"]').click()
    store=lambda:page.evaluate("JSON.parse(localStorage.getItem('ryota-v7'))")
    page.goto((assets/'index.html').as_uri()); page.locator('.hero').wait_for()
    assert page.locator('h1').inner_text()=='Seu painel'
    assert page.evaluate("activeModel().id==='ppl-completo' && state.plan.map(p=>p[0]).join(',')==='Push,Pull,Legs'")
    click('next'); assert page.locator('.exercise').count()==7
    page.locator('[data-item="0"][data-key="r"]').fill('9')
    page.locator('[data-item="0"][data-key="kg"]').fill('3.5')
    page.locator('[data-item="0"][data-key="done"]').check()
    page.locator('.rest summary').click()
    page.locator('[data-rest="60"]').click()
    page.reload(); click('next'); assert page.locator('[data-item="0"][data-key="r"]').input_value()=='9'
    assert page.locator('#timer').is_visible()
    click('record'); assert page.locator('h1').inner_text()=='Histórico' and store()['logs'][0]['items'][0]['r']=='9'
    nav('Início'); assert 'ficha pull' in page.locator('.hero-label').inner_text().casefold()
    assert page.evaluate("nextPlan()") == 1 and store()['logs'][0]['day']=='Push'
    nav('Nutrição'); page.locator('#meal-type').select_option('1'); page.locator('#meal-form details summary').last.click(); click('useIdea')
    page.locator('#meal-form button[type=submit]').click()
    page.locator('[data-edit="0"]').click(); page.locator('#meal-note').fill('Arroz, feijão e couve'); page.locator('#meal-form button[type=submit]').click()
    page.reload(); nav('Nutrição'); assert page.get_by_text('Arroz, feijão e couve',exact=True).count()==1
    page.locator('#food-date').fill('2025-02-20'); assert page.locator('[data-edit]').count()==0
    page.locator('#meal-note').fill('Banana'); page.locator('#meal-form button[type=submit]').click()
    page.locator('[data-remove="0"]').click(); assert page.locator('[data-edit]').count()==0
    nav('Início'); page.locator('[data-go="Biblioteca"]').click()
    page.locator('#search').fill('triceps'); assert int(page.locator('#results > details').count())>0
    page.locator('#search').fill('xyz'); assert page.get_by_text('Tente outro termo',exact=False).is_visible()
    click('back'); page.locator('[data-go="Rotina"]').click(); page.locator('[data-habit="0"]').check(); page.locator('#notes').fill('Teste')
    page.locator('#settings').click(); page.locator('#name').fill('Lucas')
    with page.expect_download() as download:
        click('backup')
    f=Path(download.value.path()); data=json.loads(f.read_text());assert data['name']=='Lucas' and data['notes']=='Teste' and data['version']==9
    custom={**data,'plan':[['X','Personalizado 1','Prancha']], 'draft':{'0':{'0':{'r':'7'}}}}
    (base/'backup-test.json').write_text(json.dumps(custom))
    page.locator('#restore').set_input_files(str(base/'backup-test.json'))
    expect(page.locator('#plan-0')).to_have_value('Personalizado 1\nPrancha')
    assert page.evaluate("state.plan[0][0]==='X'")
    nav('Treino'); assert page.locator('[data-item="0"][data-key="r"]').input_value()=='7'
    page.locator('#settings').click(); page.locator('summary').first.click(); page.locator('#plan-0').fill('Prancha\nPersonalizado 1'); click('savePlan')
    assert store()['draft']['0']['1']['r']=='7'
    page.evaluate("localStorage.clear(); localStorage.setItem('forge-v5',JSON.stringify({name:'Migração',plan:anteriores[0],logs:state.logs,routine:state.routine}))"); page.reload()
    assert page.evaluate("same(state.plan,pplPadrao) && state.logs.length===1 && state.name==='Migração'")
    page.evaluate("localStorage.setItem('forge-v5',JSON.stringify({plan:anteriores[0],logs:[],draft:{0:{2:{r:'10'}}}}))");page.reload()
    assert page.evaluate("same(state.plan,anteriores[0]) && state.draft[0][2].r==='10'")
    page.evaluate("localStorage.setItem('forge-v5',JSON.stringify({plan:[['A','Meu exercício']],logs:[]}))");page.reload()
    assert page.evaluate("state.plan[0][1]==='Meu exercício'")
    page.evaluate("localStorage.clear()");page.reload()
    for width in [320,393,768]:
        page.set_viewport_size({'width':width,'height':800})
        for t in ['Treino','Nutrição','Evolução','Histórico','Início']:
            nav(t); assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),(width,t)
    nav('Treino')
    assert page.locator('[data-model]').count()==5
    for model in ['ppl-maquinas','ppl-misto','ppl-polias']:
        page.locator('.config > summary').click(); page.locator('.config details > summary').first.click()
        page.locator('[data-model="'+model+'"]').click()
        assert page.evaluate("activeModel().id")==model
        assert page.evaluate("state.plan.map(p=>p[0]).join(',')")=='Push,Pull,Legs'
        assert page.evaluate("state.plan.every(p=>p.slice(1).every(n=>!!movimentos[n]))")
        for i in range(3):
            page.locator('[data-day="'+str(i)+'"]').click()
            assert page.locator('.exercise').count()==[7,7,8][i]
        page.reload()
        nav('Treino')
        assert page.evaluate("activeModel().id")==model
    page.locator('.config > summary').click(); page.locator('.config details > summary').first.click()
    page.locator('[data-model="full"]').click()
    assert page.evaluate("same(state.plan,fichas)")
    page.reload(); nav('Treino')
    assert page.evaluate("same(state.plan,fichas)")
    page.locator('#settings').click(); click('resetPlan')
    assert page.evaluate("same(state.plan,pplPadrao)")
    page.evaluate("state.plan=[['X','Prancha']]; state.logs=[{date:localDate(),day:'X',items:[{name:'Prancha',r:'10'}]}]; save()")
    page.reload(); nav('Treino')
    page.locator('.config > summary').click(); page.locator('.config details > summary').first.click()
    page.locator('[data-model="ppl-maquinas"]').click()
    assert page.evaluate("state.customPlan[0][0]==='X' && state.logs.length===1")
    page.locator('.config > summary').click(); page.locator('.config details > summary').first.click()
    page.locator('[data-model="custom"]').click()
    assert page.evaluate("state.plan[0][0]==='X' && state.logs.length===1")
    nav('Treino')
    page.locator('.config > summary').click(); page.get_by_text('Montar minha ficha',exact=True).click()
    click('builderEmpty')
    for index, name in enumerate(['Supino máquina','Remada sentada','Leg press']):
        page.locator('[data-builder-day="'+str(index)+'"]').click()
        page.locator('#builder-search').fill(name)
        page.locator('[data-builder-add="'+name+'"]').click()
    click('builderSave')
    assert page.evaluate("state.plan.map(p=>p[1]).join(',')")=='Supino máquina,Remada sentada,Leg press'
    nav('Nutrição')
    page.locator('button[data-foodtab="Receitas"]').first.click()
    page.locator('#recipe-filter').select_option('Almoço')
    page.locator('#recipe-preference').select_option('Vegetal')
    assert page.locator('#recipe-results details').count()==5
    page.locator('[data-foodtab="Diário"]').click()
    page.locator('summary').filter(has_text='Saúde, medidas e IMC').click()
    page.locator('#bmi-age').select_option('young')
    assert not page.locator('#bmi-fields').is_visible()
    assert 'profissional' in page.locator('#bmi-result').inner_text()
    assert page.evaluate("Object.keys(movimentos).length>=60 && Object.keys(atlas).length>=18")
    page.locator('button[data-foodtab="Receitas"]').first.click()
    page.locator('#recipe-query').fill('Batata com lentilha')
    assert page.locator('#recipe-results details').count()==1
    page.locator('#recipe-results summary').click()
    page.locator('[data-favorite-recipe]').click()
    page.locator('#recipe-favorites').check(force=True)
    assert page.locator('#recipe-results details').count()==1
    nav('Treino')
    page.locator('.config > summary').click(); page.get_by_text('Montar minha ficha',exact=True).click()
    page.locator('summary').filter(has_text='Minhas fichas salvas').click()
    page.locator('#saved-plan-name').fill('Minha academia')
    click('saveCopy')
    assert page.evaluate("state.savedPlans.length===1 && state.savedPlans[0].name==='Minha academia'")
    page.reload()
    assert page.evaluate("state.favoriteRecipes.length===1 && state.savedPlans.length===1")
    nav('Início')
    page.get_by_text('Guias e conhecimentos',exact=True).click()
    page.locator('#guide-query').fill('Hidratação')
    assert page.locator('#guide-results details').count()>=1
    nav('Início')
    page.get_by_text('Exercícios',exact=True).click()
    page.locator('#search').fill('Supino horizontal convergente')
    page.locator('#results > details > summary').click()
    page.locator('[data-favorite-exercise]').click()
    page.locator('#exercise-favorites').check()
    assert page.locator('#results > details').count()==1
    assert page.evaluate("Object.keys(movimentos).length>=80 && receitasRyota.length===50 && guiasRyota.length===16")
    nav('Início')
    page.get_by_text('Atlas visual',exact=True).click()
    page.locator('[data-side="back"]').click()
    page.locator('[data-region="Glúteos"]').click()
    assert page.locator('.map-zone.selected').count()==2
    page.get_by_role('button',name='Consultar exercícios').click()
    assert page.locator('#group').input_value()=='Glúteos'
    nav('Início')
    page.get_by_text('Videoteca offline',exact=True).click()
    assert page.locator('#video-results video').count()==50
    page.locator('#video-group').select_option('Pull')
    assert page.locator('#video-results video').count()==page.evaluate("colecao.filter(x=>x.group==='Pull').length")>=9
    page.locator('#video-search').fill('Remada')
    assert page.locator('#video-results video').count()==4
    assert page.evaluate("videosRyota.every(v=>v.bytes>10000 && v.author && v.source && v.sha256)")
    page.evaluate("localStorage.setItem('ryota-v7',JSON.stringify({...fresh(),version:7,plan:fichas,logs:[{date:localDate(),day:'A',items:[]}]}))")
    page.reload()
    assert page.evaluate("same(state.plan,pplPadrao) && state.logs.length===1")
    page.evaluate("localStorage.setItem('ryota-v7',JSON.stringify({...fresh(),version:7,plan:fichas,draft:{0:{0:{r:'8'}}}}))")
    page.reload()
    assert page.evaluate("same(state.plan,fichas) && state.draft[0][0].r==='8'")
    from novos_fluxos import exercise_flows
    exercise_flows(page,assets,base)
    assert not errors,errors
    print('Fluxos de treino, cronômetro, refeições, biblioteca, rotina, backup, fichas personalizadas, migração e 3 larguras OK.')
    browser.close()
