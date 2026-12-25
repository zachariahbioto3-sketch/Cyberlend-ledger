import { useMemo, useState } from "react";
import { ArrowLeft, Plus, TrendingUp, Wallet, RotateCcw, Landmark } from "lucide-react";
import { useInvestorStore } from "../store/investorStore";
import { useLoanStore } from "../store/loanStore";
import { getContributionAllocated, getContributionAvailable } from "../utils/investorCalculations";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { formatCompactCurrency } from "../utils/loanCalculations";

interface InvestorPageProps { onBack: () => void }
const money = (value: number) => formatCompactCurrency(Math.max(0, value));

export function InvestorPage({ onBack }: InvestorPageProps) {
  const loans = useLoanStore((s) => s.loans);
  const { investors, contributions, allocations, reclaims, addInvestor, addContribution, setContributionStatus, allocateCapital, addReclaim } = useInvestorStore();
  const [selectedInvestor, setSelectedInvestor] = useState("");
  const [investorName, setInvestorName] = useState("");
  const [investorPhone, setInvestorPhone] = useState("");
  const [contributionAmount, setContributionAmount] = useState("");
  const [allocationContribution, setAllocationContribution] = useState("");
  const [allocationLoan, setAllocationLoan] = useState("");
  const [allocationAmount, setAllocationAmount] = useState("");
  const [reclaimAmount, setReclaimAmount] = useState("");
  const [notice, setNotice] = useState("");

  const activeInvestor = selectedInvestor || investors[0]?.id || "";
  const investorContributions = contributions.filter((c) => c.investorId === activeInvestor);
  const investorAllocations = allocations.filter((a) => a.investorId === activeInvestor);
  const approved = investorContributions.filter((c) => c.status === "Approved").reduce((sum, c) => sum + c.amount, 0);
  const allocated = investorAllocations.reduce((sum, a) => sum + a.amountAllocated, 0);
  const returned = investorAllocations.reduce((sum, allocation) => {
    const loan = loans.find((l) => l.id === allocation.loanId);
    return sum + (loan?.transactions.reduce((total, tx) => total + tx.amount, 0) || 0) * allocation.share;
  }, 0);
  const profit = investorAllocations.reduce((sum, allocation) => {
    const loan = loans.find((l) => l.id === allocation.loanId);
    return sum + (loan?.transactions.filter((tx) => tx.paymentType === "Interest").reduce((total, tx) => total + tx.amount, 0) || 0) * allocation.share;
  }, 0);
  const reclaimed = reclaims.filter((r) => r.investorId === activeInvestor).reduce((sum, r) => sum + r.amount, 0);
  const progression = Math.min(100, approved ? (returned / approved) * 100 : 0);

  const availableContributions = useMemo(() => investorContributions.filter((c) => c.status === "Approved" && getContributionAvailable(c, allocations) > 0), [investorContributions, allocations]);
  const notify = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(""), 3000); };

  const handleAddInvestor = () => {
    if (!investorName.trim() || !investorPhone.trim()) return notify("Enter the investor name and phone number");
    addInvestor({ fullName: investorName.trim(), phone: investorPhone.trim() });
    setInvestorName(""); setInvestorPhone(""); notify("Investor added");
  };
  const handleContribution = () => {
    const amount = Number(contributionAmount);
    if (!activeInvestor || !amount || amount <= 0) return notify("Select an investor and enter a valid amount");
    addContribution({ investorId: activeInvestor, amount, date: new Date().toISOString().slice(0, 10) });
    setContributionAmount(""); notify("Contribution submitted for approval");
  };
  const handleAllocation = () => {
    const amount = Number(allocationAmount);
    if (!allocationContribution || !allocationLoan || !amount || amount <= 0) return notify("Choose a contribution, loan, and amount");
    const result = allocateCapital(allocationContribution, allocationLoan, amount);
    notify(result.ok ? "Capital allocated" : result.message || "Allocation failed");
    if (result.ok) setAllocationAmount("");
  };
  const handleReclaim = () => {
    const amount = Number(reclaimAmount);
    if (!activeInvestor || !amount || amount <= 0) return notify("Enter a valid reclaim amount");
    if (amount > Math.max(0, returned - reclaimed)) return notify("Reclaim cannot exceed recovered capital");
    addReclaim({ investorId: activeInvestor, amount, date: new Date().toISOString().slice(0, 10) });
    setReclaimAmount(""); notify("Reclaim recorded");
  };

  return <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-24" style={{ background: "var(--background)" }}>
    <div className="max-w-[1400px] mx-auto space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div><button onClick={onBack} className="flex items-center gap-1 text-xs mb-2" style={{ color: "var(--muted-foreground)" }}><ArrowLeft className="w-3 h-3" /> Account</button><h1 className="cl-mono text-lg font-bold tracking-widest">INVESTMENT PORTFOLIO</h1><p className="cl-mono text-[11px] mt-1" style={{ color: "var(--text-faint)" }}>CAPITAL, RECOVERY AND PROFIT TRACKING</p></div>
        <select value={activeInvestor} onChange={(e) => setSelectedInvestor(e.target.value)} className="h-9 rounded-md border px-2 text-xs" style={{ background: "var(--input)", borderColor: "var(--border)", color: "var(--foreground)" }}><option value="">Select investor</option>{investors.map((i) => <option key={i.id} value={i.id}>{i.fullName}</option>)}</select>
      </div>

      {notice && <div className="rounded-lg border px-3 py-2 text-xs" style={{ borderColor: "var(--primary)", color: "var(--foreground)" }}>{notice}</div>}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">{[
        ["APPROVED CAPITAL", approved, Wallet], ["DEPLOYED", allocated, Landmark], ["RETURNED", returned, RotateCcw], ["PROFIT", profit, TrendingUp], ["UNRECLAIMED", Math.max(0, approved - reclaimed), Wallet],
      ].map(([label, value, Icon]) => <div key={String(label)} className="rounded-xl border p-4" style={{ background: "var(--card)", borderColor: "var(--border)" }}><div className="flex justify-between"><p className="cl-mono text-[10px] tracking-widest" style={{ color: "var(--text-faint)" }}>{label}</p><Icon className="w-4 h-4" style={{ color: "var(--primary)" }} /></div><p className="cl-mono text-lg font-bold mt-3">{money(Number(value))}</p></div>)}</div>

      <section className="rounded-xl border p-4 sm:p-5" style={{ background: "var(--card)", borderColor: "var(--border)" }}><div className="flex justify-between items-center mb-3"><div><p className="cl-mono text-xs font-bold tracking-widest">CAPITAL PROGRESSION</p><p className="text-xs mt-1" style={{ color: "var(--muted-foreground)" }}>Repayments linked to allocated investor capital</p></div><span className="cl-mono text-sm font-bold">{progression.toFixed(0)}%</span></div><div className="h-3 rounded-full overflow-hidden" style={{ background: "var(--progress-bg)" }}><div className="h-full rounded-full transition-all" style={{ width: `${progression}%`, background: "var(--primary)" }} /></div><div className="flex justify-between mt-2 text-[10px]" style={{ color: "var(--text-faint)" }}><span>Invested {money(allocated)}</span><span>Recovered {money(returned)}</span></div></section>

      <div className="grid lg:grid-cols-3 gap-4">
        <section className="rounded-xl border p-4 space-y-3" style={{ background: "var(--card)", borderColor: "var(--border)" }}><p className="cl-mono text-xs font-bold tracking-widest">ADD INVESTOR</p><Input placeholder="Full name" value={investorName} onChange={(e) => setInvestorName(e.target.value)} /><Input placeholder="Phone number" value={investorPhone} onChange={(e) => setInvestorPhone(e.target.value)} /><Button onClick={handleAddInvestor} className="w-full"><Plus className="w-4 h-4 mr-1" /> Add investor</Button></section>
        <section className="rounded-xl border p-4 space-y-3" style={{ background: "var(--card)", borderColor: "var(--border)" }}><p className="cl-mono text-xs font-bold tracking-widest">NEW CONTRIBUTION</p><Input type="number" min="0" placeholder="Amount (KES)" value={contributionAmount} onChange={(e) => setContributionAmount(e.target.value)} /><Button onClick={handleContribution} className="w-full" disabled={!activeInvestor}>Submit for approval</Button></section>
        <section className="rounded-xl border p-4 space-y-3" style={{ background: "var(--card)", borderColor: "var(--border)" }}><p className="cl-mono text-xs font-bold tracking-widest">RECLAIM CAPITAL</p><Input type="number" min="0" placeholder="Amount (KES)" value={reclaimAmount} onChange={(e) => setReclaimAmount(e.target.value)} /><Button onClick={handleReclaim} className="w-full" disabled={!activeInvestor}>Record reclaim</Button></section>
      </div>

      <section className="rounded-xl border p-4 sm:p-5" style={{ background: "var(--card)", borderColor: "var(--border)" }}><div className="flex items-center justify-between mb-3"><p className="cl-mono text-xs font-bold tracking-widest">CAPITAL ALLOCATION</p><span className="text-xs" style={{ color: "var(--muted-foreground)" }}>{availableContributions.length} contributions available</span></div><div className="grid sm:grid-cols-4 gap-2"><select value={allocationContribution} onChange={(e) => setAllocationContribution(e.target.value)} className="h-9 rounded-md border px-2 text-xs" style={{ background: "var(--input)", borderColor: "var(--border)", color: "var(--foreground)" }}><option value="">Contribution</option>{availableContributions.map((c) => <option key={c.id} value={c.id}>{c.id} · {money(getContributionAvailable(c, allocations))}</option>)}</select><select value={allocationLoan} onChange={(e) => setAllocationLoan(e.target.value)} className="h-9 rounded-md border px-2 text-xs" style={{ background: "var(--input)", borderColor: "var(--border)", color: "var(--foreground)" }}><option value="">Loan</option>{loans.filter((l) => l.status === "Active" || l.status === "Overdue").map((l) => <option key={l.id} value={l.id}>{l.loanNumber} · {l.borrowerName}</option>)}</select><Input type="number" min="0" placeholder="Amount" value={allocationAmount} onChange={(e) => setAllocationAmount(e.target.value)} /><Button onClick={handleAllocation}>Allocate</Button></div></section>

      <section className="rounded-xl border overflow-hidden" style={{ background: "var(--card)", borderColor: "var(--border)" }}><div className="p-4 border-b" style={{ borderColor: "var(--border)" }}><p className="cl-mono text-xs font-bold tracking-widest">CONTRIBUTIONS AND APPROVALS</p></div><div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-left" style={{ color: "var(--text-faint)" }}><th className="p-3">ID</th><th className="p-3">DATE</th><th className="p-3">AMOUNT</th><th className="p-3">AVAILABLE</th><th className="p-3">STATUS</th><th className="p-3"></th></tr></thead><tbody>{investorContributions.map((c) => <tr key={c.id} className="border-t" style={{ borderColor: "var(--border)" }}><td className="p-3 cl-mono">{c.id}</td><td className="p-3">{c.date}</td><td className="p-3 font-semibold">{money(c.amount)}</td><td className="p-3">{money(getContributionAvailable(c, allocations))}</td><td className="p-3">{c.status}</td><td className="p-3">{c.status === "Pending" && <Button size="sm" onClick={() => setContributionStatus(c.id, "Approved")}>Approve</Button>}</td></tr>)}{investorContributions.length === 0 && <tr><td colSpan={6} className="p-6 text-center" style={{ color: "var(--muted-foreground)" }}>No contributions for this investor yet.</td></tr>}</tbody></table></div></section>
    </div>
  </main>;
}
