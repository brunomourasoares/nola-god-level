-- CRIAR ÍNDICES - Passo 2 de P1
-- Estes índices são essenciais para performance com 500k+ registros

-- ============================================
-- Índices Críticos para Sales
-- ============================================

-- Índice 1: Filtro por data (extremamente comum)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_created_at
ON sales(created_at DESC)
WHERE sale_status_desc = 'COMPLETED';

-- Índice 2: Filtro por loja
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_store_id
ON sales(store_id)
WHERE sale_status_desc = 'COMPLETED';

-- Índice 3: Filtro por canal
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_channel_id
ON sales(channel_id)
WHERE sale_status_desc = 'COMPLETED';

-- Índice 4: Filtro por cliente (para análises de churn/CLV)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_customer_id
ON sales(customer_id)
WHERE sale_status_desc = 'COMPLETED' AND customer_id IS NOT NULL;

-- Índice 5: Status de venda (sempre filtrado)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_status
ON sales(sale_status_desc)
WHERE sale_status_desc = 'COMPLETED';

-- ============================================
-- Índices para ProductSales (Análises de Produtos)
-- ============================================

-- Índice 6: Join com sales
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_product_sales_sale_id
ON product_sales(sale_id);

-- Índice 7: Join com products
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_product_sales_product_id
ON product_sales(product_id);

-- ============================================
-- Índices para DeliveryAddresses
-- ============================================

-- Índice 8: Join com sales para delivery metrics
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_delivery_addresses_sale_id
ON delivery_addresses(sale_id);

-- ============================================
-- Índices Compostos para Queries Comuns
-- ============================================

-- Índice 9: Data + Status (muito comum)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_created_at_status
ON sales(created_at DESC, sale_status_desc)
WHERE sale_status_desc = 'COMPLETED';

-- Índice 10: Loja + Data + Status
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_store_date_status
ON sales(store_id, created_at DESC, sale_status_desc)
WHERE sale_status_desc = 'COMPLETED';

-- Índice 11: Canal + Data + Status
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_channel_date_status
ON sales(channel_id, created_at DESC, sale_status_desc)
WHERE sale_status_desc = 'COMPLETED';

-- ============================================
-- Análise de Índices Criados
-- ============================================

-- Ver todos os índices criados
SELECT
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname != 'pg_catalog'
ORDER BY tablename, indexname;

-- ============================================
-- Estatísticas dos Índices
-- ============================================

-- Verificar tamanho dos índices
SELECT
    schemaname,
    relname,
    indexrelname,
    pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
FROM pg_stat_user_indexes
ORDER BY pg_relation_size(indexrelid) DESC;

-- ============================================
-- ANALYZE (Atualizar Estatísticas)
-- ============================================

-- Fundamental após criar índices
ANALYZE sales;
ANALYZE product_sales;
ANALYZE delivery_addresses;
ANALYZE channels;
ANALYZE stores;
ANALYZE products;
ANALYZE customers;
