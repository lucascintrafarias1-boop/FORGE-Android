// O nome do movimento também identifica registros das versões anteriores.
const movimentos = Object.create(null);
function movimento(nome, grupos, dica, unidade = 'rep.', porLado = false) {
  movimentos[nome] = { grupos: grupos.split(' · '), dica, unidade, porLado };
}
movimento('Agachamento ao banco', 'Quadríceps · Glúteos · Adutores', 'Com os pés firmes, leve o quadril para trás até tocar de leve o banco. Levante mantendo os joelhos alinhados aos pés.');
movimento('Supino máquina', 'Peito · Tríceps · Ombros', 'Regule o assento para as alças ficarem à altura do peito. Apoie os pés e controle a volta.');
movimento('Remada sentada', 'Costas · Trapézio · Bíceps · Antebraços', 'Sente com o tronco estável. Traga os cotovelos para trás sem elevar os ombros e volte devagar.');
movimento('Mesa flexora', 'Posteriores de coxa', 'Alinhe o joelho ao eixo da máquina. Dobre os joelhos sem levantar o quadril do apoio.');
movimento('Panturrilha em pé máquina', 'Panturrilhas', 'Segure o apoio, eleve os calcanhares e desça lentamente, sem dar impulso.');
movimento('Dead bug', 'Abdômen · Estabilizadores do tronco', 'Deite de costas. Estenda braço e perna opostos só até onde o tronco fique estável e alterne os lados.', 'rep.', true);
movimento('Elevação pélvica', 'Glúteos · Posteriores de coxa', 'Deite com os pés apoiados e eleve o quadril sem arquear as costas. Desça com controle.');
movimento('Puxada frontal', 'Costas · Bíceps · Antebraços', 'Apoie as coxas, mantenha o peito aberto e traga a barra à frente em direção à parte alta do peito.');
movimento('Flexão inclinada', 'Peito · Tríceps · Ombros', 'Apoie as mãos numa superfície firme e elevada. Mantenha o corpo alinhado ao aproximar o peito do apoio.');
movimento('Subida no degrau', 'Quadríceps · Glúteos · Abdutores', 'Use um degrau baixo e firme. Apoie o pé inteiro e controle a descida com um apoio próximo.', 'rep.', true);
movimento('Elevação lateral', 'Ombros', 'Com os cotovelos levemente dobrados, afaste os braços até uma altura confortável, sem embalar.');
movimento('Prancha lateral com joelhos apoiados', 'Oblíquos · Abdutores · Estabilizadores do tronco', 'Apoie o antebraço sob o ombro e os joelhos no chão. Eleve o quadril e respire normalmente.', 's', true);
movimento('Leg press', 'Quadríceps · Glúteos · Adutores', 'Apoie costas e pés por inteiro. Dobre e estenda os joelhos com controle, sem tirar o quadril do encosto.');
movimento('Remada unilateral máquina', 'Costas · Trapézio · Bíceps', 'Com o tronco apoiado, leve um cotovelo para trás sem girar a cintura. Alterne os lados.', 'rep.', true);
movimento('Desenvolvimento máquina', 'Ombros · Tríceps', 'Ajuste a altura das alças com o instrutor. Mantenha as costas apoiadas e empurre com controle.');
movimento('Rosca martelo', 'Bíceps · Antebraços', 'Mantenha os punhos neutros e dobre os cotovelos sem balançar o corpo.');
movimento('Panturrilha sentada', 'Panturrilhas', 'Com a parte da frente dos pés apoiada, levante e baixe os calcanhares de forma controlada.');
movimento('Bird dog', 'Lombar · Abdômen · Glúteos', 'Em quatro apoios, estenda braço e perna opostos sem rodar o quadril. Volte e troque de lado.', 'rep.', true);
movimento('Crucifixo inverso máquina', 'Ombros posteriores · Trapézio · Costas', 'Apoie o peito no encosto e abra os braços sem elevar os ombros.');
movimento('Cadeira extensora', 'Quadríceps', 'Alinhe o joelho ao eixo da máquina e estenda as pernas de maneira controlada.');
movimento('Tríceps na polia', 'Tríceps', 'Mantenha os cotovelos ao lado do corpo e estenda os braços sem inclinar o tronco.');
movimento('Prancha', 'Abdômen · Estabilizadores do tronco', 'Apoie os antebraços sob os ombros. Mantenha o tronco alinhado e respire normalmente.', 's');
movimento('Crucifixo máquina', 'Peito', 'Mantenha o tronco apoiado e aproxime os braços, controlando a abertura.');
movimento('Rosca direta com halteres', 'Bíceps · Antebraços', 'Mantenha os cotovelos ao lado do corpo ao dobrar os braços. Desça sem impulso.');
movimento('Supino inclinado máquina', 'Peito · Ombros · Tríceps', 'Ajuste o banco para alcançar as alças sem elevar os ombros. Mantenha os pés apoiados.');
movimento('Tríceps corda', 'Tríceps', 'Estenda os cotovelos mantendo os braços próximos ao tronco. Controle o retorno.');
movimento('Puxada neutra', 'Costas · Bíceps', 'Mantenha os punhos alinhados e aproxime os cotovelos do corpo sem balançar.');
movimento('Cadeira flexora', 'Posteriores de coxa', 'Ajuste o encosto e o rolo. Flexione os joelhos sem tirar o quadril do banco.');
movimento('Abdução de quadril deitado', 'Abdutores · Glúteos', 'Deite de lado com o quadril alinhado e eleve a perna de cima sem girar o tronco.', 'rep.', true);

