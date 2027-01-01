import { Elysia } from 'elysia';
import { html } from '@elysiajs/html';
import { db, initDB } from './db';
import { renderCustomerPage } from './views/customer';
import { sendLineOrderAlert } from './line';

await initDB();

const app = new Elysia()
  .use(html())
  .get('/', async () => {
    const result = await db.execute('SELECT * FROM menus WHERE is_available = 1');
    return renderCustomerPage(result.rows as any[]);
  })
  .get('/api/menus', async () => {
    const result = await db.execute('SELECT * FROM menus WHERE is_available = 1');
    return result.rows;
  })
  .post('/api/orders', async ({ body }: { body: any }) => {
    const { customer_name, phone, address_note, lat, lng, payment_method, items } = body;

    const totalPrice = items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);

    const orderRes = await db.execute({
      sql: `INSERT INTO orders (customer_name, phone, address_note, lat, lng, payment_method, total_price)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [
        customer_name,
        phone,
        address_note,
        lat ? Number(lat) : null,
        lng ? Number(lng) : null,
        payment_method,
        totalPrice,
      ],
    });

    const orderId = Number(orderRes.lastInsertRowid);

    for (const item of items) {
      await db.execute({
        sql: `INSERT INTO order_items (order_id, menu_id, quantity, sweetness, price_at_order)
              VALUES (?, ?, ?, ?, ?)`,
        args: [orderId, item.menu_id, item.quantity, item.sweetness, item.price],
      });
    }

    const itemsText = items
      .map((i: any) => `- ${i.name} (${i.sweetness}) x${i.quantity}`)
      .join('\n');

    await sendLineOrderAlert(
      orderId,
      customer_name,
      phone,
      address_note,
      totalPrice,
      itemsText,
      lat ? Number(lat) : null,
      lng ? Number(lng) : null
    );

    return { success: true, orderId };
  })
  .listen(3000);

console.log(`🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`);