import { useState, useMemo, useEffect } from "react";
import { supabase } from "./supabase";

const COLORS = [
  "#6366f1","#ec4899","#f59e0b","#10b981","#3b82f6","#ef4444","#8b5cf6","#14b8a6"
];

function Avatar({ name, color, size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: color,
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "#fff", fontWeight: 700, fontSize: size * 0.38, flexShrink: 0,
      fontFamily: "monospace", letterSpacing: -0.5
    }}>
      {name.slice(0, 2).toUpperCase()}
    </div>
  );
}

function Badge({ children, color }) {
  return (
    <span style={{
      background: color + "22", color: color, border: `1px solid ${color}44`,
      borderRadius: 999, padding: "2px 10px", fontSize: 12, fontWeight: 600
    }}>{children}</span>
  );
}

function UpiQR({ upiUrl, size = 160 }) {
  const encoded = encodeURIComponent(upiUrl);
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encoded}&bgcolor=16161f&color=a5b4fc&margin=10`;
  return (
    <img src={src} alt="UPI QR" width={size} height={size}
      style={{ borderRadius: 12, border: "1px solid #2a2a38", display: "block" }} />
  );
}

function buildUpiLink(upiId, name, amount, note) {
  return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;
}

function CopyUpiBtn({ upiId }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(upiId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  return (
    <button onClick={copy} style={{
      width: "100%", padding: "11px", background: "#1a1a26", border: "1px solid #2a2a38",
      borderRadius: 12, color: copied ? "#10b981" : "#aaa", fontWeight: 600, fontSize: 14,
      cursor: "pointer", transition: "color .2s"
    }}>
      {copied ? "✅ UPI ID Copied!" : `📋 Copy UPI ID · ${upiId}`}
    </button>
  );
}

function PayModal({ txn, members, memberColor, onClose }) {
  const toMember = members.find(m => m.name === txn.to);
  const toUpi = toMember?.upi_id;
  const upiLink = toUpi ? buildUpiLink(toUpi, txn.to, txn.amount, "SplitEasy settlement") : null;
  const color = memberColor(txn.to);

  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000000cc", zIndex: 100,
      display: "flex", alignItems: "flex-end", justifyContent: "center"
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#16161f", border: "1px solid #2a2a38", borderRadius: "20px 20px 0 0",
        padding: "28px 20px 36px", width: "100%", maxWidth: 480
      }}>
        <div style={{ width: 40, height: 4, background: "#2a2a38", borderRadius: 99, margin: "0 auto 24px" }} />
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 13, color: "#666", marginBottom: 4 }}>
            <span style={{ color: "#f87171", fontWeight: 700 }}>{txn.from}</span> pays
          </div>
          <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: -1.5, color: "#a5b4fc" }}>
            ₹{txn.amount.toFixed(2)}
          </div>
          <div style={{ fontSize: 13, color: "#666", marginTop: 4 }}>
            to <span style={{ color, fontWeight: 700 }}>{txn.to}</span>
            {toUpi && <span style={{ color: "#555" }}> · {toUpi}</span>}
          </div>
        </div>

        {!toUpi ? (
          <div style={{ background: "#1a1a26", borderRadius: 12, padding: 16, textAlign: "center", marginBottom: 16, color: "#666", fontSize: 14 }}>
            ⚠️ {txn.to} hasn't added a UPI ID yet.<br />
            <span style={{ fontSize: 12, color: "#444" }}>Go to Members to add it.</span>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
              <div style={{ textAlign: "center" }}>
                <UpiQR upiUrl={upiLink} size={160} />
                <div style={{ fontSize: 11, color: "#444", marginTop: 8 }}>Scan with any UPI app</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[
                { name: "GPay", color: "#4285F4", icon: "G", scheme: upiLink },
                { name: "PhonePe", color: "#5f259f", icon: "P", scheme: upiLink },
                { name: "Paytm", color: "#00b9f1", icon: "₹", scheme: upiLink },
              ].map(app => (
                <a key={app.name} href={app.scheme} style={{
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                  background: app.color + "18", border: `1px solid ${app.color}44`,
                  borderRadius: 14, padding: "14px 8px", textDecoration: "none", cursor: "pointer"
                }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: "50%", background: app.color,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 18, fontWeight: 800, color: "#fff"
                  }}>{app.icon}</div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#ccc" }}>{app.name}</span>
                </a>
              ))}
            </div>
            <CopyUpiBtn upiId={toUpi} />
          </>
        )}
        <button onClick={onClose} style={{
          width: "100%", padding: 13, background: "transparent", border: "1px solid #2a2a38",
          borderRadius: 12, color: "#888", fontWeight: 600, fontSize: 14, cursor: "pointer", marginTop: 8
        }}>Close</button>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [members, setMembers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payModal, setPayModal] = useState(null);

  // Member form
  const [newMember, setNewMember] = useState("");
  const [newUpi, setNewUpi] = useState("");
  const [editingUpi, setEditingUpi] = useState(null);
  const [editUpiVal, setEditUpiVal] = useState("");

  // Expense form
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expPayer, setExpPayer] = useState("");
  const [expSplitAmong, setExpSplitAmong] = useState([]);

  const memberNames = members.map(m => m.name);
  const memberColor = (name) => COLORS[memberNames.indexOf(name) % COLORS.length];

  // --- Load data & subscribe to real-time ---
  useEffect(() => {
    fetchAll();

    const memberSub = supabase
      .channel("members-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "members" }, fetchAll)
      .subscribe();

    const expenseSub = supabase
      .channel("expenses-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, fetchAll)
      .subscribe();

    return () => {
      supabase.removeChannel(memberSub);
      supabase.removeChannel(expenseSub);
    };
  }, []);

  async function fetchAll() {
    const [{ data: m }, { data: e }] = await Promise.all([
      supabase.from("members").select("*").order("created_at"),
      supabase.from("expenses").select("*").order("created_at", { ascending: false }),
    ]);
    if (m) setMembers(m);
    if (e) setExpenses(e);
    setLoading(false);
  }

  async function addMember() {
    const name = newMember.trim();
    if (!name || memberNames.includes(name)) return;
    const upi_id = newUpi.trim() || null;
    // Optimistic update — show immediately
    const tempId = "temp-" + Date.now();
    setMembers(prev => [...prev, { id: tempId, name, upi_id, created_at: new Date().toISOString() }]);
    setNewMember(""); setNewUpi("");
    // Then persist to Supabase and replace temp with real record
    const { data } = await supabase.from("members").insert({ name, upi_id }).select().single();
    if (data) setMembers(prev => prev.map(m => m.id === tempId ? data : m));
  }

  async function removeMember(id) {
    // Optimistic update
    setMembers(prev => prev.filter(m => m.id !== id));
    await supabase.from("members").delete().eq("id", id);
  }

  async function saveUpi(id) {
    const upi_id = editUpiVal.trim() || null;
    // Optimistic update
    setMembers(prev => prev.map(m => m.id === id ? { ...m, upi_id } : m));
    setEditingUpi(null); setEditUpiVal("");
    await supabase.from("members").update({ upi_id }).eq("id", id);
  }

  async function addExpense() {
    if (!expDesc.trim() || !expAmount || !expPayer || expSplitAmong.length === 0) return;
    const newExp = {
      description: expDesc.trim(),
      amount: parseFloat(expAmount),
      payer: expPayer,
      split_among: expSplitAmong,
    };
    // Optimistic update
    const tempId = "temp-" + Date.now();
    setExpenses(prev => [{ id: tempId, ...newExp, created_at: new Date().toISOString() }, ...prev]);
    setExpDesc(""); setExpAmount(""); setExpPayer(""); setExpSplitAmong([]);
    setScreen("home");
    // Persist and replace temp
    const { data } = await supabase.from("expenses").insert(newExp).select().single();
    if (data) setExpenses(prev => prev.map(e => e.id === tempId ? data : e));
  }

  async function deleteExpense(id) {
    // Optimistic update
    setExpenses(prev => prev.filter(e => e.id !== id));
    await supabase.from("expenses").delete().eq("id", id);
  }

  function toggleSplit(name) {
    setExpSplitAmong(prev =>
      prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]
    );
  }

  // Balances
  const balances = useMemo(() => {
    const bal = {};
    memberNames.forEach(m => bal[m] = 0);
    expenses.forEach(({ amount, payer, split_among }) => {
      if (!split_among?.length) return;
      const share = amount / split_among.length;
      bal[payer] = (bal[payer] || 0) + amount;
      split_among.forEach(m => { bal[m] = (bal[m] || 0) - share; });
    });
    return bal;
  }, [expenses, memberNames]);

  // Settlements
  const settlements = useMemo(() => {
    const creditors = [], debtors = [];
    Object.entries(balances).forEach(([m, b]) => {
      if (b > 0.01) creditors.push({ m, b });
      else if (b < -0.01) debtors.push({ m, b: -b });
    });
    const txns = [];
    let i = 0, j = 0;
    const cr = creditors.map(x => ({ ...x }));
    const db = debtors.map(x => ({ ...x }));
    while (i < cr.length && j < db.length) {
      const pay = Math.min(cr[i].b, db[j].b);
      txns.push({ from: db[j].m, to: cr[i].m, amount: pay });
      cr[i].b -= pay; db[j].b -= pay;
      if (cr[i].b < 0.01) i++;
      if (db[j].b < 0.01) j++;
    }
    return txns;
  }, [balances]);

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);

  const S = {
    app: { minHeight: "100vh", background: "#0f0f13", color: "#f0f0f4", fontFamily: "'Inter','Segoe UI',sans-serif", maxWidth: 480, margin: "0 auto", display: "flex", flexDirection: "column" },
    header: { padding: "20px 20px 14px", borderBottom: "1px solid #1e1e2a", display: "flex", alignItems: "center", justifyContent: "space-between" },
    logo: { fontSize: 20, fontWeight: 800, letterSpacing: -1, color: "#a5b4fc" },
    nav: { display: "flex", gap: 4, padding: "10px 14px", borderBottom: "1px solid #1e1e2a", overflowX: "auto" },
    navBtn: (a) => ({ padding: "7px 14px", borderRadius: 999, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 12, transition: "all .15s", background: a ? "#6366f1" : "transparent", color: a ? "#fff" : "#888", whiteSpace: "nowrap" }),
    body: { flex: 1, padding: "20px 16px", overflowY: "auto" },
    card: { background: "#16161f", border: "1px solid #1e1e2a", borderRadius: 16, padding: 16, marginBottom: 12 },
    input: { width: "100%", background: "#1a1a26", border: "1px solid #2a2a38", borderRadius: 10, padding: "11px 14px", color: "#f0f0f4", fontSize: 15, outline: "none", boxSizing: "border-box" },
    primaryBtn: { width: "100%", padding: "13px", background: "#6366f1", color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 15, cursor: "pointer" },
    ghostBtn: { background: "transparent", border: "1px solid #2a2a38", color: "#aaa", borderRadius: 10, padding: "8px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 },
    label: { fontSize: 12, color: "#666", fontWeight: 600, marginBottom: 6, display: "block", letterSpacing: 0.5, textTransform: "uppercase" },
    row: { display: "flex", alignItems: "center", gap: 10 },
    sectionTitle: { fontSize: 18, fontWeight: 700, marginBottom: 14 },
  };

  if (loading) return (
    <div style={{ ...S.app, alignItems: "center", justifyContent: "center", gap: 12 }}>
      <div style={{ fontSize: 32 }}>⚡</div>
      <div style={{ color: "#a5b4fc", fontWeight: 700, fontSize: 18 }}>SplitEasy</div>
      <div style={{ color: "#444", fontSize: 14 }}>Connecting...</div>
    </div>
  );

  return (
    <div style={S.app}>
      {payModal && <PayModal txn={payModal} members={members} memberColor={memberColor} onClose={() => setPayModal(null)} />}

      <div style={S.header}>
        <div style={S.logo}>⚡ SplitEasy</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981" }} />
          <div style={{ fontSize: 12, color: "#444" }}>Live</div>
        </div>
      </div>

      <div style={S.nav}>
        {["home","members","add","settle"].map(s => (
          <button key={s} style={S.navBtn(screen === s)} onClick={() => setScreen(s)}>
            {{ home:"🏠 Home", members:"👥 Members", add:"➕ Add", settle:"💸 Settle Up" }[s]}
          </button>
        ))}
      </div>

      <div style={S.body}>

        {/* HOME */}
        {screen === "home" && (
          <>
            <div style={{ ...S.card, background: "linear-gradient(135deg,#312e81,#1e1b4b)", border: "1px solid #4338ca" }}>
              <div style={{ fontSize: 12, color: "#a5b4fc", fontWeight: 600, marginBottom: 4 }}>TOTAL SPENT</div>
              <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: -1.5 }}>
                ₹{totalSpent.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </div>
              <div style={{ fontSize: 13, color: "#818cf8", marginTop: 4 }}>
                {expenses.length} expense{expenses.length !== 1 ? "s" : ""} · {members.length} member{members.length !== 1 ? "s" : ""}
              </div>
            </div>

            {members.length > 0 && (
              <div style={S.card}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Quick Balances</div>
                {members.map(m => {
                  const b = balances[m.name] || 0;
                  return (
                    <div key={m.id} style={{ ...S.row, justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1e1e2a" }}>
                      <div style={S.row}>
                        <Avatar name={m.name} color={memberColor(m.name)} size={32} />
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600 }}>{m.name}</div>
                          {m.upi_id && <div style={{ fontSize: 11, color: "#444" }}>{m.upi_id}</div>}
                        </div>
                      </div>
                      <span style={{ fontWeight: 700, fontSize: 14, color: b > 0.01 ? "#10b981" : b < -0.01 ? "#f87171" : "#666" }}>
                        {b > 0.01 ? `+₹${b.toFixed(2)}` : b < -0.01 ? `-₹${Math.abs(b).toFixed(2)}` : "settled"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ ...S.sectionTitle, marginTop: 8 }}>Expenses</div>
            {expenses.length === 0 ? (
              <div style={{ textAlign: "center", color: "#444", padding: "40px 0", fontSize: 14 }}>
                No expenses yet. Tap <b style={{ color: "#6366f1" }}>Add</b> to start.
              </div>
            ) : expenses.map(e => (
              <div key={e.id} style={S.card}>
                <div style={{ ...S.row, justifyContent: "space-between", marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{e.description}</div>
                    <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
                      Paid by <span style={{ color: memberColor(e.payer), fontWeight: 600 }}>{e.payer}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 800, fontSize: 18, color: "#a5b4fc" }}>₹{e.amount.toFixed(2)}</div>
                    <button onClick={() => deleteExpense(e.id)} style={{ ...S.ghostBtn, padding: "3px 8px", fontSize: 11, marginTop: 4, color: "#f87171", borderColor: "#f8717144" }}>remove</button>
                  </div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {e.split_among?.map(m => (
                    <Badge key={m} color={memberColor(m)}>{m} · ₹{(e.amount / e.split_among.length).toFixed(2)}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

        {/* MEMBERS */}
        {screen === "members" && (
          <>
            <div style={S.sectionTitle}>Members</div>
            <div style={{ ...S.card, marginBottom: 20 }}>
              <label style={S.label}>Add a member</label>
              <div style={{ marginBottom: 10 }}>
                <input style={S.input} placeholder="Name" value={newMember}
                  onChange={e => setNewMember(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addMember()} />
              </div>
              <div style={{ marginBottom: 12 }}>
                <input style={S.input} placeholder="UPI ID (optional) e.g. name@okicici"
                  value={newUpi} onChange={e => setNewUpi(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addMember()} />
              </div>
              <button style={S.primaryBtn} onClick={addMember}>Add Member</button>
            </div>

            {members.length === 0 ? (
              <div style={{ textAlign: "center", color: "#444", padding: "30px 0", fontSize: 14 }}>No members yet.</div>
            ) : members.map(m => (
              <div key={m.id} style={S.card}>
                <div style={{ ...S.row, justifyContent: "space-between", marginBottom: editingUpi === m.id ? 10 : 0 }}>
                  <div style={S.row}>
                    <Avatar name={m.name} color={memberColor(m.name)} />
                    <div>
                      <div style={{ fontWeight: 600 }}>{m.name}</div>
                      {m.upi_id && editingUpi !== m.id && (
                        <div style={{ fontSize: 12, color: "#555" }}>📱 {m.upi_id}</div>
                      )}
                    </div>
                  </div>
                  <div style={S.row}>
                    <button onClick={() => { setEditingUpi(m.id); setEditUpiVal(m.upi_id || ""); }}
                      style={{ ...S.ghostBtn, fontSize: 12, padding: "6px 12px", color: "#a5b4fc", borderColor: "#6366f133" }}>
                      {m.upi_id ? "Edit UPI" : "+ UPI"}
                    </button>
                    <button onClick={() => removeMember(m.id)} style={{ ...S.ghostBtn, color: "#f87171", borderColor: "#f8717133" }}>✕</button>
                  </div>
                </div>
                {editingUpi === m.id && (
                  <div style={S.row}>
                    <input style={{ ...S.input, fontSize: 13 }} placeholder="UPI ID e.g. name@okicici"
                      value={editUpiVal} onChange={e => setEditUpiVal(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && saveUpi(m.id)} autoFocus />
                    <button onClick={() => saveUpi(m.id)} style={{ ...S.primaryBtn, width: "auto", padding: "11px 16px", fontSize: 13 }}>Save</button>
                    <button onClick={() => setEditingUpi(null)} style={{ ...S.ghostBtn, padding: "11px 12px" }}>✕</button>
                  </div>
                )}
              </div>
            ))}
          </>
        )}

        {/* ADD EXPENSE */}
        {screen === "add" && (
          <>
            <div style={S.sectionTitle}>Add Expense</div>
            {members.length < 2 ? (
              <div style={{ textAlign: "center", color: "#666", padding: "40px 0", fontSize: 14 }}>
                Add at least 2 members first.
                <br />
                <button style={{ ...S.primaryBtn, width: "auto", padding: "10px 24px", marginTop: 16 }} onClick={() => setScreen("members")}>
                  Go to Members
                </button>
              </div>
            ) : (
              <div style={S.card}>
                <div style={{ marginBottom: 16 }}>
                  <label style={S.label}>Description</label>
                  <input style={S.input} placeholder="e.g. Lunch at MTR" value={expDesc} onChange={e => setExpDesc(e.target.value)} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={S.label}>Amount (₹)</label>
                  <input style={S.input} type="number" placeholder="0.00" value={expAmount} onChange={e => setExpAmount(e.target.value)} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={S.label}>Paid by</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {members.map(m => (
                      <button key={m.id} onClick={() => setExpPayer(m.name)} style={{
                        ...S.row, padding: "8px 14px", borderRadius: 999, border: "none", cursor: "pointer",
                        background: expPayer === m.name ? memberColor(m.name) : "#1e1e2a",
                        color: expPayer === m.name ? "#fff" : "#aaa", fontWeight: 600, fontSize: 13, gap: 6
                      }}>
                        <Avatar name={m.name} color={memberColor(m.name)} size={22} />
                        {m.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={S.label}>Split among</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
                    {members.map(m => {
                      const sel = expSplitAmong.includes(m.name);
                      return (
                        <button key={m.id} onClick={() => toggleSplit(m.name)} style={{
                          ...S.row, padding: "8px 14px", borderRadius: 999, cursor: "pointer",
                          border: sel ? `2px solid ${memberColor(m.name)}` : "2px solid #2a2a38",
                          background: sel ? memberColor(m.name) + "22" : "transparent",
                          color: sel ? memberColor(m.name) : "#777", fontWeight: 600, fontSize: 13, gap: 6
                        }}>
                          <Avatar name={m.name} color={memberColor(m.name)} size={22} />
                          {m.name}
                          {sel && expAmount && <span style={{ opacity: 0.8 }}> · ₹{(parseFloat(expAmount || 0) / expSplitAmong.length).toFixed(2)}</span>}
                        </button>
                      );
                    })}
                  </div>
                  <button style={{ ...S.ghostBtn, fontSize: 12 }} onClick={() => setExpSplitAmong(memberNames)}>Select all</button>
                </div>
                <button style={S.primaryBtn} onClick={addExpense}>Add Expense</button>
              </div>
            )}
          </>
        )}

        {/* SETTLE UP */}
        {screen === "settle" && (
          <>
            <div style={S.sectionTitle}>Settle Up</div>
            {settlements.length === 0 ? (
              <div style={{ textAlign: "center", color: "#444", padding: "40px 0", fontSize: 14 }}>
                {members.length === 0 ? "Add members and expenses to see settlements." : "✅ Everyone is settled up!"}
              </div>
            ) : (
              <>
                <div style={{ fontSize: 13, color: "#555", marginBottom: 16 }}>Minimum transactions to clear all debts:</div>
                {settlements.map((t, i) => {
                  const hasUpi = !!members.find(m => m.name === t.to)?.upi_id;
                  return (
                    <div key={i} style={S.card}>
                      <div style={{ ...S.row, justifyContent: "space-between", marginBottom: 14 }}>
                        <div style={S.row}>
                          <Avatar name={t.from} color={memberColor(t.from)} />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 14 }}>{t.from}</div>
                            <div style={{ fontSize: 12, color: "#666" }}>pays</div>
                          </div>
                        </div>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 18, fontWeight: 800, color: "#a5b4fc" }}>₹{t.amount.toFixed(2)}</div>
                          <div style={{ fontSize: 16 }}>→</div>
                        </div>
                        <div style={{ ...S.row, flexDirection: "row-reverse" }}>
                          <Avatar name={t.to} color={memberColor(t.to)} />
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontWeight: 700, fontSize: 14 }}>{t.to}</div>
                            <div style={{ fontSize: 11, color: hasUpi ? "#555" : "#444" }}>
                              {hasUpi ? members.find(m => m.name === t.to)?.upi_id : "no UPI"}
                            </div>
                          </div>
                        </div>
                      </div>
                      <button onClick={() => setPayModal(t)} style={{
                        width: "100%", padding: "11px", borderRadius: 12, border: "none", cursor: "pointer",
                        fontWeight: 700, fontSize: 14,
                        background: hasUpi ? "linear-gradient(135deg,#4285F4,#5f259f)" : "#1a1a26",
                        color: hasUpi ? "#fff" : "#555",
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                      }}>
                        {hasUpi ? "💳 Pay Now via UPI" : "⚠️ Add UPI ID to pay"}
                      </button>
                    </div>
                  );
                })}
              </>
            )}

            {members.length > 0 && (
              <>
                <div style={{ ...S.sectionTitle, marginTop: 24, fontSize: 15 }}>Balance Breakdown</div>
                {members.map(m => {
                  const b = balances[m.name] || 0;
                  return (
                    <div key={m.id} style={{ ...S.card, ...S.row, justifyContent: "space-between" }}>
                      <div style={S.row}>
                        <Avatar name={m.name} color={memberColor(m.name)} />
                        <div>
                          <div style={{ fontWeight: 600 }}>{m.name}</div>
                          {m.upi_id && <div style={{ fontSize: 11, color: "#444" }}>{m.upi_id}</div>}
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, color: b > 0.01 ? "#10b981" : b < -0.01 ? "#f87171" : "#666" }}>
                        {b > 0.01 ? `+₹${b.toFixed(2)}` : b < -0.01 ? `-₹${Math.abs(b).toFixed(2)}` : "settled"}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
