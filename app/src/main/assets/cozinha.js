// Quantidades de preparo para uma porção culinária de referência. Ajustáveis e sem metas.
const mealGroups=['Cereais e raízes','Feijões e outras leguminosas','Verduras e legumes','Frutas','Ovos, carnes e peixes','Leite e derivados','Sementes e gorduras'];
const grocery={
 ovo:['Ovo','un.',4],pao:['Pão','fatia(s)',0],fruta:['Fruta da estação','un.',3],banana:['Banana','un.',3],leite:['Leite','ml',5],iog:['Iogurte natural','g',5],aveia:['Aveia','g',0],
 milho:['Flocão de milho','g',0],queijo:['Queijo','g',5],goma:['Goma de tapioca hidratada','g',0],arroz:['Arroz cozido','g',0],feijao:['Feijão cozido','g',1],frango:['Frango cozido','g',4],legumes:['Legumes variados','g',2],lentilha:['Lentilha cozida','g',1],abobora:['Abóbora','g',2],folhas:['Folhas verdes','g',2],peixe:['Filé de peixe','g',4],batata:['Batata','un.',0],massa:['Macarrão seco sem ovos','g',0],grao:['Grão-de-bico cozido','g',1],tomate:['Tomate','un.',2],limao:['Limão','un.',3],azeite:['Azeite','ml',6],mandioca:['Mandioca descascada','g',0],couve:['Couve','folha(s)',2],tofu:['Tofu','g',1],ricota:['Ricota','g',5],pera:['Pera','un.',3],maca:['Maçã','un.',3],abacate:['Abacate','un.',3],mamao:['Mamão','un.',3],granola:['Granola','g',0],carne:['Carne bovina cozida','g',4],cenoura:['Cenoura','un.',2],preto:['Feijão preto cozido','g',1],ervilha:['Ervilha cozida','g',1],fradinho:['Feijão-fradinho cozido','g',1],brocolis:['Brócolis','g',2],pasta:['Pasta de amendoim','g',6],morango:['Morango','un.',3],torrada:['Torrada','un.',0],atum:['Atum em conserva','g',4],salsa:['Mandioquinha','g',0],espinafre:['Espinafre','g',2],molho:['Molho de tomate','ml',2],integral:['Pão integral','fatia(s)',0],branco:['Queijo branco','g',5]
};
// Tempo aproximado em minutos com os componentes descritos já prontos.
const prep=[
 [12,'ovo2 pao2 fruta1','Bata os ovos e cozinhe dos dois lados até ficarem firmes. Dobre a omelete e sirva com o pão e a fruta.'],
 [5,'aveia25 banana1 iog170','Fatie a banana e misture metade dela ao iogurte. Junte a aveia e finalize com as fatias que sobraram.'],
 [20,'milho60 queijo30 fruta1','Umedeça os flocos conforme a embalagem e deixe descansar. Cozinhe no vapor e coloque o queijo por cima enquanto o cuscuz está quente.'],
 [10,'goma60 ovo2','Espalhe a goma em uma frigideira até unir os grãos. Cozinhe os ovos mexidos até ficarem firmes e recheie a tapioca.'],
 [12,'arroz120 feijao100 frango100 legumes100','Cozinhe os legumes até ficarem macios. Aqueça bem o arroz, o feijão e o frango. Monte o prato com os legumes.'],
 [25,'lentilha100 arroz120 abobora120 folhas40','Refogue a abóbora em cubos com um pouco de água. Quando amaciar, misture a lentilha e aqueça. Sirva com arroz e folhas higienizadas.'],
 [35,'peixe130 batata1 legumes120 limao0.5','Corte os legumes e a batata em pedaços pequenos. Cozinhe a batata. Tempere o peixe e asse com os legumes até estar bem cozido.'],
 [20,'massa90 grao100 tomate1 azeite5','Cozinhe o macarrão conforme a embalagem. Refogue o tomate no azeite, junte o grão-de-bico e envolva a massa nesse molho.'],
 [5,'pao2 queijo35 tomate0.5','Fatie o tomate higienizado e seque as fatias. Intercale com o queijo e feche o sanduíche.'],
 [3,'fruta1 iog170','Higienize e corte a fruta. Misture ao iogurte perto da hora de servir para preservar a textura.'],
 [8,'pao2 grao70 limao0.25 azeite5','Amasse o grão-de-bico com azeite e limão. Acrescente água aos poucos até ficar cremoso e espalhe no pão.'],
 [5,'banana1 leite200 aveia20','Bata a banana com o leite e a aveia até ficar uniforme. Para variar, use bebida vegetal fortificada.'],
 [35,'mandioca150 ovo2 couve2','Cozinhe a mandioca de mesa até amaciar e descarte a água. Refogue a couve em tiras e sirva com os ovos bem cozidos.'],
 [25,'feijao180 legumes140 pao1','Bata parte do feijão com água para fazer o caldo. Cozinhe os legumes no caldo até amaciarem e junte o restante do feijão. Sirva com pão.'],
 [15,'arroz120 tofu100 legumes120 azeite5','Seque o tofu e corte em cubos. Doure no azeite e junte os legumes picados. Cozinhe até ficarem macios e sirva com arroz quente.'],
 [8,'frango80 pao2 folhas25 tomate0.5','Desfie o frango cozido. Distribua no pão com as folhas e o tomate higienizados. Mantenha refrigerado se for levar.'],
 [5,'banana1 pao2 queijo30'],[10,'arroz120 feijao110 legumes100 ovo1'],[4,'iog170 fruta1 aveia20'],[6,'pao2 feijao70 azeite5'],
 [6,'integral2 ricota45 pera1'],[12,'aveia35 leite200 maca1'],[7,'pao2 abacate0.25 tomate0.5'],[4,'iog170 mamao0.5 granola25'],
 [25,'milho60 legumes80 ovo1'],[5,'pao2 branco40 fruta1'],[15,'arroz120 preto100 carne90 cenoura1'],[35,'frango100 mandioca150 folhas40'],
 [30,'peixe120 arroz120 feijao100 legumes90'],[15,'ovo2 legumes60 arroz120 feijao90'],[25,'batata1 lentilha120 couve2'],[12,'arroz130 ervilha60 cenoura1 feijao100'],
 [10,'fradinho100 tomate1 arroz130'],[20,'massa90 frango90 brocolis100'],[5,'maca1 pasta20'],[10,'pao2 ovo2'],
 [4,'iog170 morango6 aveia25'],[20,'milho60 banana1'],[8,'torrada3 lentilha70 azeite5'],[7,'pao2 atum75 tomate0.5'],
 [30,'salsa150 frango90 legumes100'],[12,'ovo2 espinafre60 pao2'],[35,'arroz130 feijao100 legumes150 azeite5'],[20,'massa90 molho100 lentilha90'],
 [30,'batata1 peixe130 ervilha70'],[25,'milho60 tofu100 legumes90'],[10,'pao2 ovo1 fruta1'],[12,'aveia35 leite200 fruta1'],[6,'pao2 ricota45 fruta1'],[25,'batata1 feijao120 legumes90']
];
const recipes=receitasRyota.map(([category,title,description,pref],i)=>{
 const [minutes,list,steps]=prep[i];
 const ingredients=list.split(' ').map(token=>{
   const [,code,q]=token.match(/^([a-z]+)([\d.]+)$/);
   const [name,unit,group]=grocery[code];return {title:name,unit,qty:Number(q),group};
 });
 return {id:i,title,category,pref,minutes,ingredients,steps:steps||description,groups:[...new Set(ingredients.map(x=>mealGroups[x.group]))]};
});
const refFood=[
 ['Na escola ou na rua','Uma fruta, um pão com pasta de grão-de-bico ou um sanduíche podem ser práticos. Para alimentos perecíveis, use uma bolsa térmica com gelo reutilizável.'],
 ['Antes do treino','Se bater fome, prefira algo conhecido e que caia bem, como banana com aveia ou pão com queijo. Dê tempo para se sentir confortável.'],
 ['Depois do treino','A refeição habitual pode combinar arroz, feijão, ovo ou frango e legumes. Se o jantar ainda demorar, um lanche como iogurte e fruta pode ajudar.'],
 ['Água ao longo do dia','Tenha água por perto. Faça pausas para beber, especialmente no calor. O diário soma o que você informa e não estabelece uma quantidade obrigatória.'],
 ['Trocas na cozinha','Experimente trocar arroz por batata ou cuscuz, feijão por lentilha e variar as verduras conforme a estação. As trocas são ideias culinárias e as composições nutricionais variam.'],
 ['Alergias e segurança','Confira ingredientes, rótulos e contato cruzado. Os filtros de preferência não atestam ausência de alérgenos. Lave mãos e utensílios, higienize frutas e hortaliças, separe carnes cruas e cozinhe bem ovos, aves, carnes e peixes. Refrigere sobras prontamente.'],
 ['Como usar as quantidades','Ajuste ingredientes e porções conforme a fome, o que tiver em casa e quantas pessoas vão comer. As receitas são exemplos de preparo. Para um plano individual, converse com nutricionista.']
];

