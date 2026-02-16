import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const BREVO_API_KEY = Deno.env.get("BREVO_API_KEY");
  if (!BREVO_API_KEY) {
    return new Response(JSON.stringify({ error: "BREVO_API_KEY not configured" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { email, orderId, items, subtotal, delivery, tax, total, passenger, paymentMethod, placedAt } = await req.json();

    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const itemsHtml = items
      .map(
        (item: { name: string; quantity: number; price: number }) =>
          `<tr>
            <td style="padding:8px 12px;border-bottom:1px solid #eee;">${item.name}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right;">₹${item.price * item.quantity}</td>
          </tr>`
      )
      .join("");

    const htmlContent = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#FF6B35,#F7C948);padding:30px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:24px;">🎉 Order Confirmed!</h1>
          <p style="color:#fff;opacity:0.9;margin:8px 0 0;">Your food is being prepared</p>
        </div>
        <div style="padding:24px;">
          <p style="color:#666;font-size:14px;">Order ID: <strong style="color:#333;">${orderId}</strong></p>
          
          <h3 style="margin:20px 0 10px;color:#333;">📦 Order Items</h3>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f8f8f8;">
                <th style="padding:8px 12px;text-align:left;font-size:13px;color:#666;">Item</th>
                <th style="padding:8px 12px;text-align:center;font-size:13px;color:#666;">Qty</th>
                <th style="padding:8px 12px;text-align:right;font-size:13px;color:#666;">Price</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          
          <div style="margin-top:16px;padding:12px;background:#f8f8f8;border-radius:8px;font-size:14px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span style="color:#666;">Subtotal</span><span>₹${subtotal}</span></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span style="color:#666;">Delivery</span><span>${delivery === 0 ? "FREE" : `₹${delivery}`}</span></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span style="color:#666;">GST</span><span>₹${tax}</span></div>
            <div style="display:flex;justify-content:space-between;font-weight:bold;font-size:16px;border-top:1px solid #ddd;padding-top:8px;margin-top:8px;"><span>Total</span><span>₹${total}</span></div>
          </div>

          <h3 style="margin:20px 0 10px;color:#333;">🚂 Delivery Details</h3>
          <div style="font-size:14px;color:#555;line-height:1.8;">
            <div><strong>Passenger:</strong> ${passenger.name}</div>
            <div><strong>Phone:</strong> ${passenger.phone}</div>
            <div><strong>Coach / Seat:</strong> ${passenger.coach} / ${passenger.seat}</div>
            <div><strong>Payment:</strong> ${paymentMethod}</div>
            <div><strong>Placed at:</strong> ${placedAt}</div>
          </div>

          <p style="text-align:center;color:#999;font-size:12px;margin-top:24px;">Thank you for ordering with RailBite! 🍽️</p>
        </div>
      </div>
    `;

    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": BREVO_API_KEY,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "RailBite", email: "noreply@railbite.com" },
        to: [{ email }],
        subject: `Order Confirmed - ${orderId} 🎉`,
        htmlContent,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Brevo API error:", data);
      return new Response(JSON.stringify({ error: "Failed to send email", details: data }), {
        status: res.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, messageId: data.messageId }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
