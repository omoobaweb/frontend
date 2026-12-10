"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft, ArrowUpRight, Bell, ChevronDown, ChevronRight, CircleHelp,
  CreditCard, Download, Eye, EyeOff, Home, Landmark, LogOut, Menu, Plus,
  Search, Settings, ShieldCheck, SlidersHorizontal, Sparkles, Target, Trash2,
  Wallet, X, Check, Clock3, UserRound, FileText, ArrowLeft, CalendarDays,
  MoreHorizontal, RefreshCw, Copy, CircleCheck, AlertCircle
} from "lucide-react";

type Tab = "Dashboard" | "Transactions" | "Destinations" | "Split Rules" | "Profile";
type WalletItem = { id: number; name: string; balance: number; target: number; kind: string };
type Beneficiary = { id: number; name: string; bank: string; account: string };
type Rule = { id: number; name: string; percentage: number; destination: string; priority: number; behavior: string; enabled: boolean };
type Tx = { id: number; title: string; detail: string; amount: number; direction: "in" | "out"; date: string; status: string };

const money = (n: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);
const initialWallets: WalletItem[] = [
  { id: 1, name: "Main Wallet", balance: 425000, target: 0, kind: "Spending" },
  { id: 2, name: "Emergency Fund", balance: 180000, target: 500000, kind: "Savings" },
  { id: 3, name: "Rent & Bills", balance: 95000, target: 250000, kind: "Bills" }
];
const initialBeneficiaries: Beneficiary[] = [
  { id: 1, name: "Mama", bank: "Access Bank", account: "0123456789" },
  { id: 2, name: "Landlord", bank: "GTBank", account: "0987654321" }
];
const initialRules: Rule[] = [
  { id: 1, name: "Emergency savings", percentage: 15, destination: "Emergency Fund", priority: 1, behavior: "Fixed percentage", enabled: true },
  { id: 2, name: "Rent and bills", percentage: 20, destination: "Rent & Bills", priority: 2, behavior: "Fixed percentage", enabled: true },
  { id: 3, name: "Family support", percentage: 10, destination: "Mama", priority: 3, behavior: "Fixed percentage", enabled: true }
];
const initialTx: Tx[] = [
  { id: 1, title: "Salary received", detail: "Incoming salary · Demo Employer", amount: 850000, direction: "in", date: "Nov 28, 2026", status: "Completed" },
  { id: 2, title: "Emergency savings", detail: "Split transfer · Wallet", amount: 127500, direction: "out", date: "Nov 28, 2026", status: "Completed" },
  { id: 3, title: "Rent and bills", detail: "Split transfer · Wallet", amount: 170000, direction: "out", date: "Nov 28, 2026", status: "Completed" },
  { id: 4, title: "Family support", detail: "Split transfer · Beneficiary", amount: 85000, direction: "out", date: "Nov 28, 2026", status: "Completed" }
];

function readStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const raw = localStorage.getItem("paysplit-" + key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}

