# Ryota Workout 9.1

Aplicativo Android em português do Brasil, projetado para funcionar sem internet. Os dados ficam no próprio aparelho. A compilação usa Gradle 8.9, JDK 17 e Android SDK 35. Android 6 ou posterior com WebView atualizado.

## Instalação e migração

O pacote de teste da versão 9.1 usa o identificador `br.com.forge.training.ryota91`. O Android pode mantê-lo junto da versão anterior, pois os builds automáticos usam assinaturas de depuração diferentes. Na versão antiga, abra **Ajustes → Backup → Exportar JSON**. Abra o Ryota Workout 9.1 e escolha **Ajustes → Backup → Importar arquivo JSON**. A importação substitui os dados locais após confirmação. Confira seu histórico antes de remover o app antigo. O JSON contém dados pessoais em texto, guarde-o em um local privado. Vídeos pessoais são selecionados novamente no Android.

## Uso

- Em **Treino**, escolha A (Push), B (Pull) ou C (Legs). As fichas de Push e Pull têm 3 exercícios para o grupo grande e 2 para cada grupo pequeno. Legs tem 3 de quadríceps, 3 de posteriores e glúteos e 2 de panturrilha. O PPL padrão alterna entre duas variações de cada ficha. Concluir uma ficha avança o ciclo. As outras divisões são fixas. **Trocar** vale para aquela sessão. O montador edita fichas fixas.
- **Adicionar série** cria quantas linhas forem necessárias, com carga e repetições ou segundos independentes. Só os campos preenchidos vão para os registros. O app guarda o rascunho. Use o relógio de sessão se quiser registrar a duração.
- **Como fazer** mostra região muscular, técnica e, nos movimentos com demonstração, vídeo offline com reprodução lenta. Todas as posições dos modelos PPL da versão 9 e suas trocas rápidas têm vídeo. Outros movimentos da biblioteca podem ter apenas instruções.
- **Evolução** traz séries, carga por exercício, volume informado e histórico de sono e bem-estar. O peso corporal é opcional. Os gráficos usam um ponto por registro. Os dados de halteres e exercícios unilaterais seguem os valores digitados, sem dobrar as cargas.
- Em **Nutrição**, ajuste porções de preparo, favorite receitas, planeje a semana e some os ingredientes à lista de compras. Refeições planejadas só entram no diário quando confirmadas. Quantidades de receita são culinárias. Ajuste aos seus gostos, alergias e fome.
- O treino é um modelo geral. Use cargas confortáveis e técnica supervisionada. Alterne dias de treino e recuperação. Pare em caso de dor e peça orientação.

## Compilar e testar

Execute no diretório do projeto em uma máquina com JDK, SDK, Gradle, Python 3 e Chrome.

```sh
python3 scripts/prepare_media.py
gradle assembleDebug
python3 -m pip install playwright==1.55.0
python3 tests/fluxos.py
```

O GitHub Actions gera o APK de teste, verifica a assinatura e executa os testes de integração. A versão de produção exigiria uma chave de assinatura estável e privada.

Os 21 clipes de Workout Free Videos, versão 2.0.0, usam licença [CC0](https://github.com/namnq/workout-free-videos/tree/v2.0.0). O script confere os arquivos com os hashes da distribuição. Os 29 diagramas em vídeo do Ryota já acompanham o código. Para reconstruí-los, remova os respectivos MP4 de `app/src/main/assets/aulas` e execute `python3 scripts/diagramas.py` com Pillow, FFmpeg com libx264 e DejaVu Sans Bold. Fontes Inter e Barlow Condensed em subconjuntos com licenças SIL OFL na pasta fontes.

## Referências

- [American Academy of Pediatrics, Resistance Training for Children and Adolescents (2020)](https://doi.org/10.1542/peds.2020-1011) para técnica, supervisão, recuperação e séries introdutórias. A organização PPL é uma adaptação do aplicativo.
- [Ministério da Saúde, Guia Alimentar para a População Brasileira](https://www.gov.br/secretariageral/pt-br/consea/acervo-consea/publicacoes/alimentacao-adequada-e-saudavel/guia-alimentar-para-a-populacao-brasileira-2014.pdf) e [Fascículo 5, orientação alimentar na adolescência](https://nutricao.saude.ms.gov.br/wp-content/uploads/2022/08/71-Fasciculo-5-Protocolos-de-uso-do-guia-alimentar-para-a-populacao-brasileira-na-orientacao-alimentar-da-pessoa-na-adolescencia.pdf).
