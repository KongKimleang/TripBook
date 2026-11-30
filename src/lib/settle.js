const toCents = (n) => Math.round((Number(n) || 0) * 100);

// split a total (in cents) between people; leftover cents go to the first ones
export function splitCents(total, ids) {
  const base = Math.floor(total / ids.length);
  let rest = total - base * ids.length;
  const out = {};
  ids.forEach((id) => {
    out[id] = base + (rest > 0 ? 1 : 0);
    if (rest > 0) rest -= 1;
  });
  return out;
}

// members first, then anyone in a spending who has since left the trip
export function buildPeople(members, spendings) {
  const people = members.map((m) => ({ id: m.userId, name: m.name, active: true }));
  const known = new Set(people.map((p) => p.id));
  for (const s of spendings) {
    if (!known.has(s.payerId)) {
      known.add(s.payerId);
      people.push({ id: s.payerId, name: s.payerName, active: false });
    }
    for (const id of s.splitWith || []) {
      if (!known.has(id)) {
        known.add(id);
        people.push({ id, name: "Former member", active: false });
      }
    }
  }
  return people;
}

// for each person: what they paid, their share, and the difference (net, in cents)
export function computeBalances(people, spendings) {
  const order = new Map(people.map((p, i) => [p.id, i]));
  const paid = {};
  const share = {};
  people.forEach((p) => { paid[p.id] = 0; share[p.id] = 0; });

  for (const s of spendings) {
    const total = toCents(s.amount);
    const ids = (s.splitWith?.length ? s.splitWith : [s.payerId])
      .filter((id) => order.has(id))
      .sort((a, b) => order.get(a) - order.get(b));
    paid[s.payerId] = (paid[s.payerId] || 0) + total;
    const parts = splitCents(total, ids);
    ids.forEach((id) => { share[id] += parts[id]; });
  }

  return people.map((p) => ({
    ...p,
    paid: paid[p.id] / 100,
    share: share[p.id] / 100,
    net: paid[p.id] - share[p.id], // cents: positive = gets money back, negative = owes
  }));
}

// match people who owe with people who are owed, using few payments
export function settleUp(balances) {
  const debtors = balances.filter((b) => b.net < 0).map((b) => ({ name: b.name, amt: -b.net }));
  const creditors = balances.filter((b) => b.net > 0).map((b) => ({ name: b.name, amt: b.net }));
  debtors.sort((a, b) => b.amt - a.amt);
  creditors.sort((a, b) => b.amt - a.amt);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amt, creditors[j].amt);
    transfers.push({ from: debtors[i].name, to: creditors[j].name, amount: pay / 100 });
    debtors[i].amt -= pay;
    creditors[j].amt -= pay;
    if (debtors[i].amt === 0) i += 1;
    if (creditors[j].amt === 0) j += 1;
  }
  return transfers;
}