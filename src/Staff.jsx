import React, { useState } from "react";
import {
  CookingPot,
  ChefHat,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Info,
  Plus,
  EllipsisVertical,
  Clock3,
  Utensils,
  ReceiptText,
  Ban,
  ClipboardList,
  ChevronRight,
} from "lucide-react";
import { totals, linesFor, money, dateTime } from "./data";

export function Brand() {
  return (
    <div className="brand">
      <CookingPot />
      Saffron Table
    </div>
  );
}

export function Login({ enter }) {
  const [visible, show] = useState(false);
  return (
    <main className="login">
      <section className="welcome">
        <div className="hero">
          <div className="emblem">
            <CookingPot size={54} strokeWidth={1.6} />
          </div>
          <div>Saffron Table</div>
          <small>Indian Kitchen</small>
        </div>
        <form
          className="signin"
          onSubmit={(e) => {
            e.preventDefault();
            enter();
          }}
        >
          <div className="eyebrow">
            <ChefHat size={21} /> Staff portal
          </div>
          <h1>Welcome back</h1>
          <p>Log in to manage your orders.</p>
          <label htmlFor="username">Username</label>
          <div className="field">
            <UserRound />
            <input
              autoComplete="off"
              id="username"
              placeholder="Enter username"
            />
          </div>
          <label htmlFor="password">Password</label>
          <div className="field">
            <LockKeyhole />
            <input
              autoComplete="off"
              id="password"
              type={visible ? "text" : "password"}
              placeholder="Enter password"
            />
            <button
              aria-label={visible ? "Hide password" : "Show password"}
              type="button"
              className="icon"
              onClick={() => show(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
          <button className="primary wide">
            Log in <ArrowRight />
          </button>
          <div className="hint">
            <Info size={16} />
            Demo mode · Leave both fields blank to log in
          </div>
        </form>
      </section>
    </main>
  );
}

export const tabs = ["Current", "Completed", "Cancelled"];
export function Dashboard({ orders, tab, setTab, start, action }) {
  const [opened, open] = useState(null);
  const groups = tabs.map((t, i) =>
    orders.filter((o) => (i ? o.status === t : !tabs.includes(o.status))),
  );
  return (
    <div
      onClick={() => open(null)}
      onKeyDown={(e) => {
        if (e.key === "Escape") open(null);
      }}
    >
      <div className="heading">
        <h1>Orders</h1>
        <button className="primary" onClick={start}>
          <Plus />
          Place New Order
        </button>
      </div>
      <nav>
        {tabs.map((t, i) => (
          <button
            key={t}
            className={tab === i ? "active" : ""}
            onClick={() => setTab(i)}
          >
            {t}
            <span className="desktop"> Orders</span> <b>{groups[i].length}</b>
          </button>
        ))}
      </nav>
      <div className="grid">
        {groups[tab].map((o) => {
          const { count, due } = totals(linesFor(o), o.promo);
          return (
            <article className="panel order" key={o.id}>
              <div className="row">
                <strong>#{o.id}</strong>
                <span className={"badge " + o.status.split(" ")[0]}>
                  {o.status}
                </span>
                <button
                  className="icon"
                  aria-label={"Actions for " + o.id}
                  aria-expanded={opened === o.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    open(opened === o.id ? null : o.id);
                  }}
                >
                  <EllipsisVertical />
                </button>
              </div>
              {opened === o.id && (
                <>
                  <div className="cover" />
                  <div className="popover">
                    {[
                      [ClipboardList, "View Order", "details"],
                      ...(!o.billed && !tab
                        ? [
                            [Plus, "Add More Dishes", "menu"],
                            [Ban, "Cancel Order", "cancel"],
                          ]
                        : []),
                      ...(!tab
                        ? [
                            [
                              ReceiptText,
                              o.status === "Awaiting payment"
                                ? "Resume Payment"
                                : o.billed
                                  ? "Resume Billing"
                                  : "Proceed to Billing",
                              o.status === "Awaiting payment"
                                ? "payment"
                                : o.billed
                                  ? "bill"
                                  : "lock",
                            ],
                          ]
                        : []),
                    ].map(([Icon, title, page]) => (
                      <button key={page} onClick={() => action(o, page)}>
                        <Icon />
                        {title}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button
                className="orderName"
                onClick={() => action(o, "details")}
              >
                {o.customer.name}
                <ChevronRight />
              </button>
              <p className="row">
                <Clock3 />
                {dateTime(o.time)}
              </p>
              <div className="row line">
                <Utensils />
                {count} item{count !== 1 ? "s" : ""}
                <strong className="end">{money(due)}</strong>
              </div>
            </article>
          );
        })}
      </div>
      {!groups[tab].length && (
        <p className="center">No {tabs[tab].toLowerCase()} orders yet.</p>
      )}
    </div>
  );
}

export function Customer({ customer, next }) {
  const [date, setDate] = useState(customer.dob?.split("-") || ["", "", ""]);
  const [error, setError] = useState("");
  const [year, month, day] = date;
  const today = new Date();
  const days = new Date(year || 2000, month || 1, 0).getDate();
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    if (
      date.some(Boolean) &&
      (!date.every(Boolean) ||
        day > days ||
        new Date(year, month - 1, day) > today)
    )
      return setError("Select a complete, valid birthday or clear the date.");
    next({
      name: data.get("name").trim() || "Walk-in",
      mobile: data.get("mobile").trim(),
      dob: date.every(Boolean) ? date.join("-") : "",
      consent: data.has("offers"),
    });
  }
  return (
    <form className="panel stack" onSubmit={submit}>
      <p>All details are optional. Continue without them for a walk-in.</p>
      <label>
        Customer name
        <input
          name="name"
          defaultValue={customer.name}
          placeholder="Enter name"
        />
      </label>
      <label>
        Mobile number
        <input
          type="tel"
          name="mobile"
          defaultValue={customer.mobile}
          placeholder="Enter mobile number"
        />
      </label>
      <div>
        <div className="row">
          Date of birth
          <button
            type="button"
            className="link end"
            onClick={() => setDate(["", "", ""])}
          >
            Clear
          </button>
        </div>
        <div className="row">
          {["Year", "Month", "Day"].map((title, i) => (
            <select
              key={title}
              aria-label={title}
              value={date[i]}
              onChange={(e) =>
                setDate(date.map((v, j) => (i === j ? e.target.value : v)))
              }
            >
              <option value="">{title}</option>
              {Array.from({ length: [121, 12, days][i] }, (_, j) => {
                const value = i
                  ? String(j + 1).padStart(2, "0")
                  : today.getFullYear() - j;
                return (
                  <option key={value} value={value}>
                    {i === 1
                      ? new Date(2000, j, 1).toLocaleString("en", {
                          month: "short",
                        })
                      : value}
                  </option>
                );
              })}
            </select>
          ))}
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <label className="check">
        <input
          type="checkbox"
          name="offers"
          defaultChecked={customer.consent}
        />
        Customer agrees to receive WhatsApp offers and birthday promotions.
      </label>
      <button className="primary">
        Continue <ArrowRight />
      </button>
    </form>
  );
}
