# Rota Inteligente | Sabor Express

**Artificial Intelligence Fundamentals** · [Abrir o painel e acessar o cardápio integrado](https://sabor-express-rotas-ia.vercel.app/) · [Assistir ao Vídeo Pitch (YouTube)](https://youtu.be/6nn0zpsbHV8)

## Problema e objetivo

Durante os horários de pico, distribuir pedidos apenas pela ordem de chegada pode fazer dois entregadores cruzarem a mesma região. O objetivo é reduzir os minutos de deslocamento somados da frota, respeitando os sentidos das ruas, e medir o efeito sobre a distância e o horário de retorno do último entregador. A referência reproduz um rodízio simples. Não há medições de entregadores reais.

## Demonstração em dois dispositivos

1. No painel, clique em **Restaurar exemplo**. Compare **Por ordem de pedido** e **Rota otimizada**. Cada cor indica um entregador e R marca o restaurante.
2. Ative o horário de pico ou a interdição. O sistema recalcula o percurso e exibe a sequência das paradas. O CSV registra a ordem da estratégia selecionada.
3. Para começar uma simulação separada, clique em **Nova fila**. Use **Abrir pizzaria** ou envie o endereço gerado por **Copiar link** ao segundo dispositivo. Cada fila tem seu próprio link.
4. Adicione uma pizza, abra a sacola, finalize, escolha uma rua e confirme o teste. O painel consulta a fila a cada 12 segundos quando visível e ao recuperar o foco. O primeiro pedido substitui o exemplo. Escolha a quantidade de entregadores após adicionar as paradas.
5. O teste não gera cobrança. A fila registra o código, os itens e um ponto por rua. Pedidos no mesmo ponto compartilham uma parada. Quem tiver o link poderá participar da fila. Use apenas dados de demonstração.

## Representação do problema

O recorte central de Embu das Artes (SP) possui 2.597 vértices e 4.495 arcos. Em `cidade.js`, **ll** contém latitude e longitude. **pontos** aproxima a posição em quilômetros em um plano local. Cada entrada de **ruas** guarda origem, destino, extensão em km e um indicador de via principal. Uma via de mão dupla tem arcos nos dois sentidos. O filtro de destinos usa pontos nomeados que permitem ida e volta à base. **pedidos** contém seis pontos de exemplo. O arquivo `destinos.json` associa os identificadores do cardápio a ruas.

![Grafo viário de Embu das Artes com os dois trajetos calculados](docs/grafo.svg)

A figura simplifica os sentidos para facilitar a leitura. O motor respeita as direções armazenadas. O peso de um arco em minutos é 60 × distância / velocidade. A velocidade simulada é 30 km/h e cai para 12 km/h nas vias principais no pico. A interdição exclui os dois sentidos de um trecho com desvio disponível.

## Decisões de projeto

- **Referência.** O pedido de índice i vai para o entregador i módulo k, mantendo a sequência de entrada. Os dois métodos usam A* nos deslocamentos, a mesma frota e o retorno à mesma base.
- **K-Means.** A função `zonas` de `motor.js` inicializa o primeiro centro com o primeiro pedido e os demais com os pontos mais distantes do centro mais próximo. Alterna atribuição pela distância euclidiana e atualização das médias. Se um grupo esvaziar, recebe um ponto do maior grupo. Para quando os grupos se estabilizam ou após 100 ciclos. Não exige exemplos rotulados.
- **A estrela (A*).** A função `astar` seleciona a menor soma entre o tempo acumulado e a estimativa restante. A heurística de dois minutos por quilômetro em linha reta é admissível no modelo, pois nenhuma via supera 30 km/h. Os predecessores permitem reconstruir a geometria. Cada par ordenado fica em memória durante o cálculo atual.
- **Held–Karp.** Em `ordenar`, cada estado contém a posição atual e uma máscara das paradas pendentes. Para cada próxima parada possível, soma-se o tempo até ela ao melhor custo do estado restante. Sem pendências, o custo é voltar ao restaurante. A programação dinâmica encontra a ordem ótima dentro do grupo fixado. Não garante a melhor divisão global.
- **Integração e busca de endereços.** A pasta `pizza/` contém o cardápio adaptado de [Bella Napoli](https://github.com/gustavohenriquemm/pizzaria-bella-napoli) com formulário completo de entrega (nome, telefone, CEP com ViaCEP, cidade, bairro, número e complemento). A função `api/buscar-rua.js` consulta ViaCEP e OpenStreetMap Nominatim em tempo real no raio de Embu das Artes, Taboão da Serra e Pirajuçara, vinculando cada endereço ao ponto correspondente no grafo. A função `api/pedidos.js` valida os itens e o destino e usa Vercel Blob privado. O painel `index.html` e `app.js` converte os pedidos em paradas, exibe o mapa Leaflet e permite exportar as sequências.

## Prints do sistema

![Cardápio Bella Napoli — Hero editorial](docs/print_pizzaria.png)

![Formulário completo com busca de CEP e ruas na região](docs/print_formulario.png)

![Painel administrativo Sabor Express com rotas otimizadas em Embu das Artes](docs/print_painel.png)

## Experimentos e resultados

As três primeiras linhas usam seis paradas e dois entregadores. Na terceira, o trecho 1012–1013 está interditado. A última usa doze paradas com três entregadores. Valores na ordem **rodízio → otimização**, com distância em km e tempos em minutos.

| Cenário | Distância | Tempo somado | Último retorno | Redução do tempo somado |
|---|---:|---:|---:|---:|
| Normal | 14,24 → 9,34 | 28,47 → 18,68 | 17,24 → 12,48 | 34,41% |
| Pico | 15,42 → 10,00 | 44,75 → 29,64 | 27,62 → 20,38 | 33,76% |
| Interdição | 14,56 → 9,79 | 29,11 → 19,58 | 17,88 → 12,95 | 32,74% |
| Doze paradas | 24,69 → 12,40 | 49,39 → 24,81 | 19,52 → 15,41 | 49,77% |

A redução é 100 × (tempo de referência − tempo otimizado) / tempo de referência, calculada antes do arredondamento. Os minutos no painel são arredondados para cima. Com partidas simultâneas, o último retorno é a maior duração individual. No cenário normal a frota poupa cerca de 9,8 minutos somados, enquanto o último retorno ocorre 4,76 minutos antes. No pico, desviar das vias lentas pode aumentar a distância. As porcentagens são específicas dessas filas simuladas. Não foram medidos gasto de combustível, satisfação ou atrasos reais.

## Como executar e verificar

A partir da raiz, com Node.js 22 ou superior, execute:

```sh
node testes.js
node integracao.js
```

O primeiro comando funciona sem internet e regenera [o CSV](docs/resultados.csv) e o grafo. Conferimos cobertura sem repetição, retorno, arcos permitidos, bloqueio, entradas duplicadas e custos dos percursos por uma implementação independente de Dijkstra. O segundo requer internet, compara arquivos com a publicação, executa os scripts com uma interface simulada e envia um pedido de teste à API pública em fila isolada. Verifica rua obrigatória, sincronização, reenvio e rejeição de destino inválido.

Para executar a aplicação completa localmente, instale Node.js e npm, crie um projeto Vercel com uma loja Blob privada vinculada ao ambiente de desenvolvimento e execute:

```sh
npm install
npx vercel login
npx vercel link
npx vercel env pull .env.local
npx vercel dev
```

Abra o endereço informado no terminal. O servidor precisa da variável BLOB_READ_WRITE_TOKEN. Nunca publique o valor. Leaflet 1.9.4 está incluído com sua licença. O mapa de fundo depende de internet. Para avaliar só o algoritmo, basta o primeiro comando de teste.

## Eficiência, limitações e melhorias

Com n pedidos, k centros e I ciclos, a atribuição do K-Means custa O(Ikn). A busca atual percorre o conjunto aberto linearmente para obter o mínimo. Uma fila de prioridade reduziria esse custo. A ordenação exata custa O(m² 2^m) em tempo e O(m 2^m) em memória para m paradas de um grupo. A interface limita a simulação a 12 paradas e quatro entregadores.

O bairro pode ter barreiras entre pontos próximos. O agrupamento não equilibra capacidade, tempos de preparo ou janelas de entrega. O recorte exclui desvios externos e não modela todas as conversões proibidas. A localização por rua não equivale ao número do imóvel. Como próximos passos, comparar agrupamento por tempo viário, limites de carga e busca local 2-opt em amostras maiores. Para produção, acrescentar autenticação, expiração de filas e gravação transacional para pedidos simultâneos.

## Dados e materiais

Rede adaptada de © [OpenStreetMap e colaboradores](https://www.openstreetmap.org/copyright), sob ODbL. A extração usa o retângulo entre longitudes −46,862 e −46,840 e latitudes −23,659 e −23,640. Imagens das pizzas geradas para a demonstração. Consulte o [relatório](docs/Relatorio.pdf) e o [roteiro do pitch](docs/Roteiro.md).
