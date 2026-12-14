# Pitch | Rota Inteligente

## 0–30 s • Painel com o exemplo restaurado

A Sabor Express atende uma região central e precisa decidir quem entrega cada pedido e em que ordem. Se eu distribuir os pedidos apenas pela chegada, dois entregadores podem cruzar a cidade várias vezes. Meu objetivo foi reduzir o tempo total em deslocamento e verificar quando o último entregador volta.

## 30–65 s • Cardápio e confirmação

Aqui eu abro o Bella Napoli pelo painel. Adiciono uma pizza à sacola, escolho a Avenida São Paulo e confirmo o pedido de teste. Quando volto ao painel, o código e o produto aparecem na fila. O ponto da rua vira uma parada no mapa. Para comparar os métodos nas mesmas condições, vou restaurar o exemplo com seis entregas.

## 65–105 s • Mostrar docs/grafo.svg e motor.js

Usei as ruas da região central de Embu das Artes para montar um grafo. Cada ponto tem coordenadas e cada trecho tem um sentido e um tempo de percurso. Na função astar, o algoritmo combina o tempo já percorrido com uma estimativa até o destino. Essa estimativa usa a distância em linha reta e a maior velocidade do modelo. Assim consigo encontrar o caminho de menor tempo entre duas paradas.

## 105–145 s • Mostrar zonas e ordenar

Para decidir quem atende cada pedido, a função zonas usa K-Means. Ela aproxima as entregas de um centro, recalcula a posição média dos grupos e repete o processo até estabilizar ou chegar ao limite de ciclos. Em seguida, a função ordenar usa Held–Karp para escolher a melhor sequência em cada grupo, reaproveitando os cálculos já feitos. O retorno ao restaurante entra na conta.

## 145–190 s • Alternar as rotas, depois ativar o pico

Na ordem de chegada, a distância total é de 14,24 quilômetros. Com o agrupamento e a nova sequência, cai para 9,34. A soma dos tempos passa de aproximadamente 29 para 19 minutos. Como os entregadores saem juntos, a última volta ocorre em cerca de 13 minutos. Com o trânsito de pico, a economia no tempo somado ainda é de cerca de 34%.

## 190–220 s • Mostrar resultados e concluir

Conferi os tempos dos caminhos com outro algoritmo, o Dijkstra. Também testei uma rua interditada e um cenário com doze entregas. O mapa é real e os pedidos e velocidades são simulados. A melhor ordem dentro de cada grupo não garante a melhor divisão da frota. Em uma próxima etapa, eu incluiria a capacidade de cada entregador e o tempo de preparo dos pedidos.
