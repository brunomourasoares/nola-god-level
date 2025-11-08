import { Router } from 'express';
import { container } from '../container';
import { publicRoute } from '../middleware/auth';

const router = Router();

// Get instances from DI container
const { salesController, analyticsController, metadataController, healthCheckController } = container;

// Health checks (PUBLIC - sem autenticação)
router.get('/health', publicRoute, (_req, res) => healthCheckController.liveness(_req, res));
router.get('/health/ready', publicRoute, (_req, res) => healthCheckController.readiness(_req, res));

// Sales endpoints
router.get('/api/sales', (req, res) => salesController.getSales(req, res));
router.get('/api/sales/metrics', (req, res) => salesController.getDashboardMetrics(req, res));
router.get('/api/sales/by-channel', (req, res) => salesController.getSalesByChannel(req, res));
router.get('/api/sales/by-store', (req, res) => salesController.getSalesByStore(req, res));
router.get('/api/sales/top-products', (req, res) => salesController.getTopProducts(req, res));
router.get('/api/sales/by-date', (req, res) => salesController.getSalesByDate(req, res));
router.get('/api/sales/by-hour', (req, res) => salesController.getSalesByHour(req, res));
router.get('/api/sales/delivery-metrics', (req, res) => salesController.getDeliveryMetrics(req, res));
router.get('/api/sales/product-margin', (req, res) => salesController.getProductMargin(req, res));

// Analytics endpoints
router.get('/api/analytics/customer-lifetime-value', (req, res) => analyticsController.getCustomerLifetimeValue(req, res));
router.get('/api/analytics/repeat-customers', (req, res) => analyticsController.getRepeatCustomerAnalysis(req, res));
router.get('/api/analytics/products-customizations', (req, res) => analyticsController.getProductsWithMostCustomizations(req, res));
router.get('/api/analytics/discount-analysis', (req, res) => analyticsController.getDiscountAnalysis(req, res));
router.get('/api/analytics/payment-methods', (req, res) => analyticsController.getPaymentMethodAnalysis(req, res));
router.get('/api/analytics/channel-comparison', (req, res) => analyticsController.getChannelComparison(req, res));
router.get('/api/analytics/top-items', (req, res) => analyticsController.getTopItems(req, res));
router.get('/api/analytics/product-mix', (req, res) => analyticsController.getProductMix(req, res));
router.get('/api/analytics/churn', (req, res) => analyticsController.getChurnAnalysis(req, res));
router.get('/api/analytics/sales-by-day-of-week', (req, res) => analyticsController.getSalesByDayOfWeek(req, res));
router.get('/api/analytics/cancellation-analysis', (req, res) => analyticsController.getCancellationAnalysis(req, res));
router.get('/api/analytics/cancellations-by-day', (req, res) => analyticsController.getCancellationsByDay(req, res));
router.get('/api/analytics/delivery-time-analysis', (req, res) => analyticsController.getDeliveryTimeAnalysis(req, res));

// Metadata endpoints
router.get('/api/metadata/stores', (req, res) => metadataController.getStores(req, res));
router.get('/api/metadata/channels', (req, res) => metadataController.getChannels(req, res));
router.get('/api/metadata/products', (req, res) => metadataController.getProducts(req, res));
router.get('/api/metadata/products/search', (req, res) => metadataController.searchProducts(req, res));
router.get('/api/metadata/date-range', (req, res) => metadataController.getDateRange(req, res));
router.get('/api/metadata/payment-types', (req, res) => metadataController.getPaymentTypes(req, res));

export default router;
