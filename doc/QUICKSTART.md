# 🚀 QUICKSTART - ChefBI

**Como começar em 5 minutos**

---

## Pré-requisitos Instalados?

Verifique se tem:
- Node.js 18+ → `node --version`
- PostgreSQL → `psql --version`
- Redis → `redis-cli --version`
- Python 3.10+ → `python --version` (Para scripts de geração de dados para testes)

Se não tiver, instale antes de continuar.

---

## Passo 1: Dados (2 min)

```bash
python generate_data.py
```

Isso vai:
- Criar schema PostgreSQL
- Gerar 500.000 vendas
- Criar índices
- Carregar dados (pode levar 2-3 min)

Verifique:
```bash
psql -U postgres -d chefbi -c "SELECT COUNT(*) FROM sales;"
# Deve mostrar: 500000
```

---

## Passo 2: Backend (1 min)

```bash
npm install
npm start
```

Verifique:
```bash
curl http://localhost:3000/api/health
# Deve retornar: {"status":"ok"}
```

---

## Passo 3: Frontend (1 min)

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Abra no navegador: **http://localhost:5173**

---

## Pronto! ✅

Você tem:
- ✅ Backend rodando (http://localhost:3000/api)
- ✅ Frontend rodando (http://localhost:5173)
- ✅ 500k vendas no PostgreSQL
- ✅ Redis funcionando

---

## Próximas Ações

### Explorar Dashboard
1. Abra http://localhost:5173
2. Veja 4 métricas principais
3. Explore 3 gráficos interativos

### Testar Filtros
1. Clique nos filtros
2. Selecione: data, loja, canal
3. Veja dados atualizarem

### Ir para Outras Páginas
1. **Vendas**: Tabela exploratória com 500k registros
2. **Margem**: Ranking de produtos com insights
3. **Análises**: 12 análises profundas

### Exportar Dados
1. Botão CSV em qualquer tabela
2. Botão PDF no Dashboard

---

## Troubleshooting

### Erro: "database does not exist"
```bash
python generate_data.py
```

### Erro: "Port 3000 already in use"
```bash
npm start -- --port 3001
```

### Erro: "Connection refused" (Redis)
```bash
redis-server
# Em outro terminal, rode npm start
```

### Erro: "Module not found"
```bash
rm -rf node_modules
npm install
npm start
```

---

## Ver Mais

- **README completo**: Ver README.md
- **Arquitetura**: Ver ARQUITETURA.md
- **Guia de Dev**: Ver GUIA_DESENVOLVEDOR.md
- **Problema Original**: Ver ../ArquivosDeConsulta/PROBLEMA.md

---

**Aproveite a exploração! 🎉**