const fichas = [
  ['A', 'Agachamento ao banco', 'Supino máquina', 'Remada sentada', 'Mesa flexora', 'Panturrilha em pé máquina', 'Dead bug'],
  ['B', 'Elevação pélvica', 'Puxada frontal', 'Flexão inclinada', 'Subida no degrau', 'Elevação lateral', 'Prancha lateral com joelhos apoiados'],
  ['C', 'Leg press', 'Remada unilateral máquina', 'Desenvolvimento máquina', 'Crucifixo inverso máquina', 'Rosca martelo', 'Panturrilha sentada', 'Bird dog']
];
const nomesFichas = ['Força e controle', 'Apoio e estabilidade', 'Força e equilíbrio'];
const anteriores = [
  [['A','Supino máquina','Crucifixo máquina','Desenvolvimento máquina','Elevação lateral','Tríceps na polia'],['B','Puxada frontal','Remada sentada','Crucifixo inverso máquina','Rosca direta com halteres','Rosca martelo'],['C','Leg press','Cadeira extensora','Mesa flexora','Elevação pélvica','Panturrilha sentada']],
  [['A','Supino máquina','Puxada frontal','Remada sentada','Desenvolvimento máquina','Rosca direta com halteres','Tríceps na polia'],['B','Leg press','Cadeira extensora','Mesa flexora','Elevação pélvica','Panturrilha sentada','Prancha']]
];
const habitos = ['Reservar tempo para dormir', 'Fazer refeições regulares', 'Ter água por perto', 'Reservar tempo para descansar', 'Perceber como o corpo se sente'];
const refeicoes = ['Café da manhã', 'Almoço', 'Lanche', 'Jantar', 'Outra refeição'];
const ideias = [
  ['Cuscuz com ovo e mamão', 'Troque o cuscuz por pão ou tapioca e use a fruta da estação.'],
  ['Arroz, feijão, abóbora e frango', 'Lentilha pode entrar no lugar do feijão. Ovo ou tofu são opções para variar o frango.'],
  ['Iogurte com banana e aveia', 'Outra ideia para levar é um sanduíche com queijo ou pasta de grão-de-bico e uma fruta.'],
  ['Mandioca, lentilha, ovo e couve', 'Use os legumes disponíveis ou aproveite as preparações do almoço.'],
  ['Pão com pasta de feijão e tomate', 'Combine preparações que você goste conforme a fome e os costumes de casa.']
];


/* Modelos originais inspirados na divisão por padrões de movimento:
   PureGym (guia PPL), Tua Saúde (opções de academia) e ACE (split routines).
   Frequência, supervisão e recuperação adaptadas às orientações AAP e AOSSM. */
