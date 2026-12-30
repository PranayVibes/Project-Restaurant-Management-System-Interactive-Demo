# Saffron Table

A mobile-first staff demo for a fictional Indian restaurant. Built with React, JavaScript, Vite, plain CSS, Lucide React and qrcode.react.

## Run locally

Use Node.js 22.12 or newer with npm. Open a terminal in this folder and run

```sh
npm install
npm run dev
```

Open the local URL Vite prints. On Windows, use `npm.cmd` if PowerShell blocks the npm script.

For a production preview, run `npm run build` followed by `npm run preview`. Keep the terminal open during the demo. The build contains all required images.

## Meeting walkthrough

1. Click **Log in** with both fields blank. Any credentials work.
2. Choose **Place New Order**. Use fictional details or continue with empty fields for a walk-in.
3. Search across the menu or swipe through categories. Green marks vegetarian dishes and red marks non-vegetarian dishes. Adjust quantities, review and confirm.
4. Open the three-dot menu on the new order to add another round. View the order to see each round's time. To demonstrate cancellation, use another preparing order.
5. Choose **Proceed to Billing** and confirm. This permanently locks the items. Apply any nonblank promo for 10% off once, or skip it. Confirm the final bill.
6. Choose QR or cash and simulate payment. Click **Done** and open the completed order to revisit the bill, QR and payment time.

## Demo data and limits

Use fictional information only. There is no authentication, messaging service, real payment processing or backend. The QR encodes demo JSON with the order ID, amount and INR currency. Consent is recorded locally.

Confirmed orders are saved in this browser's localStorage under `saffron-table.orders.v1`. Refresh returns to the dashboard while signed in. Unconfirmed carts are temporary. Resume an unfinished bill or payment from Current Orders. Logging out leaves history intact.

Use one tab and the same browser and URL throughout a presentation. Different ports and devices have separate data. For a clean demo without losing history, open a fresh private browsing session.

## Source guide

- `src/data.js` contains the 40 dishes, sample orders and price calculations. Prices are whole rupees.
- `src/main.jsx` manages navigation, confirmations and order updates.
- `src/Staff.jsx` contains login, dashboard and customer entry.
- `src/Orders.jsx` contains ordering, billing, payment and receipts.
- `src/style.css` controls layout and colours. The local AI-generated images are in `public`. The menu uses two 5-by-4 photo grids in dish ID order.
