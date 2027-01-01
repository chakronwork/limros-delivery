export async function sendLineOrderAlert(
  orderId: number,
  customerName: string,
  phone: string,
  addressNote: string,
  totalPrice: number,
  itemsText: string,
  lat?: number | null,
  lng?: number | null
) {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const targetId = process.env.LINE_TARGET_ID;

  if (!token || !targetId) {
    console.warn('⚠️ ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN หรือ LINE_TARGET_ID ใน .env');
    return;
  }

  const mapLine =
    lat && lng
      ? `\n📍 นำทาง:\nhttps://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
      : '';

  const text =
    `🛒 ออเดอร์ใหม่ #${orderId}\n` +
    `ลูกค้า: ${customerName}\n` +
    `โทร: ${phone}\n` +
    `ที่อยู่: ${addressNote}\n\n` +
    `รายการ:\n${itemsText}\n\n` +
    `ยอดรวม: ${totalPrice} บาท` +
    mapLine;

  try {
    const res = await fetch('https://api.line.me/v2/bot/message/push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        to: targetId,
        messages: [{ type: 'text', text }],
      }),
    });

    if (!res.ok) {
      console.error('❌ ส่ง LINE ไม่สำเร็จ:', await res.text());
    } else {
      console.log(`✅ ส่งแจ้งเตือนออเดอร์ #${orderId} เข้า LINE เรียบร้อย`);
    }
  } catch (err) {
    console.error('❌ LINE API Error:', err);
  }
}