movimento('Supino com halteres no chão', 'Peito · Tríceps · Ombros', 'Use halteres leves com orientação. Deite com os pés apoiados, cotovelos confortáveis e controle a descida até o chão.');
movimento('Remada com halter apoiada', 'Costas · Trapézio · Bíceps · Antebraços', 'Apoie uma mão em um banco firme, mantenha o tronco estável e leve o cotovelo para trás.', 'rep.', true);
movimento('Crucifixo inverso com halteres', 'Ombros posteriores · Trapézio · Costas', 'Use carga leve, mantenha o tronco estável e abra os braços sem elevar os ombros.');
movimento('Rosca com elástico', 'Bíceps · Antebraços', 'Com elástico em bom estado sob os pés, dobre os cotovelos devagar e controle a volta.');
movimento('Remada com elástico', 'Costas · Trapézio · Bíceps · Antebraços', 'Sente com o tronco estável e use um elástico em bom estado, adequadamente fixado com orientação. Puxe com controle.');
movimento('Panturrilha em pé com apoio', 'Panturrilhas', 'Segure um apoio firme, eleve os calcanhares devagar e volte ao chão.');
movimento('Ponte com calcanhares apoiados', 'Posteriores de coxa · Glúteos', 'Deite de costas com os calcanhares no chão. Eleve o quadril confortavelmente, sem arquear a lombar.');
movimento('Desenvolvimento com halteres sentado', 'Ombros · Tríceps', 'Com encosto e pés apoiados, use halteres leves e eleve os braços dentro de uma amplitude confortável.');
movimento('Flexão na parede', 'Peito · Tríceps · Ombros', 'Apoie as mãos na parede firme, flexione os cotovelos e retorne sem perder o alinhamento.');
movimento('Elevação lateral na polia', 'Ombros', 'Ajuste a polia com o instrutor, use resistência confortável e eleve o braço sem balançar.', 'rep.', true);
movimento('Remada baixa na polia', 'Costas · Trapézio · Bíceps · Antebraços', 'Com pés apoiados, mantenha o tronco estável e aproxime os cotovelos do corpo.');
movimento('Rosca na polia', 'Bíceps · Antebraços', 'Mantenha os cotovelos próximos ao tronco e controle o retorno.');
movimento('Cadeira abdutora', 'Abdutores · Glúteos', 'Regule o assento e abra as pernas dentro de uma amplitude confortável, sem impulso.');
const pplPadrao = [
  ['Push','Supino inclinado máquina','Supino máquina','Desenvolvimento máquina','Elevação lateral','Tríceps na polia','Tríceps acima da cabeça na polia'],
  ['Pull','Puxada frontal','Remada sentada','Crucifixo inverso máquina','Rosca direta com halteres','Rosca martelo','Bird dog'],
  ['Legs','Leg press','Cadeira flexora','Elevação pélvica máquina','Panturrilha em pé máquina','Cadeira abdutora','Dead bug']
];
const modelosTreino = [
  {id:'ppl-completo',nome:'PPL completo · Academia',descricao:'Modelo padrão: empurrar, puxar e pernas, com opções de substituição para as regiões musculares.',plan:pplPadrao},
  {id:'full',nome:'Corpo inteiro · Academia',descricao:'As três fichas originais de força, controle e equilíbrio na academia.',plan:fichas,names:nomesFichas},
  {id:'ppl-maquinas',nome:'PPL · Máquinas',descricao:'Academia: movimentos guiados e apoio para aprender a técnica.',plan:[
    ['Push','Supino máquina','Supino inclinado máquina','Desenvolvimento máquina','Elevação lateral','Tríceps na polia'],
    ['Pull','Puxada frontal','Remada sentada','Crucifixo inverso máquina','Rosca martelo','Bird dog'],
    ['Legs','Leg press','Mesa flexora','Elevação pélvica','Panturrilha sentada','Dead bug','Cadeira abdutora']
  ]},
  {id:'ppl-misto',nome:'PPL · Máquinas e halteres',descricao:'Academia: combina aparelhos, bancos e halteres.',plan:[
    ['Push','Supino inclinado máquina','Supino reto com halteres','Elevação lateral','Tríceps corda','Desenvolvimento com halteres sentado'],
    ['Pull','Puxada neutra','Remada com halter apoiada','Crucifixo inverso máquina','Rosca direta com halteres','Bird dog'],
    ['Legs','Agachamento ao banco','Cadeira flexora','Subida no degrau','Panturrilha em pé máquina','Prancha lateral com joelhos apoiados']
  ]},
  {id:'ppl-polias',nome:'PPL · Polias e aparelhos',descricao:'Academia: exercícios em cabos, aparelhos e banco de apoio.',plan:[
    ['Push','Crucifixo máquina','Supino inclinado máquina','Elevação lateral na polia','Tríceps corda','Desenvolvimento máquina'],
    ['Pull','Puxada neutra','Remada baixa na polia','Crucifixo inverso máquina','Rosca na polia','Bird dog'],
    ['Legs','Leg press','Cadeira flexora','Cadeira abdutora','Panturrilha em pé máquina','Prancha']
  ]}
];
const nomesPPL = ['Peito, ombros e tríceps','Costas, bíceps e estabilização','Pernas, glúteos e core'];


