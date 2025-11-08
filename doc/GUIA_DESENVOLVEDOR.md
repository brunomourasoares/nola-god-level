# 👨‍💻 GUIA DO DESENVOLVEDOR - ChefBI

**Como trabalhar com o projeto**

---

## Setup Local

### 1. Clonar Projeto

```bash
git clone [repo-url]
cd chefbi
```

### 2. Variáveis de Ambiente

```env
# Backend
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://challenge:challenge_2024@localhost:5432/challenge_db
REDIS_URL=redis://localhost:6379

# Frontend
VITE_API_BASE_URL=http://localhost:3000/api
```

### 3. Banco de Dados

```bash
# Gerar dados
cd install

# Limpar containers antigos (se houver / Linux ou MacOS)
docker compose down -v 2>/dev/null || true

docker compose build --no-cache data-generator
docker compose up -d postgres
docker compose up -d redis
docker compose run --rm data-generator
docker compose --profile tools up -d pgadmin
```

**Aguarde 5-15 minutos** enquanto 500k vendas são geradas.

# Verificar

```bash
docker compose exec postgres psql -U challenge challenge_db -c 'SELECT COUNT(*) FROM sales;'
```

### 4. Instalação

```bash
# Backend
cd backend
npm install
npm start

# Frontend (outro terminal)
cd frontend
npm install
npm run dev
```

---

## Estrutura Backend

### Adicionar Novo Endpoint

#### 1. Controller

`backend/src/controllers/MyController.ts`:

```typescript
import { Request, Response } from 'express';
import { MyService } from '../services/MyService';

export class MyController {
  constructor(private myService: MyService) {}

  async getMyData(req: Request, res: Response) {
    try {
      const data = await this.myService.getData();
      res.json({ success: true, data });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
}
```

#### 2. Service

`backend/src/services/MyService.ts`:

```typescript
import { MyRepository } from '../repositories/MyRepository';

export class MyService {
  constructor(private repository: MyRepository) {}

  async getData() {
    return this.repository.fetchData();
  }
}
```

#### 3. Repository

`backend/src/repositories/MyRepository.ts`:

```typescript
export class MyRepository {
  async fetchData() {
    const query = `SELECT * FROM my_table`;
    return await db.query(query);
  }
}
```

#### 4. Route

`backend/src/routes/index.ts`:

```typescript
router.get('/my-data', (req, res) => {
  const controller = container.resolve('myController');
  controller.getMyData(req, res);
});
```

---

## Estrutura Frontend

### Adicionar Nova Página

#### 1. Page Component

`frontend/src/pages/MyPage.tsx`:

```typescript
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { myService } from '../services/api';

export const MyPage = () => {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await myService.getData();
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>{t('common.loading')}</div>;

  return (
    <div>
      <h1>{t('mypage.title')}</h1>
      {/* Conteúdo */}
    </div>
  );
};
```

#### 2. Adicionar Rota

`frontend/src/App.tsx`:

```typescript
import { MyPage } from './pages/MyPage';

<Routes>
  <Route path="/my-page" element={<MyPage />} />
</Routes>
```

#### 3. Adicionar Tradução

`frontend/src/locales/pt.json`:

```json
{
  "mypage": {
    "title": "Minha Página"
  }
}
```

---

## Adicionar Filtro

### 1. Context

`frontend/src/context/FilterContext.tsx`:

```typescript
// Adicionar ao type FilterType
myFilter?: string;

// Adicionar setter
updateFilter('myFilter', value);
```

### 2. FilterBar

`frontend/src/components/FilterBar.tsx`:

```typescript
<select
  value={filters.myFilter ?? ''}
  onChange={(e) => updateFilter('myFilter', e.target.value || undefined)}
>
  <option value="">Todos</option>
  {/* Opções */}
</select>
```

### 3. API Call

`frontend/src/services/api.ts`:

```typescript
getMyData: (myFilter?: string) =>
  apiClient.get('/api/my-data', {
    params: { myFilter },
  }),
```

---

## Adicionar Tradução

### 1. Chave em pt.json

`frontend/src/locales/pt.json`:

```json
{
  "myfeature": {
    "title": "Título em Português",
    "description": "Descrição"
  }
}
```

### 2. Chave em en.json

`frontend/src/locales/en.json`:

```json
{
  "myfeature": {
    "title": "Title in English",
    "description": "Description"
  }
}
```

### 3. Usar no Componente

```typescript
const { t } = useTranslation();

<h1>{t('myfeature.title')}</h1>
```

---

## Testes

### Backend - Jest

```bash
npm test
npm test -- --coverage
```

Arquivo: `backend/__tests__/MyService.test.ts`

```typescript
describe('MyService', () => {
  it('should return data', async () => {
    const service = new MyService(repository);
    const result = await service.getData();
    expect(result).toBeDefined();
  });
});
```

### Frontend - React Testing Library

```bash
cd frontend
npm test
```

---

## Performance

### Checklist

```
✅ Database queries < 500ms
✅ API response < 1s
✅ Frontend bundle < 100kb
✅ No console errors
✅ No memory leaks
```

### Ferramentas

```
Backend:
- DevTools Network (F12)
- PostgreSQL EXPLAIN ANALYZE

Frontend:
- Chrome DevTools
- Lighthouse
- Bundle Analyzer
```

---

## Debug

### Backend

```bash
# Ver logs
tail -f logs/exceptions.log

# Debug com Inspector
node --inspect-brk src/index.ts
# Acesse: chrome://inspect
```

### Frontend

```
F12 → Console: Ver logs
F12 → Network: Ver requisições
F12 → Performance: Medir performance
```

---

## Build & Deploy

### Backend

```bash
npm run build
npm start

# Production
NODE_ENV=production npm start
```

### Frontend

```bash
npm run build
# Arquivos em dist/

# Serve local
npm run preview
```

---

## Checklist Antes de Commitar

```
✅ npm run build (sem erros)
✅ npm test (todos passando)
✅ Sem console.log desnecessários
✅ Sem arquivos temporários
✅ Código comentado
✅ Mensagem de commit clara
```

---

## Commit Convention

```
feat: Adiciona nova funcionalidade
fix: Corrige bug
docs: Muda documentação
test: Adiciona testes
refactor: Refatora código
perf: Melhora performance
```

Exemplo:
```bash
git commit -m "feat: adiciona novo filtro de data"
```

---

## Troubleshooting

### Erro: "EADDRINUSE: address already in use :::3000"

```bash
# Matar processo
lsof -ti:3000 | xargs kill -9

# Ou usar porta diferente
npm start -- --port 3001
```

### Erro: "Cannot connect to PostgreSQL"

```bash
# Verificar se PostgreSQL está rodando
sudo systemctl status postgresql
```
Em caso de não conseguir conectar ou iniciar o serviço  
Refaça o setup do banco de dados conforme seção "3. Banco de Dados"

### Erro: "Cannot connect to Redis"

```bash
# Iniciar Redis
redis-server

# Ou usar Docker
docker run -d -p 6379:6379 redis:latest
```

---

## Recursos

- **Documentação Oficial**
  - [Node.js](https://nodejs.org/docs)
  - [Express](https://expressjs.com)
  - [React](https://react.dev)
  - [PostgreSQL](https://www.postgresql.org/docs)

- **Projeto**
  - [README](./README.md) - Overview
  - [ARQUITETURA](./ARQUITETURA.md) - Decisões técnicas
  - [QUICKSTART](./QUICKSTART.md) - Começar rápido

---

**Boa codificação! 💻**

