import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Search,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  Banknote,
  QrCode,
  LockKeyhole,
  CheckCircle2,
} from "lucide-react";
import {
  categories,
  dishes,
  itemsFor,
  linesFor,
  money,
  dateTime,
  totals,
} from "./data";
import { Brand } from "./Staff";

export function Menu({ cart, setCart, review }) {
  const [query, search] = useState("");
  const [category, filter] = useState("All");
  const results = dishes.filter(
    (d) =>
      (category === "All" || d.category === category) &&
      d.name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const { count, total } = totals(itemsFor(cart));
  return (
    <div className="menu">
      <div className="filters">
        <div className="field">
          <Search />
          <input
            type="search"
            placeholder="Search dishes"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              filter("All");
            }}
          />
        </div>
        <div className="categories">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              className={category === c ? "selected" : ""}
              onClick={() => filter(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      {!results.length && <p>No dishes found.</p>}
      <div className="grid food">
        {results.map(({ id, name, price, meat }) => {
          const qty = cart[id] || 0;
          const change = (amount) => setCart({ ...cart, [id]: qty + amount });
          return (
            <article key={id} className="panel dish">
              <div
                className="photo"
                role="img"
                aria-label={name}
                style={{
                  backgroundImage: "url(/" + (id < 20 ? 1 : 2) + ".jpg)",
                  backgroundPosition:
                    (id % 5) * 25 +
                    "% " +
                    ((Math.floor(id / 5) % 4) * 100) / 3 +
                    "%",
                }}
              />
              <div className="dishInfo">
                <strong>
                  <i
                    title={meat ? "Non-vegetarian" : "Vegetarian"}
                    className={meat ? "meat" : ""}
                  />
                  {name}
                </strong>
                <div className="row">
                  {money(price)}
                  {qty ? (
                    <div className="step end">
                      <button
                        aria-label={"Remove one " + name}
                        onClick={() => change(-1)}
                      >
                        <Minus />
                      </button>
                      {qty}
                      <button
                        aria-label={"Add one " + name}
                        onClick={() => change(1)}
                      >
                        <Plus />
                      </button>
                    </div>
                  ) : (
                    <button
                      aria-label={"Add " + name}
                      className="add end"
                      onClick={() => change(1)}
                    >
                      Add <Plus />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <footer>
        <div className="row">
          <ShoppingBag />
          <strong>
            {count} item{count === 1 ? "" : "s"} · {money(total)}
          </strong>
          <button className="primary end" disabled={!count} onClick={review}>
            Review Order <ArrowRight />
          </button>
        </div>
      </footer>
    </div>
  );
}

function Ticket({ order, extra }) {
  const batches = order?.batches || [];
  const { total, due, discount } = totals(
    [...batches.flatMap((b) => b.items), ...(extra || [])],
    order?.promo,
  );
  return (
    <>
      {[...batches, ...(extra ? [{ items: extra }] : [])].map(
        ({ items, time }, index) => (
          <div key={index}>
            <p>
              {time
                ? (index ? "Added · " : "Placed · ") + dateTime(time)
                : index
                  ? "New dishes"
                  : "Selected dishes"}
            </p>
            {items.map((i) => (
              <div key={i.id} className="item">
                <span>
                  {i.name}
                  <small>
                    {i.qty} × {money(i.price)}
                  </small>
                </span>
                {money(i.qty * i.price)}
              </div>
            ))}
          </div>
        ),
      )}
      <div className="line stack compact">
        <div className="row">
          Total<strong className="end">{money(total)}</strong>
        </div>
        {order?.billed && (
          <>
            <div className="row">
              Discount {discount ? "(10%)" : ""}
              <span className="end">
                {discount ? "−" : ""}
                {money(discount)}
              </span>
            </div>
            <h3 className="row">
              Final payable<span className="end">{money(due)}</span>
            </h3>
          </>
        )}
      </div>
    </>
  );
}
export function Review({ order, customer, cart, edit, confirm }) {
  return (
    <section className="stack panel">
      <div className="row">
        <strong>{customer.name}</strong>
        <button className="link end" onClick={edit}>
          Edit cart
        </button>
      </div>
      <Ticket order={order} extra={itemsFor(cart)} />
      <button className="primary" onClick={confirm}>
        {order ? "Confirm Additions" : "Confirm Order"}
      </button>
    </section>
  );
}

function DemoQR({ id, due }) {
  return (
    <div className="qr">
      <QRCodeSVG
        size={168}
        value={JSON.stringify({
          demo: true,
          orderId: id,
          amount: due,
          currency: "INR",
        })}
      />
      <strong>Demo payment QR</strong>
    </div>
  );
}
export function Checkout({ page, order, save, action, done }) {
  const [code, setCode] = useState("");
  const [method, choose] = useState("QR");
  const { id, customer, billed, promo, paid, cancelled, status } = order;
  const { due } = totals(linesFor(order), promo);
  if (page === "success")
    return (
      <section className="panel stack center">
        <CheckCircle2 size={56} color="seagreen" />
        <h2>Payment successful</h2>
        <p>
          {money(due)} via {order.method} · Order #{id}
        </p>
        <button className="primary" onClick={done}>
          Done
        </button>
      </section>
    );
  if (page === "payment")
    return (
      <section className="panel stack center">
        <p>
          Order #{id} · {customer.name}
        </p>
        <h1>{money(due)}</h1>
        <div className="methods">
          {[
            ["QR", QrCode],
            ["Cash", Banknote],
          ].map(([label, Icon]) => (
            <button
              className={method === label ? "selected" : ""}
              key={label}
              onClick={() => choose(label)}
            >
              <Icon />
              {label}
            </button>
          ))}
        </div>
        {method === "QR" && <DemoQR id={id} due={due} />}
        <p>Demo only. No money will be transferred.</p>
        <button
          className="primary"
          onClick={() =>
            save(
              { ...order, method, paid: Date.now(), status: "Completed" },
              "success",
            )
          }
        >
          Simulate Successful Payment
        </button>
      </section>
    );
  return (
    <section className="panel stack">
      {billed && <Brand />}
      <div>
        <h3>
          #{id} · {customer.name}
        </h3>
        <p>{status}</p>
        {customer.mobile && <p>Mobile · {customer.mobile}</p>}
        {customer.dob && <p>Birthday · {customer.dob}</p>}
        {customer.consent && <p>WhatsApp offers accepted</p>}
        {billed && <p>Billed · {dateTime(billed)}</p>}
        {cancelled && <p>Cancelled · {dateTime(cancelled)}</p>}
      </div>
      <Ticket order={order} />
      {page === "bill" && !promo && (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (code.trim()) save({ ...order, promo: code.trim() }, "bill");
          }}
        >
          <input
            placeholder="Promo code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button className="add" disabled={!code.trim()}>
            Apply
          </button>
        </form>
      )}
      {promo && <p>Promo applied · {promo}</p>}
      {page === "bill" && (
        <button
          className="primary"
          onClick={() =>
            save({ ...order, status: "Awaiting payment" }, "payment")
          }
        >
          <LockKeyhole />
          Confirm Final Bill
        </button>
      )}
      {paid && (
        <>
          <strong>
            Paid by {order.method} · {dateTime(paid)}
          </strong>
          <DemoQR id={id} due={due} />
        </>
      )}
      {page === "details" && !paid && !cancelled && (
        <>
          {!billed && (
            <button className="add" onClick={() => action(order, "menu")}>
              Add More Dishes
            </button>
          )}
          <button
            className="primary"
            onClick={() =>
              action(
                order,
                status === "Awaiting payment"
                  ? "payment"
                  : billed
                    ? "bill"
                    : "lock",
              )
            }
          >
            {status === "Awaiting payment"
              ? "Resume Payment"
              : billed
                ? "Resume Billing"
                : "Proceed to Billing"}
          </button>
          {!billed && (
            <button
              className="link danger"
              onClick={() => action(order, "cancel")}
            >
              Cancel Order
            </button>
          )}
        </>
      )}
    </section>
  );
}