/* Atlas anatômico: regiões e ênfases, não isolamento. */
const atlas = {
 'Peito':'Peitoral maior: porções clavicular e esternocostal (inclui fibras inferiores).',
 'Ombros':'Deltoide anterior, lateral e posterior; manguito rotador: supraespinal, infraespinal, redondo menor e subescapular.',
 'Ombros posteriores':'Deltoide posterior; estabilizadores escapulares.',
 'Tríceps':'Cabeças longa, lateral e medial trabalham juntas na extensão do cotovelo.',
 'Bíceps':'Cabeças longa e curta; braquial e braquiorradial auxiliam a flexão.',
 'Costas':'Latíssimo do dorso, redondo maior, romboides e musculatura escapular.',
 'Trapézio':'Porções superior, média e inferior.',
 'Antebraços':'Flexores e extensores do punho e dedos, pronadores e supinadores.',
 'Quadríceps':'Reto femoral, vastos medial, lateral e intermédio.',
 'Posteriores de coxa':'Bíceps femoral (cabeças longa e curta), semitendíneo e semimembranáceo.',
 'Glúteos':'Glúteos máximo, médio e mínimo.',
 'Adutores':'Adutores longo, curto e magno, grácil e pectíneo.',
 'Abdutores':'Glúteos médio e mínimo; tensor da fáscia lata.',
 'Panturrilhas':'Gastrocnêmio (cabeças medial e lateral) e sóleo.',
 'Abdômen':'Reto abdominal, transverso e oblíquos; estabilização do tronco.',
 'Oblíquos':'Oblíquos interno e externo.',
 'Lombar':'Eretores da espinha e multífidos.',
 'Estabilizadores do tronco':'Abdômen, diafragma, multífidos e musculatura profunda.',
 'Manguito rotador':'Supraespinal, infraespinal, redondo menor e subescapular.',
 'Tibial anterior':'Dorsiflexores do tornozelo.'
};
const extrasAcademia = [
 ['Supino reto com halteres','Peito · Tríceps · Ombros','Banco e halteres','Peitoral esternocostal; os demais feixes também participam.'],
 ['Supino inclinado com halteres','Peito · Tríceps · Ombros','Banco e halteres','Ênfase clavicular do peitoral e deltoide anterior.'],
 ['Supino declinado máquina','Peito · Tríceps','Máquina','Ênfase nas fibras esternocostais inferiores.'],
 ['Crucifixo na polia','Peito · Ombros','Polia','Adução horizontal; peitoral maior.'],
 ['Elevação frontal com halteres','Ombros','Halteres','Deltoide anterior.'],
 ['Face pull na polia','Ombros posteriores · Trapézio · Manguito rotador','Polia','Deltoide posterior e controle escapular.'],
 ['Rotação externa na polia leve','Manguito rotador','Polia','Infraespinal e redondo menor; orientação individual.'],
 ['Rotação interna na polia leve','Manguito rotador','Polia','Subescapular; orientação individual.'],
 ['Tríceps acima da cabeça na polia','Tríceps','Polia','Cabeça longa em posição alongada; todas as cabeças participam.'],
 ['Tríceps unilateral na polia','Tríceps','Polia','Extensão de cotovelo; cabeças longa, lateral e medial.'],
 ['Rosca Scott máquina','Bíceps · Antebraços','Máquina','Flexores do cotovelo; ambas as cabeças do bíceps.'],
 ['Rosca inclinada com halteres','Bíceps · Antebraços','Banco e halteres','Bíceps em posição alongada; ambas as cabeças.'],
 ['Rosca inversa na polia','Antebraços · Bíceps','Polia','Braquiorradial e flexores do cotovelo.'],
 ['Flexão de punho com halter','Antebraços','Halteres','Flexores do punho.'],
 ['Extensão de punho com halter','Antebraços','Halteres','Extensores do punho.'],
 ['Remada alta com apoio no peito','Costas · Trapézio · Ombros posteriores','Máquina','Romboides, trapézio médio e deltoide posterior.'],
 ['Pullover na máquina','Costas','Máquina','Latíssimo e redondo maior.'],
 ['Encolhimento com halteres','Trapézio','Halteres','Trapézio superior.'],
 ['Elevação em Y no banco inclinado','Trapézio · Ombros','Banco','Controle escapular, trapézio inferior.'],
 ['Extensão lombar máquina','Lombar · Glúteos','Máquina','Eretores da espinha; amplitude orientada.'],
 ['Hack squat máquina','Quadríceps · Glúteos · Adutores','Máquina','Extensores do joelho e quadril.'],
 ['Cadeira adutora','Adutores','Máquina','Adutores do quadril.'],
 ['Elevação pélvica máquina','Glúteos · Posteriores de coxa','Máquina','Glúteo máximo e extensão do quadril.'],
 ['Extensão de quadril na polia','Glúteos · Posteriores de coxa','Polia','Glúteo máximo; estabilização do quadril.'],
 ['Abdução de quadril na polia','Abdutores · Glúteos','Polia','Glúteos médio e mínimo.'],
 ['Flexora unilateral máquina','Posteriores de coxa','Máquina','Flexores do joelho, incluindo bíceps femoral de cabeça curta.'],
 ['Elevação de ponta dos pés com apoio','Tibial anterior','Apoio firme','Dorsiflexão do tornozelo.'],
 ['Abdominal máquina','Abdômen','Máquina','Reto abdominal; controle da amplitude.'],
 ['Pallof press na polia','Oblíquos · Estabilizadores do tronco','Polia','Resistência à rotação; controle do tronco.'],
 ['Rotação de tronco controlada na polia','Oblíquos','Polia','Controle rotacional; orientação do instrutor.']
];
for (const [n,g,e,em] of extrasAcademia) {
  movimento(n,g,'Peça ao instrutor para ajustar o equipamento e demonstrar o movimento. Use amplitude e resistência confortáveis, sem dor.');
  movimentos[n].equipamento=e; movimentos[n].enfase=em;
}
const enfasesExistentes = {
 'Supino máquina':'Peitoral esternocostal, deltoide anterior e tríceps.',
 'Supino inclinado máquina':'Porção clavicular do peitoral; deltoide anterior.',
 'Desenvolvimento máquina':'Deltoides anterior e lateral; tríceps.',
 'Elevação lateral':'Deltoide lateral.', 'Elevação lateral na polia':'Deltoide lateral.',
 'Crucifixo inverso máquina':'Deltoide posterior, romboides e trapézio médio.',
 'Remada sentada':'Latíssimo, romboides e trapézio médio.',
 'Puxada frontal':'Latíssimo e redondo maior; flexores do cotovelo.',
 'Rosca martelo':'Braquial, braquiorradial e bíceps.',
 'Tríceps corda':'Cabeças longa, lateral e medial; não isola uma cabeça.',
 'Tríceps na polia':'Todas as cabeças do tríceps.',
 'Leg press':'Vastos e reto femoral, glúteo máximo e adutores.',
 'Cadeira extensora':'Quatro porções do quadríceps.',
 'Mesa flexora':'Bíceps femoral, semitendíneo e semimembranáceo.',
 'Cadeira flexora':'Flexores do joelho, incluindo as duas cabeças do bíceps femoral.',
 'Panturrilha sentada':'Ênfase no sóleo.',
 'Panturrilha em pé máquina':'Gastrocnêmio medial e lateral, além do sóleo.',
 'Cadeira abdutora':'Glúteos médio e mínimo; tensor da fáscia lata.'
};
for(const [n,v] of Object.entries(enfasesExistentes)) movimentos[n].enfase=v;
function equipamento(n) {
 if(movimentos[n].equipamento) return movimentos[n].equipamento;
 if(/polia|puxada|corda/.test(n.toLowerCase()))return 'Polia';
 if(/máquina|cadeira|mesa flexora|leg press|remada sentada|panturrilha sentada/.test(n.toLowerCase()))return 'Máquina';
 if(/halter|rosca martelo|elevação lateral/.test(n.toLowerCase()))return 'Halteres';
 if(/elástico/.test(n.toLowerCase()))return 'Elástico';
 return 'Banco, colchonete ou apoio';
}
const complementosPPL = [
 ['Supino inclinado máquina','Supino declinado máquina','Tríceps acima da cabeça na polia','Rotação externa na polia leve','Rotação interna na polia leve'],
 ['Face pull na polia','Encolhimento com halteres','Elevação em Y no banco inclinado','Rosca Scott máquina','Rosca inclinada com halteres','Flexão de punho com halter','Extensão de punho com halter','Pallof press na polia'],
 ['Cadeira extensora','Cadeira adutora','Cadeira abdutora','Panturrilha sentada','Panturrilha em pé máquina','Elevação de ponta dos pés com apoio','Elevação pélvica máquina','Prancha lateral com joelhos apoiados']
];
const alimentosRyota = [
 ['Carboidratos','Arroz, aveia, milho, pão, mandioca, batata, frutas','Fornecem energia para o dia e a atividade.'],
 ['Proteínas','Feijão, lentilha, grão-de-bico, ovo, peixe, frango, tofu, leite e iogurte','Participam do crescimento e da manutenção dos tecidos.'],
 ['Gorduras','Azeite, abacate, sementes, amendoim e castanhas','Ajudam na absorção de vitaminas e fornecem energia.'],
 ['Fibras','Feijão, frutas, legumes, verduras e cereais integrais','Ajudam no funcionamento intestinal.'],
 ['Ferro','Feijões, lentilhas, carnes e verduras verde-escuras','Importante para o transporte de oxigênio. Frutas com vitamina C acompanham bem as fontes vegetais.'],
 ['Cálcio','Leite, iogurte, queijo, tofu com cálcio e alimentos fortificados','Importante para ossos e dentes em crescimento.'],
 ['Vitaminas e minerais','Frutas, verduras, legumes, leguminosas e alimentos variados','Participam de muitas funções do organismo.'],
 ['Hidratação','Água, frutas e refeições habituais','Tenha água disponível e faça pausas para beber.']
];
const receitasRyota = [
 ['Café da manhã','Omelete e pão','Prepare o ovo em frigideira; sirva com pão e uma fruta.','Sem carne'],
 ['Café da manhã','Aveia com banana e iogurte','Misture aveia, banana e iogurte natural; use canela se gostar.','Sem carne'],
 ['Café da manhã','Cuscuz com queijo e fruta','Prepare o cuscuz no vapor e acompanhe com queijo e fruta.','Sem carne'],
 ['Café da manhã','Tapioca com ovo','Prepare a tapioca na frigideira e recheie com ovo mexido.','Sem carne'],
 ['Almoço','Arroz, feijão e frango','Sirva arroz, feijão, frango bem cozido e legumes variados.','Com carne'],
 ['Almoço','Lentilha com arroz e abóbora','Cozinhe lentilha e abóbora; sirva com arroz e folhas.','Vegetal'],
 ['Almoço','Peixe com batata e legumes','Asse o peixe até cozinhar completamente; acompanhe batata e legumes.','Com carne'],
 ['Almoço','Macarrão com grão-de-bico','Misture massa cozida, tomate, grão-de-bico e temperos.','Vegetal'],
 ['Lanche','Sanduíche de queijo e tomate','Monte com pão, queijo e tomate higienizado.','Sem carne'],
 ['Lanche','Fruta com iogurte','Combine fruta da estação e iogurte.','Sem carne'],
 ['Lanche','Pão com pasta de grão-de-bico','Amasse grão-de-bico cozido com limão e azeite; sirva no pão.','Vegetal'],
 ['Lanche','Vitamina de banana','Bata banana com leite ou bebida vegetal fortificada e aveia.','Sem carne'],
 ['Jantar','Mandioca com ovo e couve','Cozinhe a mandioca até ficar macia; sirva com ovo e couve refogada.','Sem carne'],
 ['Jantar','Sopa de feijão e legumes','Cozinhe os legumes com feijão e temperos; sirva com pão se desejar.','Vegetal'],
 ['Jantar','Arroz com tofu e vegetais','Doure o tofu, acrescente vegetais e sirva com arroz.','Vegetal'],
 ['Jantar','Sanduíche de frango','Use frango cozido desfiado, pão e vegetais higienizados.','Com carne'],
 ['Antes/depois do treino','Banana e pão com queijo','Opção familiar para encaixar na rotina conforme fome e tolerância.','Sem carne'],
 ['Antes/depois do treino','Refeição de arroz e feijão','A refeição habitual pode incluir legumes e ovo ou outra proteína.','Sem carne'],
 ['Antes/depois do treino','Iogurte, fruta e aveia','Misture os ingredientes e consuma conforme sua rotina.','Sem carne'],
 ['Antes/depois do treino','Pão com pasta de feijão','Amasse feijão cozido, tempere e sirva com pão.','Vegetal']
];


