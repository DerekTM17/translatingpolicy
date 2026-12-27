import { useEffect, useMemo, useState } from 'react';
import data from './data/prices.json';
import ChangeChart from './components/ChangeChart.jsx';
import { cartTotals, perYear, nextYear, usd, todayInEastern, daysBetween, qtyOf } from './lib.js';

const sign = (v) => (v >= 0 ? `${usd(v)} more` : `${usd(-v)} less`);
const pct = (v) => (v === null ? 'no USDA figure' : `${v > 0 ? '+' : ''}${v.toFixed(1)}%`);
const cats = data.categories;
const startQty = Object.fromEntries(data.items.map((i) => [i.id, i.qty]));

export default function App() {
  const [qty, setQty] = useState(startQty);
  const [today, setToday] = useState(todayInEastern());
  useEffect(() => { const id = setInterval(() => setToday(todayInEastern()), 60_000); return () => clearInterval(id); }, []);

  const t = useMemo(() => cartTotals(data.items, qty, cats), [qty]);
  const days = daysBetween(today, data.nextRelease.date);
  const next = days > 1 ? `in ${days} days` : days === 1 ? 'tomorrow' : days === 0 ? 'today' : 'out now';
  const eggs = data.items.find((i) => i.id === 'eggs');
  const eggsAgo = eggs.oct2026 / (1 + cats.eggs.change / 100);
  const set = (id, v) => setQty((q) => ({ ...q, [id]: v === '' ? '' : qtyOf(v) }));

  return (
    <>
      <nav className="nav"><div className="wrap">
        <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
        <span className="here">Your Grocery Cart</span>
      </div></nav>

      <main className="wrap">
        <header className="hero">
          <p className="eyebrow">Government average prices, {data.priceMonth}</p>
          <h1>Eggs got cheaper. <em>Did your cart?</em></h1>
          <p className="lede">
            Eggs cost a fifth less than a year ago. Beef and fresh vegetables cost about 4 to 5% more.
            Fill in what you buy in a normal week to see your cart at today's average prices, and how it compares with about a year ago.
          </p>
          <div className="tiles">
            <div className="tile"><span className="k">Dozen eggs</span><div className="n">{usd(eggs.oct2026)}</div><p className="m">About {usd(eggsAgo)} a year ago ({pct(cats.eggs.change)})</p></div>
            <div className="tile"><span className="k">Beef</span><div className="n">{pct(cats.beef.change)}</div><p className="m">Ground beef {usd(data.items.find((i) => i.id === 'beef').oct2026)} a lb</p></div>
            <div className="tile"><span className="k">Fresh vegetables</span><div className="n">{pct(cats.veg.change)}</div><p className="m">Fruit {pct(cats.fruit.change)}, coffee and drinks {pct(cats.drinks.change)}</p></div>
            <div className="tile"><span className="k">Next prices</span><div className="n">{next}</div><p className="m">{data.nextRelease.label}, {data.nextRelease.date}</p></div>
          </div>
          <p className="status"><b>Year ago means 13 months</b>{data.changeSource.note} Changes are USDA's by food group, not by single item.</p>
        </header>

        <section aria-labelledby="cart">
          <div className="sec-title"><h2 id="cart">Your week's cart</h2><small>Nothing you type leaves this page</small></div>

          <div className="answer">
            <p className="big">Your cart costs <b className="pos">{usd(t.now)}</b> a week at {data.priceMonth} prices.</p>
            {t.nowComparable > 0 && (
              <p className="big">That is <b className={t.yearDiff >= 0 ? 'neg' : 'pos'}>{sign(t.yearDiff)}</b> than about a year ago,
                or {sign(perYear(t.yearDiff))} over a year of the same shopping.</p>
            )}
            <p className="dim">
              Last month the same cart was {usd(t.lastMonth)}. If food at home rises {data.outlook.foodAtHome2027}% in 2027 as USDA forecasts, it would be about {usd(nextYear(t.now, data.outlook.foodAtHome2027))}.
              {t.uncovered > 0 && <> {t.uncovered} item{t.uncovered > 1 ? 's' : ''} in your cart (bread, pasta, rice, beans or chips) {t.uncovered > 1 ? 'have' : 'has'} no USDA year-ago figure, so {t.uncovered > 1 ? 'they are' : 'it is'} left out of the year-ago comparison.</>}
            </p>
          </div>

          <ChangeChart lines={t.lines} />

          <table className="tbl">
            <thead><tr><th>Item</th><th>Avg price</th><th>How many</th><th>Cost</th><th>Group change, 13 mo</th></tr></thead>
            <tbody>
              {data.items.map((it) => (
                <tr key={it.id}>
                  <td>{it.name}</td>
                  <td>{usd(it.oct2026)} / {it.unit}</td>
                  <td><input aria-label={`How many ${it.unit} of ${it.name}`} type="number" min="0" max="99" step="1" inputMode="decimal" value={qty[it.id]}
                    onChange={(e) => set(it.id, e.target.value)} style={{ width: '4.5em', font: 'inherit', color: 'var(--ink)', background: 'var(--void-mid)', border: '1px solid var(--line)', padding: '4px 6px' }} /></td>
                  <td>{usd(qtyOf(qty[it.id]) * it.oct2026)}</td>
                  <td className={cats[it.cat].change === null ? 'dim' : cats[it.cat].change > 0 ? 'neg' : 'pos'}>{cats[it.cat].label}: {pct(cats[it.cat].change)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="method" aria-labelledby="how">
          <div className="sec-title"><h2 id="how">How this works</h2><small>Sources and limits</small></div>
          <p>Prices are the Bureau of Labor Statistics national average retail prices for {data.priceMonth}, collected for the Consumer Price Index. Your store and region will differ. <a className="src" href={data.priceSource.url}>BLS average price table</a></p>
          <p>The year-ago price is estimated by taking each item's price back by its food group's change from USDA's Food Price Outlook (October 2026 vs September 2025). An item can move differently from its group. <a className="src" href={data.changeSource.url}>USDA ERS Food Price Outlook</a></p>
          <p>The 2027 line uses USDA's food-at-home forecast of {data.outlook.foodAtHome2027}%, with a wide range of {data.outlook.foodAtHome2027Low}% to {data.outlook.foodAtHome2027High}%. Restaurant prices are forecast to rise {data.outlook.foodAway2027}%.</p>
          <p>Prices update with each CPI release. The next one is {data.nextRelease.date}. <a className="src" href={data.nextRelease.url}>BLS CPI schedule</a> Checked {data.checked}.</p>
        </section>

        <footer className="site-footer">
          <span>translating.policy. Public data only.</span>
          <a href="https://translatingpolicy.com">Back to the hub</a>
        </footer>
      </main>
    </>
  );
}