export default function PaySplit() {
  const [stage, setStage] = useState<"auth" | "onboarding" | "app">("auth");
  const [authMode, setAuthMode] = useState<"signup" | "login">("signup");
  const [step, setStep] = useState(1);
  const [tab, setTab] = useState<Tab>("Dashboard");
  const [subtab, setSubtab] = useState<"Wallets" | "Beneficiaries">("Wallets");
  const [wallets, setWallets] = useState<WalletItem[]>(initialWallets);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(initialBeneficiaries);
  const [rules, setRules] = useState<Rule[]>(initialRules);
  const [transactions, setTransactions] = useState<Tx[]>(initialTx);
  const [profile, setProfile] = useState({ name: "Paul Adebayo", email: "paul@example.com", employer: "Demo Employer", salary: 850000, payday: "28", phone: "+234 800 000 0000" });
  const [showBalance, setShowBalance] = useState(true);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<"wallet" | "beneficiary" | "rule" | "salary" | "fund" | null>(null);
  const [notice, setNotice] = useState("");
  const [walletForm, setWalletForm] = useState({ name: "", target: "", kind: "Savings" });
  const [beneficiaryForm, setBeneficiaryForm] = useState({ name: "", bank: "", account: "" });
  const [ruleForm, setRuleForm] = useState({ name: "", percentage: "10", destination: "Emergency Fund", behavior: "Fixed percentage", priority: "1" });
  const [salaryForm, setSalaryForm] = useState({ employer: "Demo Employer", salary: "850000", payday: "28" });
  const [onboard, setOnboard] = useState({ name: "", email: "", password: "", phone: "", location: "Nigeria", idType: "NIN", idNumber: "", employer: "", salary: "", payday: "28", wallet: "Emergency Fund", walletTarget: "500000", beneficiary: "", bank: "", account: "", splitPercent: "15" });
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const complete = localStorage.getItem("paysplit-setup-complete") === "yes";
    if (complete) setStage("app");
    setWallets(readStore("wallets", initialWallets));
    setBeneficiaries(readStore("beneficiaries", initialBeneficiaries));
    setRules(readStore("rules", initialRules));
    setTransactions(readStore("transactions", initialTx));
    setProfile(readStore("profile", profile));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { localStorage.setItem("paysplit-wallets", JSON.stringify(wallets)); }, [wallets]);
  useEffect(() => { localStorage.setItem("paysplit-beneficiaries", JSON.stringify(beneficiaries)); }, [beneficiaries]);
  useEffect(() => { localStorage.setItem("paysplit-rules", JSON.stringify(rules)); }, [rules]);
  useEffect(() => { localStorage.setItem("paysplit-transactions", JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem("paysplit-profile", JSON.stringify(profile)); }, [profile]);

  const totalBalance = wallets.reduce((sum, w) => sum + w.balance, 0);
  const activeRulesForTotals = rules.filter(r => r.enabled);
  const committedAmount = activeRulesForTotals.reduce((sum, r) => sum + (r.behavior === "Fixed amount" ? r.percentage : r.behavior === "Remainder of salary" ? 0 : profile.salary * r.percentage / 100), 0);
  const hasRemainderRule = activeRulesForTotals.some(r => r.behavior === "Remainder of salary");
  const allocatedAmount = committedAmount + (hasRemainderRule ? Math.max(0, profile.salary - committedAmount) : 0);
  const allocated = profile.salary > 0 ? Math.round(allocatedAmount / profile.salary * 100) : 0;
  const filteredTx = useMemo(() => transactions.filter(t => (t.title + " " + t.detail).toLowerCase().includes(query.toLowerCase())), [transactions, query]);
  const notify = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(""), 3500); };
  const finishOnboarding = () => {
    const name = onboard.name || "Paul Adebayo";
    const salary = Number(onboard.salary) || 850000;
    const newWallet: WalletItem = { id: Date.now(), name: onboard.wallet || "Emergency Fund", balance: 0, target: Number(onboard.walletTarget) || 0, kind: "Savings" };
    const newBeneficiary: Beneficiary = { id: Date.now() + 1, name: onboard.beneficiary || "First beneficiary", bank: onboard.bank || "Select bank", account: onboard.account || "0000000000" };
    const newRule: Rule = { id: Date.now() + 2, name: "First salary split", percentage: Math.min(100, Number(onboard.splitPercent) || 15), destination: newWallet.name, priority: 1, behavior: "Fixed percentage", enabled: true };
    setProfile({ name, email: onboard.email || "paul@example.com", employer: onboard.employer || "Employer", salary, payday: onboard.payday, phone: onboard.phone || "+234 800 000 0000" });
    setWallets([ { id: Date.now() + 3, name: "Main Wallet", balance: 0, target: 0, kind: "Spending" }, newWallet ]);
    setBeneficiaries([newBeneficiary]);
    setRules([newRule]);
    localStorage.setItem("paysplit-setup-complete", "yes");
    setStage("app");
    notify("Your PaySplit demo workspace is ready.");
  };
  const addWallet = () => {
    if (!walletForm.name.trim()) return notify("Enter a wallet name.");
    setWallets(v => [...v, { id: Date.now(), name: walletForm.name.trim(), balance: 0, target: Number(walletForm.target) || 0, kind: walletForm.kind }]);
    setModal(null); setWalletForm({ name: "", target: "", kind: "Savings" }); notify("Wallet created.");
  };
  const addBeneficiary = () => {
    if (!beneficiaryForm.name.trim() || beneficiaryForm.account.replace(/\D/g, "").length < 10 || !beneficiaryForm.bank) return notify("Enter a name, bank and valid 10-digit account number.");
    setBeneficiaries(v => [...v, { id: Date.now(), ...beneficiaryForm }]);
    setModal(null); setBeneficiaryForm({ name: "", bank: "", account: "" }); notify("Beneficiary saved.");
  };
  const addRule = () => {
    const pct = Number(ruleForm.percentage);
    const proposedAmount = ruleForm.behavior === "Fixed amount" ? pct : ruleForm.behavior === "Remainder of salary" ? Math.max(0, profile.salary - committedAmount) : profile.salary * pct / 100;
    if (!ruleForm.name.trim() || (ruleForm.behavior !== "Remainder of salary" && pct <= 0) || (ruleForm.behavior === "Fixed percentage" && pct > 100) || (ruleForm.behavior === "Remainder of salary" && hasRemainderRule) || committedAmount + proposedAmount > profile.salary) return notify("Check the rule value. Active allocations cannot exceed your salary, and only one remainder rule is allowed.");
    setRules(v => [...v, { id: Date.now(), name: ruleForm.name, percentage: pct, destination: ruleForm.destination, behavior: ruleForm.behavior, priority: Number(ruleForm.priority), enabled: true }]);
    setModal(null); setRuleForm({ name: "", percentage: "10", destination: wallets[0]?.name || "Main Wallet", behavior: "Fixed percentage", priority: String(rules.length + 1) }); notify("Split rule added.");
  };
  const updateRule = (id: number, patch: Partial<Rule>) => setRules(v => v.map(r => r.id === id ? { ...r, ...patch } : r));
  const deleteRule = (id: number) => { setRules(v => v.filter(r => r.id !== id)); notify("Split rule removed."); };
  const deleteWallet = (id: number) => { const w = wallets.find(x => x.id === id); if (w && w.balance > 0) return notify("Move the wallet balance before deleting this wallet."); setWallets(v => v.filter(x => x.id !== id)); notify("Wallet removed."); };
  const deleteBeneficiary = (id: number) => { setBeneficiaries(v => v.filter(x => x.id !== id)); notify("Beneficiary removed."); };
  const updateSalary = () => {
    const salary = Number(salaryForm.salary);
    if (!salary || salary <= 0 || Number(salaryForm.payday) < 1 || Number(salaryForm.payday) > 31) return notify("Enter a valid salary and payday.");
    setProfile(v => ({ ...v, employer: salaryForm.employer, salary, payday: salaryForm.payday }));
    setModal(null); notify("Salary details updated.");
  };
  const runDemoSplit = () => {
    if (committedAmount > profile.salary) return notify("Your active split rules exceed your salary.");
    const salary = profile.salary;
    const outgoing: Tx[] = [];
    const nextWallets = wallets.map(w => ({ ...w }));
    const mainWallet = nextWallets.find(w => w.kind === "Spending" || w.name === "Main Wallet") || nextWallets[0];
    if (mainWallet) mainWallet.balance += salary;
    let remaining = salary;
    rules.filter(r => r.enabled).sort((a,b) => a.priority - b.priority).forEach(rule => {
      const requested = rule.behavior === "Fixed amount" ? rule.percentage : rule.behavior === "Remainder of salary" ? remaining : Math.round(salary * rule.percentage / 100);
      const amount = Math.max(0, Math.min(remaining, requested));
      remaining -= amount;
      const wallet = nextWallets.find(w => w.name === rule.destination);
      if (wallet && wallet.id !== mainWallet?.id) { wallet.balance += amount; if (mainWallet) mainWallet.balance -= amount; }
      else if (!wallet && mainWallet) mainWallet.balance -= amount;
      outgoing.push({ id: Date.now() + outgoing.length, title: rule.name, detail: "Demo salary split · " + rule.destination, amount, direction: "out", date: new Date().toLocaleDateString("en-NG"), status: "Simulated" });
    });
    setWallets(nextWallets);
    setTransactions(v => [{ id: Date.now() + 100, title: "Demo salary received", detail: "Simulated salary credit · " + profile.employer, amount: salary, direction: "in", date: new Date().toLocaleDateString("en-NG"), status: "Simulated" }, ...outgoing, ...v]);
    notify("Demo split completed locally. No money was moved.");
  };

  if (stage === "auth") return <main className="auth-shell">
    <section className="auth-brand"><div className="brand-mark">P</div><span className="brand-name">paysplit</span><div className="auth-message"><span className="eyebrow">YOUR SALARY, IN CONTROL</span><h1>Make payday<br/>work for you.</h1><p>Set your rules once. PaySplit organises your salary across the places that matter, automatically.</p><div className="auth-points"><span><Check size={16}/> Plan your money</span><span><Check size={16}/> Automate allocations</span><span><Check size={16}/> Track every naira</span></div></div><div className="auth-foot">A clearer way to manage your income.</div></section>
    <section className="auth-form-wrap"><div className="auth-form"><div className="mobile-brand"><div className="brand-mark">P</div><span className="brand-name">paysplit</span></div><span className="eyebrow">WELCOME TO PAYSPLIT</span><h2>{authMode === "signup" ? "Create your account" : "Welcome back"}</h2><p className="muted">{authMode === "signup" ? "Start building a salary plan that works for you." : "Sign in to continue to your dashboard."}</p>
      {authMode === "signup" && <><label>Full name<input value={onboard.name} onChange={e=>setOnboard(v=>({...v,name:e.target.value}))} placeholder="Your full name"/></label><label>Email address<input type="email" value={onboard.email} onChange={e=>setOnboard(v=>({...v,email:e.target.value}))} placeholder="you@example.com"/></label></>}
      {authMode === "login" && <label>Email address<input type="email" value={onboard.email} onChange={e=>setOnboard(v=>({...v,email:e.target.value}))} placeholder="you@example.com"/></label>}
      <label>Password<input type="password" value={onboard.password} onChange={e=>setOnboard(v=>({...v,password:e.target.value}))} placeholder="At least 8 characters"/></label>
      <button className="btn primary full" onClick={()=>{if(!onboard.email.includes("@") || onboard.password.length<8) return notify("Enter a valid email and password of at least 8 characters."); setStage("onboarding"); setStep(1);}}> {authMode === "signup" ? "Create account" : "Sign in"} <ChevronRight size={17}/></button>
      <div className="auth-switch">{authMode === "signup" ? "Already have an account?" : "New to PaySplit?"} <button onClick={()=>setAuthMode(authMode==="signup"?"login":"signup")}>{authMode==="signup"?"Log in":"Create an account"}</button></div>
      <button className="text-button demo-link" onClick={()=>{setOnboard(v=>({...v,name:"Paul Adebayo",email:"paul@example.com",password:"demoPass123"}));setStage("app");localStorage.setItem("paysplit-setup-complete","yes");notify("Opened the demo workspace.");}}>Explore demo dashboard</button>
      <p className="fine-print">By continuing, you agree to the Terms of Service and Privacy Policy.</p>
    </div></section>
    {notice && <div className="toast">{notice}</div>}
  </main>;

  if (stage === "onboarding") return <main className="onboarding-shell">
    <header className="onboard-header"><div className="brand-inline"><div className="brand-mark">P</div><span className="brand-name">paysplit</span></div><span className="muted">Account setup</span><button className="text-button" onClick={()=>setStage("app")}>Skip demo setup</button></header>
    <div className="onboard-content"><div className="stepper"><div className={step===1?"step active":"step done"}><span>{step>1?<Check size={14}/>: "1"}</span><div><b>Identity verification</b><small>Confirm your identity</small></div></div><div className="step-line"/><div className={step===2?"step active":"step"}><span>2</span><div><b>Financial setup</b><small>Configure your salary</small></div></div></div>
      {step===1 ? <div className="setup-card"><span className="eyebrow">STAGE 1 OF 2</span><h1>Let's verify it's you</h1><p className="muted">We use identity checks to help protect your account. This demo collects details locally and does not submit them to an identity provider.</p><div className="form-grid"><label>Full legal name<input value={onboard.name} onChange={e=>setOnboard(v=>({...v,name:e.target.value}))} placeholder="As shown on your ID"/></label><label>Phone number<input value={onboard.phone} onChange={e=>setOnboard(v=>({...v,phone:e.target.value}))} placeholder="+234 800 000 0000"/></label><label>Email address<input value={onboard.email} onChange={e=>setOnboard(v=>({...v,email:e.target.value}))} placeholder="you@example.com"/></label><label>Verification location<select value={onboard.location} onChange={e=>setOnboard(v=>({...v,location:e.target.value}))}><option>Nigeria</option><option>International</option></select></label><label>Identity document<select value={onboard.idType} onChange={e=>setOnboard(v=>({...v,idType:e.target.value}))}><option>NIN</option><option>International Passport</option><option>Driver's Licence</option></select></label><label>Document number<input value={onboard.idNumber} onChange={e=>setOnboard(v=>({...v,idNumber:e.target.value}))} placeholder="Enter ID number"/></label></div><div className="verification-box"><div className="verify-icon"><ShieldCheck/></div><div><b>Biometric liveness check</b><p className="muted">A real deployment must open a verified identity provider's secure capture flow. This screen is a non-production placeholder.</p></div><span className="pill warning">Demo only</span></div><div className="upload-box"><FileText/><div><b>Identity document upload</b><small>Document capture will be provided by the configured KYC partner.</small></div><span className="pill neutral">Not connected</span></div><div className="form-actions"><button className="btn primary" onClick={()=>{if(!onboard.name.trim()||!onboard.email.includes("@"))return notify("Enter your full name and valid email.");setStep(2);}}>Continue to financial setup <ChevronRight size={17}/></button></div></div> :
      <div className="setup-card"><span className="eyebrow">STAGE 2 OF 2</span><h1>Set up your salary</h1><p className="muted">Add your income details and create your first destinations and split rule.</p><div className="form-grid"><label>Employer name<input value={onboard.employer} onChange={e=>setOnboard(v=>({...v,employer:e.target.value}))} placeholder="Company or organisation"/></label><label>Monthly salary (₦)<input type="number" value={onboard.salary} onChange={e=>setOnboard(v=>({...v,salary:e.target.value}))} placeholder="850000"/></label><label>Expected payday<select value={onboard.payday} onChange={e=>setOnboard(v=>({...v,payday:e.target.value}))}>{Array.from({length:31},(_,i)=><option key={i} value={String(i+1)}>{i+1}{[1,21,31].includes(i+1)?"st":[2,22].includes(i+1)?"nd":[3,23].includes(i+1)?"rd":"th"} of every month</option>)}</select></label><label>First wallet name<input value={onboard.wallet} onChange={e=>setOnboard(v=>({...v,wallet:e.target.value}))}/></label><label>Wallet savings target (₦)<input type="number" value={onboard.walletTarget} onChange={e=>setOnboard(v=>({...v,walletTarget:e.target.value}))}/></label><label>First beneficiary name<input value={onboard.beneficiary} onChange={e=>setOnboard(v=>({...v,beneficiary:e.target.value}))} placeholder="e.g. Landlord"/></label><label>Beneficiary bank<input value={onboard.bank} onChange={e=>setOnboard(v=>({...v,bank:e.target.value}))} placeholder="Bank name"/></label><label>Beneficiary account number<input value={onboard.account} onChange={e=>setOnboard(v=>({...v,account:e.target.value}))} maxLength={10} placeholder="10-digit account number"/></label><label>First split rule (%)<input type="number" min="1" max="100" value={onboard.splitPercent} onChange={e=>setOnboard(v=>({...v,splitPercent:e.target.value}))}/></label></div><div className="verification-box"><div className="verify-icon"><Landmark/></div><div><b>Dedicated virtual account</b><p className="muted">A bank/processor partner must issue a real account number. A demo account is shown in your dashboard until integration is configured.</p></div><span className="pill warning">Demo only</span></div><div className="form-actions"><button className="btn outline" onClick={()=>setStep(1)}><ArrowLeft size={16}/> Back</button><button className="btn primary" onClick={finishOnboarding}>Complete setup <Check size={16}/></button></div></div>}
    </div>{notice&&<div className="toast">{notice}</div>}
  </main>;

  const navItems: {label: Tab; icon: typeof Home}[] = [{label:"Dashboard",icon:Home},{label:"Transactions",icon:RefreshCw},{label:"Destinations",icon:Wallet},{label:"Split Rules",icon:SlidersHorizontal},{label:"Profile",icon:UserRound}];
  const openRuleModal = () => { setRuleForm({name:"",percentage:"10",destination:wallets[0]?.name || beneficiaries[0]?.name || "Main Wallet",behavior:"Fixed percentage",priority:String(rules.length+1)}); setModal("rule"); };
  const destinationOptions = [...wallets.map(w=>w.name),...beneficiaries.map(b=>b.name)];
  const chartColors = ["#33a7f5","#144362","#85caf9","#34c759","#ff9538"];
  const activeRules = rules.filter(r=>r.enabled);
  const profileInitial = (profile.name.trim()[0] || "P").toUpperCase();

  return <main className="app-shell">
    <header className="topbar"><div className="brand-inline"><div className="brand-mark">P</div><span className="brand-name">paysplit</span></div><nav className="desktop-nav">{navItems.slice(0,4).map(n=><button key={n.label} className={tab===n.label?"nav-link active":"nav-link"} onClick={()=>setTab(n.label)}>{n.label==="Destinations"?"Destinations":n.label}</button>)}</nav><div className="top-actions"><button className="icon-btn" aria-label="Search" onClick={()=>setSearchOpen(v=>!v)}><Search size={18}/></button><button className="icon-btn" aria-label="Notifications" onClick={()=>notify("You're all caught up.")}><Bell size={18}/></button><button className="profile-trigger" onClick={()=>setTab("Profile")}><span className="avatar">{profileInitial}</span><span>{profile.name.split(" ")[0]}</span><ChevronDown size={14}/></button><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(v=>!v)} aria-label="Open navigation"><Menu/></button></div></header>
    {mobileNav && <div className="mobile-nav">{navItems.map(n=><button key={n.label} onClick={()=>{setTab(n.label);setMobileNav(false)}}><n.icon size={17}/>{n.label}</button>)}</div>}
    {searchOpen && <div className="search-strip"><Search size={17}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search transactions..."/><button onClick={()=>{setQuery("");setSearchOpen(false)}}><X size={17}/></button></div>}
    <div className="page-wrap"><div className="page-heading"><div><span className="eyebrow">PERSONAL FINANCE</span><h1>{tab==="Dashboard"?"Good morning, "+profile.name.split(" ")[0]:tab}</h1><p className="muted">{tab==="Dashboard"?"Here's your salary and money overview.":tab==="Transactions"?"Track every salary credit and split transfer.":tab==="Destinations"?"Manage your wallets and bank beneficiaries.":tab==="Split Rules"?"Decide how your salary should be distributed.":"Manage your personal and account details."}</p></div><div className="heading-actions"><button className="btn outline" onClick={()=>setShowBalance(v=>!v)}>{showBalance?<EyeOff size={16}/>:<Eye size={16}/>} {showBalance?"Hide balances":"Show balances"}</button><button className="btn primary" onClick={()=>setModal("fund")}><Plus size={16}/> Add money</button></div></div>

    {tab==="Dashboard" && <div className="dashboard-grid"><section className="main-column"><div className="stats-grid"><article className="stat-card balance-card"><div className="stat-top"><span>Total wallet balance</span><Wallet size={18}/></div><strong>{showBalance?money(totalBalance):"••••••••"}</strong><small><span className="positive">+8.4%</span> from last month</small><div className="balance-foot"><span>Across {wallets.length} wallets</span><button onClick={()=>setTab("Destinations")}>View wallets <ChevronRight size={14}/></button></div></article><article className="stat-card"><div className="stat-top"><span>Monthly salary</span><CreditCard size={18}/></div><strong>{showBalance?money(profile.salary):"••••••••"}</strong><small>{profile.employer}</small><button className="subtle-link" onClick={()=>{setSalaryForm({employer:profile.employer,salary:String(profile.salary),payday:profile.payday});setModal("salary")}}>Edit salary <ChevronRight size={14}/></button></article><article className="stat-card"><div className="stat-top"><span>Next expected payday</span><CalendarDays size={18}/></div><strong>{profile.payday} Dec</strong><small>In {Math.max(0,28-28)} days · Expected payday</small><button className="subtle-link" onClick={()=>setTab("Profile")}>View salary details <ChevronRight size={14}/></button></article></div>
      <section className="panel allocation-panel"><div className="panel-head"><div><h3>Salary distribution</h3><p className="muted">Your current allocation plan</p></div><button className="text-button" onClick={()=>setTab("Split Rules")}>Manage rules <ChevronRight size={15}/></button></div><div className="distribution"><div className="donut" style={{background:"conic-gradient("+activeRules.map((r,i)=>chartColors[i%chartColors.length]+" "+(activeRules.slice(0,i).reduce((s,x)=>s+x.percentage,0))+"% "+activeRules.slice(0,i+1).reduce((s,x)=>s+x.percentage,0)+"%").join(", ")+", #edf2f6 "+allocated+"% 100%)"}}><div><b>{allocated}%</b><small>allocated</small></div></div><div className="legend">{activeRules.map((r,i)=><div className="legend-row" key={r.id}><span className="legend-dot" style={{background:chartColors[i%chartColors.length]}}/><span>{r.name}</span><b>{r.percentage}%</b></div>)}<div className="legend-row remaining"><span className="legend-dot gray-dot"/><span>Unallocated</span><b>{Math.max(0,100-allocated)}%</b></div></div></div><div className="allocation-warning">{allocated>100?<><AlertCircle size={16}/> Your rules exceed 100%. Adjust them before processing.</>:<><CircleCheck size={16}/> {allocated}% of your salary is assigned. {100-allocated}% remains flexible.</>}</div></section>
      <section className="panel cashflow-panel"><div className="panel-head"><div><h3>Cash flow overview</h3><p className="muted">Monthly plan based on your current salary and rules</p></div><span className="pill neutral">Demo projection</span></div><div className="cashflow-metrics"><div><small>Monthly income</small><b>{money(profile.salary)}</b><span className="cashflow-bar"><i style={{width:"100%"}}/></span></div><div><small>Planned allocations</small><b>{money(Math.min(profile.salary,committedAmount))}</b><span className="cashflow-bar"><i style={{width:Math.min(100,committedAmount/profile.salary*100)+"%"}}/></span></div><div><small>Flexible balance</small><b>{money(Math.max(0,profile.salary-allocatedAmount))}</b><span className="cashflow-bar"><i style={{width:Math.max(0,100-allocated)+"%"}}/></span></div></div></section>
      <section className="panel"><div className="panel-head"><div><h3>Recent activity</h3><p className="muted">Your latest money movements</p></div><button className="text-button" onClick={()=>setTab("Transactions")}>See all <ChevronRight size={15}/></button></div><TransactionList rows={transactions.slice(0,4)} showBalance={showBalance}/></section>
    </section><aside className="side-column"><section className="panel account-panel"><div className="panel-head"><div><h3>Salary account</h3><p className="muted">Your PaySplit receiving account</p></div><Landmark size={19}/></div><div className="bank-card"><div className="bank-card-top"><span>PAYSplit</span><span className="pill warning">Demo account</span></div><b>000 000 0000</b><span>Demo Bank PLC</span><small>{profile.name.toUpperCase()}</small></div><button className="btn outline full" onClick={()=>notify("This is placeholder account information. A banking partner must issue a live virtual account.")}><Copy size={15}/> Copy account details</button><p className="fine-print">Illustrative account details only. Not a live bank account.</p></section><section className="panel"><div className="panel-head"><div><h3>Your wallets</h3><p className="muted">Balances by goal</p></div><button className="text-button" onClick={()=>setTab("Destinations")}>View all</button></div>{wallets.slice(0,4).map(w=><div className="wallet-mini" key={w.id}><span className="wallet-icon"><Wallet size={16}/></span><div><b>{w.name}</b><small>{w.target?Math.min(100,Math.round(w.balance/w.target*100))+"% of target":"No target set"}</small></div><strong>{showBalance?money(w.balance):"••••"}</strong></div>)}</section><section className="panel setup-progress"><div className="panel-head"><div><h3>Setup checklist</h3><p className="muted">You're on your way</p></div><Sparkles size={18}/></div>{["Profile details","Salary information","Create a wallet","Add a beneficiary","Create a split rule"].map((s,i)=><div className="check-row" key={s}><span className="check-circle"><Check size={12}/></span>{s}<span className="done-label">Done</span></div>)}</section></aside></div>}

    {tab==="Transactions" && <section className="panel full-panel"><div className="panel-head"><div><h3>Transaction history</h3><p className="muted">Incoming salary and outgoing split transfers</p></div><button className="btn outline" onClick={()=>notify("Transaction export is available when connected to the transaction service.")}><Download size={15}/> Export</button></div><div className="table-tools"><div className="search-input"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search transactions"/></div><button className="btn outline small" onClick={()=>setQuery("")}><SlidersHorizontal size={15}/> Clear filters</button></div><TransactionList rows={filteredTx} showBalance={showBalance} expanded/></section>}

    {tab==="Destinations" && <section className="panel full-panel"><div className="panel-head"><div><h3>Destinations</h3><p className="muted">Organise money in wallets or send it to bank beneficiaries.</p></div><div className="inline-actions"><button className="btn outline" onClick={()=>setModal("beneficiary")}><Plus size={15}/> Add beneficiary</button><button className="btn primary" onClick={()=>setModal("wallet")}><Plus size={15}/> Create wallet</button></div></div><div className="tabs"><button className={subtab==="Wallets"?"tab active":"tab"} onClick={()=>setSubtab("Wallets")}>Wallets <span>{wallets.length}</span></button><button className={subtab==="Beneficiaries"?"tab active":"tab"} onClick={()=>setSubtab("Beneficiaries")}>Beneficiaries <span>{beneficiaries.length}</span></button></div>{subtab==="Wallets"? <div className="destination-grid">{wallets.map(w=><article className="destination-card" key={w.id}><div className="destination-card-top"><span className="wallet-icon"><Wallet size={18}/></span><button className="icon-btn" onClick={()=>deleteWallet(w.id)} aria-label="Delete wallet"><Trash2 size={16}/></button></div><h3>{w.name}</h3><span className="muted">{w.kind} wallet</span><strong>{showBalance?money(w.balance):"••••••"}</strong>{w.target>0?<><div className="progress-track"><span style={{width:Math.min(100,w.balance/w.target*100)+"%"}}/></div><small>{money(w.balance)} of {money(w.target)} target</small></>:<small>No savings target set</small>}</article>)}</div>:<div className="beneficiary-list">{beneficiaries.map(b=><div className="beneficiary-row" key={b.id}><span className="bank-icon"><Landmark size={19}/></span><div><b>{b.name}</b><small>{b.bank} · {b.account}</small></div><span className="pill success">Saved</span><button className="icon-btn" onClick={()=>deleteBeneficiary(b.id)} aria-label="Delete beneficiary"><Trash2 size={16}/></button></div>)}{beneficiaries.length===0&&<EmptyState title="No beneficiaries yet" text="Add a bank account to send salary allocations to." action="Add beneficiary" onClick={()=>setModal("beneficiary")}/>}</div>}</section>}

    {tab==="Split Rules" && <section className="panel full-panel"><div className="panel-head"><div><h3>Your split strategy</h3><p className="muted">Rules are processed by priority when salary is received.</p></div><button className="btn primary" onClick={openRuleModal}><Plus size={16}/> Create split rule</button></div><div className="rule-summary"><div><span>Allocated</span><b>{allocated}%</b></div><div><span>Unallocated</span><b>{Math.max(0,100-allocated)}%</b></div><div><span>Active rules</span><b>{activeRules.length}</b></div><button className="btn outline" onClick={runDemoSplit}><Sparkles size={15}/> Run demo split</button></div>{allocated>100&&<div className="inline-alert"><AlertCircle size={16}/> Active rules exceed 100%. Disable or reduce rules to continue.</div>}<div className="rules-list">{[...rules].sort((a,b)=>a.priority-b.priority).map((r,i)=><article className={r.enabled?"rule-row":"rule-row disabled"} key={r.id}><div className="priority">{r.priority}</div><div className="rule-info"><b>{r.name}</b><small>{r.behavior} · {r.destination}</small></div><div className="rule-percent">{r.behavior==="Fixed amount"?money(r.percentage):r.behavior==="Remainder of salary"?"Rest":r.percentage+"%"}</div><div className="rule-priority"><label>Priority<select value={r.priority} onChange={e=>updateRule(r.id,{priority:Number(e.target.value)})}>{rules.map((_,j)=><option key={j} value={j+1}>{j+1}</option>)}</select></label></div><label className="switch"><input type="checkbox" checked={r.enabled} onChange={e=>updateRule(r.id,{enabled:e.target.checked})}/><span/></label><button className="icon-btn" onClick={()=>deleteRule(r.id)} aria-label="Delete rule"><Trash2 size={16}/></button></article>)}</div><p className="fine-print">The demo split simulator updates local sample balances and activity only. It does not initiate bank transfers.</p></section>}

    {tab==="Profile" && <div className="profile-grid"><section className="panel"><div className="panel-head"><div><h3>Personal information</h3><p className="muted">Your account profile</p></div><UserRound size={18}/></div><div className="profile-avatar">{profileInitial}</div><label>Full name<input value={profile.name} onChange={e=>setProfile(v=>({...v,name:e.target.value}))}/></label><label>Email address<input value={profile.email} onChange={e=>setProfile(v=>({...v,email:e.target.value}))}/></label><label>Phone number<input value={profile.phone} onChange={e=>setProfile(v=>({...v,phone:e.target.value}))}/></label><button className="btn primary" onClick={()=>notify("Profile saved locally.")}>Save changes</button></section><section className="panel"><div className="panel-head"><div><h3>Salary information</h3><p className="muted">Your employer and payday details</p></div><CreditCard size={18}/></div><div className="detail-row"><span>Employer</span><b>{profile.employer}</b></div><div className="detail-row"><span>Monthly salary</span><b>{money(profile.salary)}</b></div><div className="detail-row"><span>Expected payday</span><b>{profile.payday}th of each month</b></div><button className="btn outline full" onClick={()=>{setSalaryForm({employer:profile.employer,salary:String(profile.salary),payday:profile.payday});setModal("salary")}}>Edit salary details</button><div className="separator"/><h3>Virtual bank account</h3><div className="bank-card"><div className="bank-card-top"><span>PAYSplit</span><span className="pill warning">Demo account</span></div><b>000 000 0000</b><span>Demo Bank PLC</span><small>{profile.name.toUpperCase()}</small></div><p className="fine-print">A live virtual account must be provisioned by a licensed banking partner.</p></section><section className="panel"><div className="panel-head"><div><h3>Account & security</h3><p className="muted">Manage account access</p></div><ShieldCheck size={18}/></div><div className="setting-row"><div><b>Identity verification</b><small>Demo verification status</small></div><span className="pill warning">Not verified</span></div><div className="setting-row"><div><b>Notifications</b><small>Salary and split updates</small></div><button className="btn outline small" onClick={()=>notify("Notification preferences are saved in this demo only.")}>Manage</button></div><div className="setting-row"><div><b>Privacy and security</b><small>Password and access settings</small></div><button className="btn outline small" onClick={()=>notify("Connect an authentication provider to manage security.")}>Manage</button></div><button className="btn danger-outline full" onClick={()=>{localStorage.removeItem("paysplit-setup-complete");setStage("auth");setAuthMode("login")}}><LogOut size={15}/> Sign out</button></section></div>}
    <footer className="app-footer"><span>© 2026 PaySplit</span><span>Built for clearer salary management</span><button onClick={()=>notify("Help centre integration is not configured yet.")}><CircleHelp size={14}/> Help & support</button></footer></div>

    {modal && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><section className="modal"><div className="modal-head"><div><span className="eyebrow">PAYSPLIT</span><h2>{modal==="wallet"?"Create a wallet":modal==="beneficiary"?"Add beneficiary":modal==="rule"?"Create split rule":modal==="salary"?"Edit salary details":"Add money"}</h2></div><button className="icon-btn" onClick={()=>setModal(null)}><X/></button></div>
      {modal==="wallet"&&<><label>Wallet name<input value={walletForm.name} onChange={e=>setWalletForm(v=>({...v,name:e.target.value}))} placeholder="e.g. School fees"/></label><label>Wallet type<select value={walletForm.kind} onChange={e=>setWalletForm(v=>({...v,kind:e.target.value}))}><option>Savings</option><option>Bills</option><option>Spending</option><option>Emergency</option><option>Other</option></select></label><label>Savings target (₦)<input type="number" value={walletForm.target} onChange={e=>setWalletForm(v=>({...v,target:e.target.value}))} placeholder="Optional"/></label><button className="btn primary full" onClick={addWallet}>Create wallet</button></>}
      {modal==="beneficiary"&&<><label>Beneficiary name<input value={beneficiaryForm.name} onChange={e=>setBeneficiaryForm(v=>({...v,name:e.target.value}))} placeholder="e.g. Landlord"/></label><label>Bank<select value={beneficiaryForm.bank} onChange={e=>setBeneficiaryForm(v=>({...v,bank:e.target.value}))}><option value="">Select bank</option>{["Access Bank","GTBank","Zenith Bank","First Bank","UBA","Fidelity Bank","Stanbic IBTC","FCMB","Union Bank","Wema Bank","Sterling Bank","Other"].map(b=><option key={b}>{b}</option>)}</select></label><label>10-digit account number<input value={beneficiaryForm.account} onChange={e=>setBeneficiaryForm(v=>({...v,account:e.target.value.replace(/\D/g,"").slice(0,10)}))} placeholder="0123456789" maxLength={10}/></label><div className="inline-alert"><ShieldCheck size={15}/> Account-name validation requires a connected bank verification service.</div><button className="btn primary full" onClick={addBeneficiary}>Save beneficiary</button></>}
      {modal==="rule"&&<><label>Rule name<input value={ruleForm.name} onChange={e=>setRuleForm(v=>({...v,name:e.target.value}))} placeholder="e.g. Monthly savings"/></label><label>Allocation behaviour<select value={ruleForm.behavior} onChange={e=>setRuleForm(v=>({...v,behavior:e.target.value}))}><option>Fixed percentage</option><option>Fixed amount</option><option>Remainder of salary</option></select></label><label>{ruleForm.behavior==="Fixed amount"?"Amount (₦)":"Percentage (%)"}<input type="number" value={ruleForm.percentage} onChange={e=>setRuleForm(v=>({...v,percentage:e.target.value}))}/></label><label>Destination<select value={ruleForm.destination} onChange={e=>setRuleForm(v=>({...v,destination:e.target.value}))}>{destinationOptions.map(d=><option key={d}>{d}</option>)}</select></label><label>Priority<select value={ruleForm.priority} onChange={e=>setRuleForm(v=>({...v,priority:e.target.value}))}>{Array.from({length:rules.length+1},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label><button className="btn primary full" onClick={addRule}>Save split rule</button></>}
      {modal==="salary"&&<><label>Employer name<input value={salaryForm.employer} onChange={e=>setSalaryForm(v=>({...v,employer:e.target.value}))}/></label><label>Monthly salary (₦)<input type="number" value={salaryForm.salary} onChange={e=>setSalaryForm(v=>({...v,salary:e.target.value}))}/></label><label>Expected payday<select value={salaryForm.payday} onChange={e=>setSalaryForm(v=>({...v,payday:e.target.value}))}>{Array.from({length:31},(_,i)=><option key={i} value={String(i+1)}>{i+1}</option>)}</select></label><button className="btn primary full" onClick={updateSalary}>Save salary details</button></>}
      {modal==="fund"&&<><div className="fund-note"><AlertCircle/><p>Cash deposits and bank transfers are not connected in this demo. A payment/virtual-account partner is required to receive real funds.</p></div><label>Amount (₦)<input type="number" placeholder="Enter amount" disabled/></label><button className="btn primary full" disabled>Continue to deposit</button></>}
    </section></div>}
    {notice&&<div className="toast">{notice}</div>}
  </main>;
}

function TransactionList({rows,showBalance,expanded=false}:{rows:Tx[];showBalance:boolean;expanded?:boolean}) {
  if (!rows.length) return <EmptyState title="No transactions found" text="Your salary credits and split transfers will appear here." />;
  return <div className={expanded?"transaction-list expanded":"transaction-list"}>{rows.map(t=><div className="transaction-row" key={t.id}><span className={t.direction==="in"?"transaction-icon incoming":"transaction-icon outgoing"}>{t.direction==="in"?<ArrowDownLeft size={18}/>:<ArrowUpRight size={18}/>}</span><div className="transaction-info"><b>{t.title}</b><small>{t.detail}</small></div><div className="transaction-date">{t.date}</div><span className={t.status==="Completed"?"pill success":"pill warning"}>{t.status}</span><strong className={t.direction==="in"?"amount-in":"amount-out"}>{t.direction==="in"?"+":"−"}{showBalance?money(t.amount):"••••••"}</strong></div>)}</div>;
}
function EmptyState({title,text,action,onClick}:{title:string;text:string;action?:string;onClick?:()=>void}) {
  return <div className="empty-state"><div className="empty-icon"><Wallet size={22}/></div><b>{title}</b><p>{text}</p>{action&&<button className="btn primary" onClick={onClick}>{action}</button>}</div>;
}