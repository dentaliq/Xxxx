// worker.js
const BOT_TOKEN = 'YOUR_BOT_TOKEN'; // استبدل بهذا الرمز الخاص بك
const CHAT_ID = 'YOUR_CHAT_ID';     // استبدل بهذا الرقم الخاص بك

async function handleRequest(request) {
  // نقبل فقط طلبات POST لتأكيد الطلب
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    // قراءة البيانات المرسلة من الويب سايت
    const orderDetails = await request.json();
    const message = formatOrderMessage(orderDetails);

    const telegramApiUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;

    // إرسال البيانات إلى بوت تيليجرام
    const telegramResponse = await fetch(telegramApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: message,
        parse_mode: 'HTML'
      })
    });

    const telegramData = await telegramResponse.json();

    if (!telegramResponse.ok) {
      console.error('Telegram API error:', telegramData);
      return new Response(JSON.stringify({ error: 'Failed to send message to Telegram', details: telegramData }), { status: 500 });
    }

    // إرجاع رد إلى المتصفح يفيد بنجاح العملية
    return new Response(JSON.stringify({ success: true, telegramResponse: telegramData }), { status: 200 });

  } catch (error) {
    console.error('Error in worker:', error);
    return new Response(JSON.stringify({ error: 'An internal server error occurred', details: error.message }), { status: 500 });
  }
}

function formatOrderMessage(order) {
  let message = `<b>✅ طلب جديد من السوبر ماركت:</b>\n\n`;
  message += `<b>- الاسم:</b> ${order.customer.name}\n`;
  message += `<b>- الهاتف:</b> ${order.customer.phone}\n\n`;
  message += `<b><u>المنتجات:</u></b>\n`;

  for (const itemName in order.items) {
    const item = order.items[itemName];
    message += `• ${item.name} (الكمية: ${item.quantity}) - السعر: ${(item.price * item.quantity).toLocaleString('ar-SY')} د.ع\n`;
  }

  message += `\n<b><u>${order.total}</u></b>`;
  return message;
}

addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request));
});