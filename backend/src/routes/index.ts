import { Router } from "express";
import { AppointmentController } from "../controllers/AppointmentController";
import { SubscriptionController } from "../controllers/SubscriptionController";
import { UserController } from "../controllers/UserController";
import { ServiceController } from "../controllers/ServiceController";
import { InventoryController } from "../controllers/InventoryController";
import { ScheduleController } from "../controllers/ScheduleController";
import { SystemController } from "../controllers/SystemController";
import { PaymentController } from "../controllers/PaymentController";

const paymentController = new PaymentController();
const routes = Router();
const appointmentController = new AppointmentController();
const subscriptionController = new SubscriptionController();
const userController = new UserController();
const serviceController = new ServiceController();
const inventoryController = new InventoryController();
const scheduleController = new ScheduleController();
const systemController = new SystemController();

// Rota que o seu Frontend usa para gerar o QR Code
routes.post("/payments/pix", paymentController.createPixPayment);

// Rota que o Mercado Pago usa para avisar que foi pago (O QUE ESTAVA FALTANDO)
routes.post("/payments/webhook", paymentController.handleWebhook);

// Usuários e Equipe
routes.post("/register", userController.register);
routes.post("/login", userController.login);
routes.get("/barbers", userController.listBarbers);
routes.post("/admin/barbers", userController.createBarber);
routes.delete("/admin/barbers/:id", userController.deleteBarber); // DELETAR BARBEIRO

// Agendamentos
routes.get("/appointments", appointmentController.index);
routes.get("/my-appointments", appointmentController.listByUser);
routes.post("/appointments", appointmentController.create);
routes.patch("/appointments/:id/status", appointmentController.updateStatus);

// Serviços
routes.get("/services", serviceController.index);
routes.patch("/services/:id", serviceController.update);
routes.post("/services", serviceController.create);
routes.delete("/services/:id", serviceController.delete); // DELETAR SERVIÇO

// Clube VIP
routes.get("/subscriptions", subscriptionController.index);
routes.post("/subscribe", subscriptionController.subscribe);

// PDV e Estoque
routes.get("/products", inventoryController.index);
routes.post("/products", inventoryController.create);
routes.post("/products/:id/sell", inventoryController.sell);
routes.delete("/products/:id", inventoryController.delete); // DELETAR PRODUTO

// Bloqueios de Agenda
routes.get("/schedule/blocks", scheduleController.getBlocks);
routes.post("/schedule/blocks", scheduleController.createBlock);
routes.delete("/schedule/blocks/:id", scheduleController.deleteBlock);

// Sistema e Promoções (NOVAS)
routes.get("/settings/vip-discount", systemController.getVipDiscount);
routes.post("/settings/vip-discount", systemController.updateVipDiscount);
routes.get("/promotions", systemController.getPromotions);
routes.post("/promotions", systemController.createPromotion);
routes.delete("/promotions/:id", systemController.deletePromotion);
routes.get("/settings/site", systemController.getSiteSettings);
routes.post("/settings/site", systemController.updateSiteSettings);

export default routes;
