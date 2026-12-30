export const categories = [
  "Breakfast",
  "Starters",
  "Main Course",
  "Chinese",
  "Rice and Biryani",
  "Indian Breads",
  "Beverages",
  "Desserts",
];
export const dishes = [
  ["Masala Dosa", 110],
  ["Idli Sambar", 80],
  ["Medu Vada", 90],
  ["Poha", 65],
  ["Aloo Paratha", 110],
  ["Paneer Tikka", 240],
  ["Chicken Tikka", 290, true],
  ["Samosa", 60],
  ["Hara Bhara Kebab", 190],
  ["Tandoori Chicken", 350, true],
  ["Paneer Butter Masala", 280],
  ["Butter Chicken", 340, true],
  ["Dal Makhani", 220],
  ["Palak Paneer", 250],
  ["Chana Masala", 190],
  ["Veg Hakka Noodles", 190],
  ["Veg Manchurian", 210],
  ["Chilli Chicken", 260, true],
  ["Veg Spring Rolls", 180],
  ["Veg Fried Rice", 180],
  ["Chicken Biryani", 320, true],
  ["Veg Biryani", 240],
  ["Jeera Rice", 150],
  ["Steamed Rice", 120],
  ["Peas Pulao", 180],
  ["Garlic Naan", 75],
  ["Tandoori Roti", 35],
  ["Butter Naan", 60],
  ["Lachha Paratha", 70],
  ["Stuffed Kulcha", 100],
  ["Masala Chai", 40],
  ["Mango Lassi", 110],
  ["Fresh Lime Soda", 75],
  ["Cold Coffee", 120],
  ["Watermelon Juice", 95],
  ["Gulab Jamun", 90],
  ["Rasmalai", 120],
  ["Jalebi", 80],
  ["Pista Kulfi", 100],
  ["Kheer", 95],
].map(([name, price, meat], id) => ({
  id,
  name,
  price,
  meat,
  category: categories[Math.floor(id / 5)],
}));

export const money = (amount) =>
  "₹" +
  amount.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  });
export const dateTime = (time) =>
  new Date(time).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
export const itemsFor = (cart) =>
  Object.entries(cart)
    .filter(([, qty]) => qty)
    .map(([id, qty]) => ({ ...dishes[id], qty }));
export function totals(items, promo) {
  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = promo ? total / 10 : 0;
  return { count, total, discount, due: total - discount };
}
export const linesFor = (order) => order.batches.flatMap((b) => b.items);
export const storageKey = "saffron-table.orders.v1";
export function loadOrders() {
  const saved = localStorage.getItem(storageKey);
  if (saved) return JSON.parse(saved);
  const orders = [
    ["Ananya Rao", { 10: 1, 25: 3, 31: 2 }],
    ["Rohan Mehta", { 20: 2, 32: 2 }, "Awaiting payment"],
    ["Priya Sharma", { 5: 1, 12: 1, 27: 4 }],
    ["Kabir Shah", { 15: 1, 17: 1, 33: 1 }, "Completed", "QR", "WELCOME"],
    ["Meera Patel", { 0: 2, 30: 2 }, "Completed", "Cash"],
    ["Arjun Das", { 21: 1, 35: 2 }, "Cancelled"],
  ].map(([name, cart, status = "Preparing", method, promo], index) => {
    const time = Date.now() - (6 + index * 28) * 60000;
    return {
      id: 1048 - index,
      customer: { name },
      time,
      status,
      batches: [{ time, items: itemsFor(cart) }],
      billed: method || status === "Awaiting payment" ? time + 900000 : null,
      paid: method ? time + 1020000 : null,
      method,
      promo,
      cancelled: status === "Cancelled" ? time + 180000 : null,
    };
  });
  localStorage.setItem(storageKey, JSON.stringify(orders));
  return orders;
}