// Relaciona alimentos a fontes comuns de nutrientes, sem estimar ingestão ou prescrever metas.
const nutritionSources=[
  ['Carboidratos','arroz pao integral milho aveia goma mandioca batata massa granola torrada salsa banana'],
  ['Proteínas','feijao preto fradinho ervilha lentilha grao tofu ovo frango peixe carne atum leite iog ricota branco queijo'],
  ['Fibras','aveia integral lentilha grao feijao preto fradinho ervilha couve brocolis cenoura legumes fruta mamao pera maca banana abacate abobora espinafre morango'],
  ['Gorduras insaturadas','azeite abacate pasta'],
  ['Cálcio','leite iog ricota branco queijo couve'],
  ['Ferro','carne feijao preto fradinho grao lentilha espinafre'],
  ['Vitamina C','limao morango mamao brocolis couve tomate']
].map(([nutrient,ids])=>[nutrient,ids.split(' ').map(id=>grocery[id][0])]);
function recipeGuide(r){
 const foods=r.ingredients.map(x=>x.title);
 const list=nutritionSources.map(([nutrient,options])=>[nutrient,foods.filter(f=>options.includes(f))]).filter(([,found])=>found.length);
 return `<div class="recipe-guide"><div class="eyebrow">Nutrientes nos ingredientes</div>${list.map(([n,items])=>`<p><b>${esc(n)}</b> · ${esc(items.join(', '))}</p>`).join('')}<small>Exemplos de fontes. A composição varia com a receita e o preparo.</small></div>`;
}
