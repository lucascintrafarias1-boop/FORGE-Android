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
const modelosTreino = [
  {id:'full',nome:'Corpo inteiro · Academia',descricao:'As três fichas originais de força, controle e equilíbrio na academia.',plan:fichas,names:nomesFichas},
  {id:'ppl-maquinas',nome:'PPL · Máquinas',descricao:'Academia: movimentos guiados e apoio para aprender a técnica.',plan:[
    ['Push','Supino máquina','Desenvolvimento máquina','Elevação lateral','Tríceps na polia'],
    ['Pull','Puxada frontal','Remada sentada','Crucifixo inverso máquina','Rosca martelo','Bird dog'],
    ['Legs','Leg press','Mesa flexora','Elevação pélvica','Panturrilha sentada','Dead bug']
  ]},
  {id:'ppl-misto',nome:'PPL · Máquinas e halteres',descricao:'Academia: combina aparelhos, bancos e halteres.',plan:[
    ['Push','Supino inclinado máquina','Flexão inclinada','Elevação lateral','Tríceps corda'],
    ['Pull','Puxada neutra','Remada com halter apoiada','Crucifixo inverso máquina','Rosca direta com halteres','Bird dog'],
    ['Legs','Agachamento ao banco','Cadeira flexora','Subida no degrau','Panturrilha em pé máquina','Prancha lateral com joelhos apoiados']
  ]},
  {id:'ppl-polias',nome:'PPL · Polias e aparelhos',descricao:'Academia: exercícios em cabos, aparelhos e banco de apoio.',plan:[
    ['Push','Crucifixo máquina','Supino inclinado máquina','Elevação lateral na polia','Tríceps corda'],
    ['Pull','Puxada neutra','Remada baixa na polia','Crucifixo inverso máquina','Rosca na polia','Bird dog'],
    ['Legs','Leg press','Cadeira flexora','Cadeira abdutora','Panturrilha em pé máquina','Prancha']
  ]}
];
const nomesPPL = ['Peito, ombros e tríceps','Costas, bíceps e estabilização','Pernas, glúteos e core'];
