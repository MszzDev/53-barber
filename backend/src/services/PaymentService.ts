import Stripe from "stripe";
import dotenv from "dotenv";
dotenv.config();

// Inicializamos o Stripe (usando a chave do .env)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_simulado", {
  apiVersion: "2023-10-16" as any,
});

export class PaymentService {
  async createCheckoutSession(
    planName: string,
    price: number,
    customerEmail: string,
  ) {
    // ---------------------------------------------------------
    // CÓDIGO REAL DE PRODUÇÃO (Comentado para não dar erro sem a chave)
    // ---------------------------------------------------------
    /*
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer_email: customerEmail,
      line_items: [{
        price_data: {
          currency: 'brl',
          product_data: { name: planName },
          unit_amount: price * 100, // Stripe cobra em centavos (R$ 50 = 5000)
        },
        quantity: 1,
      }],
      mode: 'subscription',
      success_url: 'http://localhost:5173/planos?success=true',
      cancel_url: 'http://localhost:5173/planos?canceled=true',
    });
    return session.url;
    */

    // ---------------------------------------------------------
    // SIMULAÇÃO (Enquanto você não tem a conta do Stripe)
    // ---------------------------------------------------------
    console.log(
      `💳 [Stripe] Gerando link de checkout para: ${planName} (${customerEmail})`,
    );

    // Retornamos um link falso simulando o sucesso da compra
    return "http://localhost:5173/planos?success=true";
  }
}