/* Conteúdo original offline: opções para consulta, não volume adicional de treino. */
const movimentos74 = [
 ['Supino horizontal convergente','Peito · Tríceps · Ombros','Máquina','Peitoral maior','Ajuste o banco com o instrutor; aproxime as alças e controle o retorno.'],
 ['Supino inclinado convergente','Peito · Ombros · Tríceps','Máquina','Porção clavicular','Apoie as costas e mantenha os pés firmes durante o movimento.'],
 ['Crucifixo unilateral na polia','Peito · Ombros','Polia','Adução do braço','Mantenha postura estável e movimento confortável; alterne os lados.'],
 ['Elevação lateral máquina','Ombros','Máquina','Deltoide lateral','Ajuste a altura do apoio e eleve os braços sem impulso.'],
 ['Desenvolvimento convergente','Ombros · Tríceps','Máquina','Deltoide anterior e lateral','Ajuste o encosto e mova as alças dentro da amplitude confortável.'],
 ['Tríceps máquina sentada','Tríceps','Máquina','Extensão do cotovelo','Mantenha os braços apoiados conforme o equipamento.'],
 ['Tríceps com barra V na polia','Tríceps','Polia','Todas as cabeças do tríceps','Mantenha cotovelos junto ao tronco e controle a volta.'],
 ['Remada articulada com apoio','Costas · Trapézio · Bíceps','Máquina','Romboides e dorsais','Mantenha o peito apoiado e evite elevar os ombros.'],
 ['Puxada unilateral na polia','Costas · Bíceps','Polia','Latíssimo e redondo maior','Ajuste o assento e puxe o cotovelo sem inclinar o tronco.'],
 ['Remada baixa pegada neutra','Costas · Trapézio · Bíceps','Polia','Dorsais e musculatura escapular','Use apoio firme para os pés e mantenha o tronco estável.'],
 ['Remada aberta máquina','Costas · Trapézio · Ombros posteriores','Máquina','Trapézio médio e deltoide posterior','Regule o apoio de peito; não force os ombros para trás.'],
 ['Rosca alternada sentado','Bíceps · Antebraços','Halteres','Flexores do cotovelo','Mantenha costas apoiadas e alterne os braços sem impulso.'],
 ['Rosca martelo na corda','Bíceps · Antebraços','Polia','Braquial e braquiorradial','Mantenha punhos neutros e cotovelos próximos ao corpo.'],
 ['Rosca Scott na polia','Bíceps · Antebraços','Polia','Flexores do cotovelo','Peça ajuste do banco; controle o retorno sem forçar a extensão.'],
 ['Leg press horizontal','Quadríceps · Glúteos · Adutores','Máquina','Extensores do joelho e quadril','Mantenha costas e pés apoiados; use amplitude orientada.'],
 ['Flexora em pé máquina','Posteriores de coxa','Máquina','Flexores do joelho','Regule o apoio, mantenha o quadril estável e alterne as pernas.'],
 ['Extensora unilateral','Quadríceps','Máquina','Quatro porções do quadríceps','Alinhe o joelho ao eixo e alterne as pernas com controle.'],
 ['Abdução de quadril máquina','Glúteos · Abdutores','Máquina','Glúteos médio e mínimo','Mantenha o tronco apoiado e mova as pernas sem impulso.'],
 ['Panturrilha no leg press','Panturrilhas','Máquina','Gastrocnêmio e sóleo','Faça apenas com equipamento apropriado e ajuste supervisionado pelo instrutor.'],
 ['Equilíbrio com apoio no solo','Estabilizadores do tronco · Glúteos','Apoio firme','Controle postural','Perto de um apoio firme, transfira o peso entre os pés de forma confortável.'],
 ['Abdominal reverso no colchonete','Abdômen','Colchonete','Reto abdominal','Deite e mova o quadril de forma controlada, respirando normalmente.'],
 ['Pallof press sentado','Oblíquos · Estabilizadores do tronco','Polia','Controle de rotação','Com orientação, mantenha tronco estável e resistência confortável.']
];
for(const [n,g,e,em,d] of movimentos74){movimento(n,g,d); movimentos[n].equipamento=e;movimentos[n].enfase=em;}
receitasRyota.push(
 ['Café da manhã','Pão integral com ricota e pera','Monte o pão com ricota e acompanhe com pera higienizada.','Sem carne'],
 ['Café da manhã','Mingau de aveia com maçã','Cozinhe aveia com leite ou bebida vegetal fortificada e misture maçã.','Sem carne'],
 ['Café da manhã','Pão com abacate e tomate','Amasse abacate e coloque no pão com tomate higienizado.','Vegetal'],
 ['Café da manhã','Iogurte com mamão e granola','Combine iogurte, mamão e granola que você goste.','Sem carne'],
 ['Café da manhã','Cuscuz com legumes e ovo','Sirva cuscuz com legumes refogados e ovo bem cozido.','Sem carne'],
 ['Café da manhã','Sanduíche de queijo branco','Recheie o pão com queijo branco e acompanhe com fruta.','Sem carne'],
 ['Almoço','Arroz, feijão preto e carne com cenoura','Combine arroz e feijão com carne bem cozida e cenoura.','Com carne'],
 ['Almoço','Frango com mandioca e salada','Cozinhe bem o frango e a mandioca; sirva com folhas higienizadas.','Com carne'],
 ['Almoço','Peixe com arroz e feijão','Prepare o peixe até cozinhar completamente e acompanhe legumes.','Com carne'],
 ['Almoço','Omelete com arroz e feijão','Prepare omelete com legumes e sirva com arroz e feijão.','Sem carne'],
 ['Almoço','Batata com lentilha e couve','Cozinhe batata e lentilha; acompanhe couve refogada.','Vegetal'],
 ['Almoço','Arroz com ervilha e cenoura','Misture arroz, ervilha cozida e cenoura; complete com feijão ou tofu.','Vegetal'],
 ['Almoço','Feijão-fradinho com tomate e arroz','Misture feijão-fradinho cozido com tomate, temperos e arroz.','Vegetal'],
 ['Almoço','Macarrão com frango e brócolis','Combine macarrão com frango cozido e brócolis.','Com carne'],
 ['Lanche','Maçã com pasta de amendoim','Sirva maçã higienizada com pasta de amendoim, se tolerada.','Vegetal'],
 ['Lanche','Pão com ovo mexido','Prepare ovo bem cozido e sirva no pão.','Sem carne'],
 ['Lanche','Iogurte com morango e aveia','Misture iogurte, morangos higienizados e aveia.','Sem carne'],
 ['Lanche','Cuscuz com banana','Prepare cuscuz e sirva com banana e acompanhamentos de preferência.','Vegetal'],
 ['Lanche','Torrada com pasta de lentilha','Amasse lentilha cozida com temperos e sirva sobre torrada.','Vegetal'],
 ['Lanche','Sanduíche de atum e tomate','Use atum conservado de acordo com o rótulo e tomate higienizado.','Com carne'],
 ['Jantar','Sopa de mandioquinha e frango','Cozinhe mandioquinha, legumes e frango até ficarem macios.','Com carne'],
 ['Jantar','Omelete com espinafre e pão','Cozinhe bem os ovos com espinafre higienizado.','Sem carne'],
 ['Jantar','Arroz, feijão e legumes assados','Sirva legumes variados com arroz e feijão.','Vegetal'],
 ['Jantar','Macarrão ao molho de tomate e lentilha','Misture macarrão cozido com molho e lentilha.','Vegetal'],
 ['Jantar','Batata com peixe e ervilhas','Cozinhe batata e ervilha; prepare o peixe completamente.','Com carne'],
 ['Jantar','Cuscuz com tofu e legumes','Prepare cuscuz e acompanhe tofu e legumes refogados.','Vegetal'],
 ['Antes/depois do treino','Pão com ovo e fruta','Uma combinação familiar para encaixar na rotina conforme a fome.','Sem carne'],
 ['Antes/depois do treino','Mingau de aveia','Prepare com leite ou bebida vegetal fortificada e fruta de preferência.','Sem carne'],
 ['Antes/depois do treino','Sanduíche de ricota','Monte o pão com ricota e acompanhe fruta ou água conforme desejar.','Sem carne'],
 ['Antes/depois do treino','Batata e feijão','A refeição habitual com batata, feijão e legumes também é uma opção.','Vegetal']
);
const guiasRyota = [
 ['Academia','Como ajustar um aparelho','Peça ao instrutor que demonstre regulagem de assento, encosto e apoios. Antes de iniciar, confirme que a posição é confortável e o equipamento está estável.'],
 ['Academia','Escolha entre máquinas, cabos e halteres','Máquinas orientam o trajeto; cabos e halteres oferecem outras possibilidades. Nenhum equipamento é obrigatório. Escolha uma alternativa que você consiga controlar com orientação.'],
 ['Academia','Substituir exercícios','Compare grupo muscular e padrão de movimento. Use alternativas em vez de adicionar todos os exercícios disponíveis à sessão.'],
 ['Academia','Séries, repetições e descanso','Uma série é um conjunto de repetições. A ficha pode registrar o que foi feito, sem obrigar aumento de carga ou repetição. Descanse quando precisar.'],
 ['Academia','Diferença entre Push, Pull e Legs','Push reúne movimentos de empurrar; Pull reúne movimentos de puxar; Legs organiza movimentos de pernas e quadril. Estabilização pode aparecer em qualquer ficha.'],
 ['Academia','Técnica e desconforto','Não continue um movimento que provoque dor. Informe o instrutor e procure avaliação de saúde se o desconforto persistir.'],
 ['Recuperação','Sono e descanso','Sono regular e intervalos entre sessões são importantes. A rotina de treino deve permitir escola, lazer e descanso.'],
 ['Recuperação','Retornar depois de uma pausa','Não é necessário compensar dias perdidos. Retome de forma gradual com orientação e respeite como você está se sentindo.'],
 ['Recuperação','Hidratação no cotidiano','Tenha água disponível e faça pausas para beber, especialmente em ambientes quentes.'],
 ['Alimentação','Variedade e refeições regulares','Combine alimentos de grupos diferentes conforme disponibilidade, fome, costumes e preferências. Não há necessidade de um cardápio rígido.'],
 ['Alimentação','Alimentos antes e depois de atividades','Refeições habituais e lanches familiares podem fazer parte da rotina. Escolha opções bem toleradas; não existe uma receita obrigatória.'],
 ['Alimentação','Alergias e intolerâncias','Leia rótulos e adapte ingredientes conforme necessidades individuais. Em caso de alergia, siga a orientação de saúde e evite contaminação cruzada.'],
 ['Alimentação','Compras e aproveitamento','Planeje compras considerando alimentos da estação, feijões, cereais e preparações disponíveis. Aproveite sobras com conservação adequada.'],
 ['Alimentação','Segurança na cozinha','Lave mãos e utensílios, separe alimentos crus dos prontos e cozinhe completamente carnes e ovos. Refrigere as sobras prontamente.'],
 ['Aplicativo','Dados offline','Os registros ficam no armazenamento local. Use Ajustes para exportar um backup antes de trocar de aparelho ou desinstalar.'],
 ['Aplicativo','Monte e revise sua ficha','Use a biblioteca para escolher movimentos, dê nome às fichas e salve uma cópia. Revise com um instrutor antes de aplicar.']
];
