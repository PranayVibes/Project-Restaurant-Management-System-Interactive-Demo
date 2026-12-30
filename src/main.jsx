import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowLeft, LogOut, CheckCircle2 } from "lucide-react";
import { Login, Brand, Dashboard, Customer } from "./Staff";
import { Menu, Review, Checkout } from "./Orders";
import { loadOrders, storageKey, itemsFor } from "./data";
import "./style.css";

const titles = {
  customer: "Customer information",
  menu: "Food menu",
  review: "Review order",
  bill: "Billing",
  payment: "Payment",
  details: "Order details",
};
const prompts = {
  place: ["Are you sure you want to place this order?", "Confirm Order"],
  add: ["Add these dishes to the existing order?", "Confirm Additions"],
  cancel: ["Are you sure you want to cancel this order?", "Cancel Order"],
  lock: [
    "Do you want to proceed with billing? Ordered items cannot be modified after this step.",
    "Proceed to Billing",
  ],
};
function Confirm({ type, close, confirm }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <div className="stack">
        <h3>{prompts[type][0]}</h3>
        <button
          className={"primary " + (type === "cancel" ? "red" : "")}
          onClick={confirm}
        >
          {prompts[type][1]}
        </button>
        <button className="link" onClick={close}>
          {["add", "place"].includes(type) ? "Continue Editing" : "Go back"}
        </button>
      </div>
    </dialog>
  );
}
function App() {
  const [orders, setOrders] = useState(loadOrders);
  const [page, setPage] = useState(
    sessionStorage.staff ? "dashboard" : "login",
  );
  const [tab, setTab] = useState(0);
  const [id, select] = useState(null);
  const [customer, setCustomer] = useState({});
  const [cart, setCart] = useState({});
  const [modal, ask] = useState("");
  const [message, notify] = useState("");
  const order = orders.find((o) => o.id === id);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => notify(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);
  function home(index = tab) {
    setPage("dashboard");
    setTab(index);
    select(null);
    setCustomer({});
    setCart({});
  }
  function action(o, target) {
    select(o.id);
    setCustomer(o.customer);
    setCart({});
    if (prompts[target]) ask(target);
    else setPage(target);
  }
  function save(updated, target, notice) {
    const next = order
      ? orders.map((o) => (o.id === id ? updated : o))
      : [updated, ...orders];
    localStorage.setItem(storageKey, JSON.stringify(next));
    setOrders(next);
    if (target === "dashboard") home(updated.cancelled ? 2 : 0);
    else setPage(target);
    if (notice) notify(notice);
  }
  function confirm() {
    ask("");
    const time = Date.now();
    if (modal === "lock")
      return save({ ...order, status: "Billing", billed: time }, "bill");
    if (modal === "cancel")
      return save(
        { ...order, status: "Cancelled", cancelled: time },
        "dashboard",
        "Order cancelled",
      );
    const batch = { time, items: itemsFor(cart) };
    if (order)
      return save(
        { ...order, batches: [...order.batches, batch] },
        "dashboard",
        "Dishes added successfully",
      );
    save(
      {
        id: Math.max(1000, ...orders.map((o) => o.id)) + 1,
        customer,
        time,
        batches: [batch],
        status: "Preparing",
      },
      "dashboard",
      "Order Placed Successfully",
    );
  }
  function back() {
    if (page === "review") setPage("menu");
    else if (page === "menu" && !order) setPage("customer");
    else home();
  }
  if (page === "login")
    return (
      <Login
        enter={() => {
          sessionStorage.staff = "demo";
          home(0);
        }}
      />
    );
  return (
    <>
      <header>
        <div className="row">
          <Brand />
          <button
            className="link end"
            onClick={() => {
              sessionStorage.removeItem("staff");
              setPage("login");
            }}
          >
            <LogOut />
            Log out
          </button>
        </div>
      </header>
      <main
        className={
          "wrap " + (!["dashboard", "menu"].includes(page) ? "narrow" : "")
        }
      >
        {titles[page] && (
          <div className="row title">
            <button className="icon" aria-label="Back" onClick={back}>
              <ArrowLeft />
            </button>
            <h2>{titles[page]}</h2>
          </div>
        )}
        {page === "dashboard" ? (
          <Dashboard
            {...{ orders, tab, setTab, action }}
            start={() => {
              home(0);
              setPage("customer");
            }}
          />
        ) : page === "customer" ? (
          <Customer
            customer={customer}
            next={(c) => {
              setCustomer(c);
              setPage("menu");
            }}
          />
        ) : page === "menu" ? (
          <Menu {...{ cart, setCart }} review={() => setPage("review")} />
        ) : page === "review" ? (
          <Review
            {...{ order, customer, cart }}
            edit={back}
            confirm={() => ask(order ? "add" : "place")}
          />
        ) : (
          <Checkout
            key={page}
            {...{ order, page, save, action }}
            done={() => home(1)}
          />
        )}
      </main>
      {modal && (
        <Confirm type={modal} close={() => ask("")} confirm={confirm} />
      )}
      {message && page === "dashboard" && (
        <aside role="status">
          <CheckCircle2 />
          {message}
        </aside>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
