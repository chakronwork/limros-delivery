export function renderCustomerPage(menus: any[]) {
  const menuCards = menus
    .map(
      (m) => `
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
        <div>
          <h3 class="font-bold text-gray-800 text-lg">${m.name}</h3>
          <p class="text-orange-600 font-semibold">${m.price} บาท</p>
        </div>
        <button
          type="button"
          onclick="addToCart(${m.id}, '${m.name}', ${m.price})"
          class="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium active:scale-95 transition">
          + เพิ่ม
        </button>
      </div>
    `
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>สั่งน้ำผลไม้สด Lim Ros</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50 min-h-screen pb-24">
  <div class="max-w-md mx-auto p-4">
    <header class="bg-orange-500 text-white p-5 rounded-2xl shadow-md mb-6">
      <h1 class="text-2xl font-bold">🍹 Lim Ros (ลิ้มรส)</h1>
      <p class="text-orange-100 text-sm mt-1">น้ำผลไม้สด สั่งออนไลน์ ส่งตรงถึงบ้าน</p>
    </header>

    <h2 class="font-bold text-gray-700 mb-3 text-lg">เลือกเมนูเครื่องดื่ม</h2>
    <div class="space-y-3 mb-8">
      ${menuCards}
    </div>

    <div id="cart-section" class="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 hidden">
      <h2 class="font-bold text-gray-800 text-lg mb-3">🛒 ตะกร้าของคุณ</h2>
      <div id="cart-items" class="space-y-3 mb-4 text-sm"></div>
      <div class="flex justify-between font-bold text-lg border-t pt-3 mb-5">
        <span>ยอดรวมทั้งหมด</span>
        <span id="cart-total" class="text-orange-600">0 บาท</span>
      </div>

      <form id="order-form" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">ชื่อผู้รับ</label>
          <input type="text" id="customer_name" required placeholder="เช่น พี่สมชาย"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">เบอร์โทรศัพท์</label>
          <input type="tel" id="phone" required placeholder="08x-xxx-xxxx"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">จุดสังเกต / บ้านเลขที่</label>
          <textarea id="address_note" required rows="2" placeholder="เช่น บ้านไม้หน้าซอย 2 รั้วสีขาว"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"></textarea>
        </div>

        <div>
          <button type="button" onclick="getLocation()" id="loc-btn"
            class="w-full bg-blue-50 text-blue-700 border border-blue-200 py-2.5 rounded-lg font-medium hover:bg-blue-100">
            📍 กดแชร์พิกัดตำแหน่งปัจจุบัน
          </button>
          <p id="loc-status" class="text-xs text-gray-500 mt-1 text-center"></p>
          <input type="hidden" id="lat" />
          <input type="hidden" id="lng" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">วิธีชำระเงิน</label>
          <select id="payment_method"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white">
            <option value="COD">เก็บเงินปลายทาง</option>
            <option value="TRANSFER">โอนเงิน (ชำระเมื่อร้านยืนยัน)</option>
          </select>
        </div>

        <button type="submit"
          class="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold text-lg shadow-sm active:scale-95 transition">
          ยืนยันการสั่งซื้อ
        </button>
      </form>
    </div>
  </div>

  <script>
    let cart = [];

    function addToCart(id, name, price) {
      cart.push({ menu_id: id, name, price, quantity: 1, sweetness: 'ปกติ' });
      renderCart();
    }

    function updateSweetness(index, val) {
      cart[index].sweetness = val;
    }

    function removeItem(index) {
      cart.splice(index, 1);
      renderCart();
    }

    function renderCart() {
      const section = document.getElementById('cart-section');
      const itemsDiv = document.getElementById('cart-items');
      const totalSpan = document.getElementById('cart-total');

      if (cart.length === 0) {
        section.classList.add('hidden');
        return;
      }
      section.classList.remove('hidden');

      let total = 0;
      itemsDiv.innerHTML = cart.map((item, i) => {
        total += item.price * item.quantity;
        return \`
          <div class="flex justify-between items-center bg-gray-50 p-2.5 rounded-lg">
            <div>
              <div class="font-semibold text-gray-800">\${item.name} (\${item.price}.-)</div>
              <select onchange="updateSweetness(\${i}, this.value)"
                class="mt-1 text-xs border border-gray-300 rounded px-2 py-1 bg-white">
                <option value="ปกติ" \${item.sweetness === 'ปกติ' ? 'selected' : ''}>หวานปกติ</option>
                <option value="หวานน้อย" \${item.sweetness === 'หวานน้อย' ? 'selected' : ''}>หวานน้อย</option>
                <option value="ไม่หวาน" \${item.sweetness === 'ไม่หวาน' ? 'selected' : ''}>ไม่หวาน</option>
                <option value="แยกน้ำแข็ง" \${item.sweetness === 'แยกน้ำแข็ง' ? 'selected' : ''}>แยกน้ำแข็ง</option>
              </select>
            </div>
            <button type="button" onclick="removeItem(\${i})" class="text-red-500 text-xs font-medium px-2 py-1">ลบ</button>
          </div>
        \`;
      }).join('');

      totalSpan.textContent = total + ' บาท';
    }

    function getLocation() {
      const status = document.getElementById('loc-status');
      if (!navigator.geolocation) {
        status.textContent = 'เบราว์เซอร์ไม่รองรับการดึงพิกัด';
        return;
      }
      status.textContent = 'กำลังดึงตำแหน่ง...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          document.getElementById('lat').value = pos.coords.latitude;
          document.getElementById('lng').value = pos.coords.longitude;
          status.textContent = '✅ บันทึกพิกัดเรียบร้อยแล้ว';
          status.className = 'text-xs text-green-600 mt-1 text-center font-medium';
        },
        () => {
          status.textContent = '⚠️ ไม่สามารถดึงพิกัดได้ (กรุณาพิมพ์จุดสังเกตให้ชัดเจน)';
        }
      );
    }

    document.getElementById('order-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        customer_name: document.getElementById('customer_name').value,
        phone: document.getElementById('phone').value,
        address_note: document.getElementById('address_note').value,
        lat: document.getElementById('lat').value || null,
        lng: document.getElementById('lng').value || null,
        payment_method: document.getElementById('payment_method').value,
        items: cart
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        alert('✅ สั่งซื้อสำเร็จ! หมายเลขออเดอร์ #' + data.orderId);
        cart = [];
        renderCart();
        e.target.reset();
        document.getElementById('loc-status').textContent = '';
      } else {
        alert('เกิดข้อผิดพลาดในการสั่งซื้อ กรุณาลองใหม่');
      }
    });
  </script>
</body>
</html>`;
}