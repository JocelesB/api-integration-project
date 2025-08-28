# API de Integração - Catálogo de Países

Este projeto foi desenvolvido como parte de uma atividade prática para vaga de Dev Junior.  
Ele consome a API pública [REST Countries](https://restcountries.com) e oferece endpoints para listagem, busca e avaliação de países pedidos durante a especificação da tarefa.

---

## Principais Funcionalidades
- `GET /paises/top10` → lista os 10 países mais populosos.  
- `GET /paises/buscar?nome=Brasil` → retorna dados do país (nome, população, continente, curtidas, não curtidas, votos totais).  
- `POST /paises/avaliar` → avalia um país (`curti` ou `nao_curti`).  

### Exemplo de requisição de avaliação
```json
POST /paises/avaliar
{
  "nome": "Brasil",
  "avaliacao": "curti"
}
