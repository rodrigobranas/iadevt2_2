Desenvolva um painel para monitorar o preço do bitcoin em tempo real

* Já existem dois projetos, o frontend fica em #/frontend e o backend em #/backend, não crie em outras pastas
* A tela deve exibir: preço atual, variação 24hrs %, variação 24hrs USD, máxima 24hrs mínima 24hrs, volume 24hrs
* Faça uma tela onde cada um desses valores fiquem em uma matriz 2x3 a variação positiva fica em verde e negativa fica em vermelho
* Os labels que indicam o que o campo representa devem ficam com fonte menor e o valor com fonte maior e mais destacada
* Mostre um botão chamado Atualizar para recarregar os valores
* Mostre um texto com a data da última atualização, em cinza, abaixo
* Atualize a cada 10 segundos chamando a api novamente
* Implemente o frontend no arquivo #frontend/src/App.jsx
* Implemente a integração com a api externa no backend para não expor a chave da api
* Utilize a chave kIwRwVNydIUrJzArE4LajA==xX81Zit9JC2zePiQ no endpoint https://api.api-ninjas.com/v1/bitcoin para obter os dados que devem ser exibidos
* Faça um curl para o endpoint criado /bitcoin-info para saber quais propriedades estão sendo retornadas e use na tela
* Utilize o padrão /bitcoin-info como endpoint e retorne no payload os mesmos dados recebidos da api-ninjas
* Implemente o backend em #backend/src/index.ts
* Siga o mesmo padrão de codificação do restante do projeto
* Verifique se os servidores já estão rodando corretamente, mas não suba, considere que já estão rodando
* Rode um npm install para as bibliotecas que você usar