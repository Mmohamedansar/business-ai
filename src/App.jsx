import {createContext,useContext,useEffect,useState} from 'react'
import {M,REV,EXP,CG,SG,D as D0} from './data'
import {Badge,Card,Kpi,Table,Toolbar,Spacer,PageHead,Chart,PieBox,Modal,FormModal,Confirm} from './components'

const Cx=createContext()
const useApp=()=>{const x=useContext(Cx);return {...x,f:n=>x.s.cur+Number(n).toLocaleString('en-IN')}}
const stat=p=>p.stock===0?'Out of Stock':p.stock<=10?'Low Stock':'In Stock'
const expCats=tx=>{const m={};tx.filter(t=>t.a<0).forEach(t=>m[t.cat]=(m[t.cat]||0)-t.a);return Object.entries(m).map(([name,value])=>({name,value}))}
const Sel=({value,opts,onChange,all})=><select value={value} onChange={e=>onChange(e.target.value)}>{all&&<option value="">{all}</option>}{opts.map(o=><option key={o}>{o}</option>)}</select>

function Dashboard(){
  const {db,f}=useApp(),low=db.prod.filter(p=>p.stock<=10),mk=(a)=>M.map((m,i)=>({name:m,...a(i)}))
  return <><PageHead title="Dashboard" sub="Business overview (sample data)"/>
  <div className="g g4"><Kpi label="Revenue" value={f(1245000)}/><Kpi label="Net profit" value={f(325000)}/><Kpi label="Expenses" value={f(580000)}/><Kpi label="Outstanding invoices" value={f(145000)}/>
    <Kpi label="Total customers" value="248"/><Kpi label="Total products" value="156"/><Kpi label="Low-stock products" value="8"/><Kpi label="Pending orders" value="23"/></div>
  <div className="g g2"><Card title="Monthly revenue (thousands)"><Chart data={mk(i=>({r:REV[i]}))} keys={[{k:'r',name:'Revenue'}]}/></Card>
    <Card title="Sales vs expenses (thousands)"><Chart data={mk(i=>({s:REV[i],e:EXP[i]}))} keys={[{k:'s',name:'Sales'},{k:'e',name:'Expenses'}]}/></Card></div>
  <div className="g g2">
    <Card title="Recent transactions"><Table heads={['Date','Item','Amount']} rows={db.tx.slice(0,4).map(t=>[t.d,t.n,<b style={{color:t.a>0?'var(--ok)':'var(--er)'}}>{f(t.a)}</b>])}/></Card>
    <Card title="Top-selling products"><Table heads={['Product','Units']} rows={[...db.prod].sort((a,b)=>b.sold-a.sold).slice(0,4).map(p=>[p.name,p.sold])}/></Card>
    <Card title="Low-stock alerts">{low.map(p=><div className="tg" key={p.id}><span>{p.name}</span><Badge s={stat(p)}/></div>)}</Card>
    <Card title="Recent activity">{['Order SO-502 placed by Kaveri Foods','Invoice INV-102 marked overdue','Purchase order #3 received','Task “Update support FAQ” completed'].map(x=><div className="tg" key={x}>{x}</div>)}</Card></div></>
}

function AI(){
  const {db,f}=useApp(),[chat,setChat]=useState([]),[q,setQ]=useState('')
  const reply=t=>{const l=t.toLowerCase()
    if(/summar|perform/.test(l))return `Simulated insight: revenue over six months is ${f(1245000)}, up from ${f(165000)} in Jul to ${f(262000)} in Dec. Expenses are ${f(580000)} and net profit ${f(325000)}.`
    if(/stock/.test(l))return 'Low or out of stock: '+db.prod.filter(p=>p.stock<=10).map(p=>`${p.name} (${p.stock})`).join(', ')+'.'
    if(/top|best|sell/.test(l))return 'Top sellers by units: '+[...db.prod].sort((a,b)=>b.sold-a.sold).slice(0,3).map(p=>`${p.name} (${p.sold})`).join(', ')+'.'
    if(/expens|reduce|cost/.test(l)){const e=expCats(db.tx).sort((a,b)=>b.value-a.value)[0];return `Simulated insight: ${e.name} is the largest listed expense (${f(e.value)}). Review it first, renegotiate supplier terms and trim marketing spend that does not convert.`}
    return 'Demo assistant: try asking about performance, low stock, top sellers or expenses.'}
  const ask=t=>{t=t.trim();if(!t)return;setChat(c=>[...c,{u:1,t},{t:reply(t)}]);setQ('')}
  return <><PageHead title="AI Intelligence" sub="Simulated assistant: rule-based replies from sample data, not real Claude output."/>
  <div className="c"><Toolbar>{['Summarize this month’s business performance.','Which products are low in stock?','What are our top-selling products?','How can we reduce expenses?'].map(s=><button key={s} onClick={()=>ask(s)}>{s}</button>)}</Toolbar>
    <div style={{minHeight:160}}>{chat.length?chat.map((m,i)=><div key={i} className={'msg '+(m.u?'u':'a')}>{m.t}</div>):<div className="k">Pick a suggested question or type your own.</div>}</div>
    <Toolbar><input style={{flex:1}} value={q} placeholder="Ask about your demo business…" onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&ask(q)}/><button className="p" onClick={()=>ask(q)}>Ask</button></Toolbar></div></>
}

const CF=[{k:'name',l:'Name'},{k:'email',l:'Email'},{k:'status',l:'Status',opts:['Active','Lead','Inactive']}]
function Sales(){
  const {db,up,f}=useApp(),[q,setQ]=useState(''),[st,setSt]=useState(''),[m,setM]=useState(null)
  const list=db.cust.filter(c=>(c.name+c.email).toLowerCase().includes(q.toLowerCase())&&(!st||c.status===st))
  return <><PageHead title="Sales & CRM" sub="Customers and sales orders (changes last for this session)"/>
  <Toolbar><input placeholder="Search customers…" value={q} onChange={e=>setQ(e.target.value)}/><Sel value={st} all="All statuses" opts={['Active','Lead','Inactive']} onChange={setSt}/><Spacer/><button className="p" onClick={()=>setM({})}>+ Add customer</button></Toolbar>
  <Card><Table heads={['Customer','Email','Status','Orders','Lifetime value','']} rows={list.map(c=>[c.name,c.email,<Badge s={c.status}/>,c.orders,f(c.spent),<><button onClick={()=>setM({c})}>Edit</button> <button className="d" onClick={()=>setM({c,del:1})}>Delete</button></>])}/></Card><br/>
  <Card title="Sales orders"><Table heads={['Order','Customer','Total','Date','Status']} rows={db.ord.map(o=>[o.id,o.c,f(o.t),o.d,<Badge s={o.s}/>])}/></Card>
  {m?.del&&<Confirm text={`Remove ${m.c.name}?`} onClose={()=>setM(null)} onYes={()=>{up('cust',l=>l.filter(x=>x.id!==m.c.id));setM(null)}}/>}
  {m&&!m.del&&<FormModal title={m.c?'Edit customer':'Add customer'} fields={CF} values={m.c||{}} onClose={()=>setM(null)} onSave={o=>{up('cust',l=>m.c?l.map(x=>x.id===m.c.id?{...x,...o}:x):[...l,{id:Date.now(),orders:0,spent:0,...o}]);setM(null)}}/>}</>
}

const PF=[{k:'name',l:'Name'},{k:'sku',l:'SKU'},{k:'cat',l:'Category'},{k:'price',l:'Price',type:'number'},{k:'stock',l:'Stock',type:'number'},{k:'supplier',l:'Supplier'}]
function Inventory(){
  const {db,up,f}=useApp(),[q,setQ]=useState(''),[c,setC]=useState(''),[m,setM]=useState(null)
  const list=db.prod.filter(p=>(p.name+p.sku).toLowerCase().includes(q.toLowerCase())&&(!c||p.cat===c))
  const adj=(id,d)=>up('prod',l=>l.map(p=>p.id===id?{...p,stock:Math.max(0,p.stock+d)}:p))
  return <><PageHead title="Inventory" sub="Products and stock levels"/>
  <Toolbar><input placeholder="Search name or SKU…" value={q} onChange={e=>setQ(e.target.value)}/><Sel value={c} all="All categories" opts={[...new Set(db.prod.map(p=>p.cat))]} onChange={setC}/><Spacer/><button className="p" onClick={()=>setM({})}>+ Add product</button></Toolbar>
  <Card><Table heads={['Product','SKU','Category','Price','Stock','Status','Supplier','']} rows={list.map(p=>[p.name,p.sku,p.cat,f(p.price),<><button onClick={()=>adj(p.id,-1)}>−</button> <b>{p.stock}</b> <button onClick={()=>adj(p.id,1)}>+</button></>,<Badge s={stat(p)}/>,p.supplier,<button onClick={()=>setM({p})}>Edit</button>])}/></Card>
  {m&&<FormModal title={m.p?'Edit product':'Add product'} fields={PF} values={m.p||{}} onClose={()=>setM(null)} onSave={o=>{up('prod',l=>m.p?l.map(x=>x.id===m.p.id?{...x,...o}:x):[...l,{id:Date.now(),sold:0,...o}]);setM(null)}}/>}</>
}

function Procurement(){
  const {db,up,f}=useApp(),[m,setM]=useState(false)
  return <><PageHead title="Procurement" sub="Suppliers and purchase orders"/>
  <Toolbar><Spacer/><button className="p" onClick={()=>setM(true)}>+ New purchase order</button></Toolbar>
  <Card><Table heads={['PO','Supplier','Total','Ordered','Expected','Status']} rows={db.po.map(o=>['#'+o.id,o.sup,f(o.total),o.date,o.exp,<Sel value={o.s} opts={['Draft','Ordered','Received','Cancelled']} onChange={v=>up('po',l=>l.map(x=>x.id===o.id?{...x,s:v}:x))}/>])}/></Card><br/>
  <Card title="Suppliers">{db.sup.map(s=><div className="tg" key={s}>{s}<span className="k">{db.po.filter(o=>o.sup===s).length} orders</span></div>)}</Card>
  {m&&<FormModal title="New purchase order" fields={[{k:'sup',l:'Supplier',opts:db.sup},{k:'total',l:'Total',type:'number'},{k:'date',l:'Order date'},{k:'exp',l:'Expected delivery'}]} values={{date:'09 Dec'}} onClose={()=>setM(false)} onSave={o=>{up('po',l=>[...l,{id:l.length+1,s:'Draft',...o}]);setM(false)}}/>}</>
}

function Finance(){
  const {db,f,s}=useApp(),[c,setC]=useState(''),[inv,setInv]=useState(null),cats=expCats(db.tx)
  const sum=fn=>db.tx.filter(fn).reduce((a,t)=>a+t.a,0)
  return <><PageHead title="Finance" sub="Income, expenses and invoices"/>
  <div className="g g4"><Kpi label="Income (listed)" value={f(sum(t=>t.a>0))}/><Kpi label="Expenses (listed)" value={f(-sum(t=>t.a<0))}/><Kpi label="Outstanding" value={f(db.inv.filter(i=>i.s!=='Paid').reduce((a,i)=>a+i.a,0))}/></div>
  <div className="g g2"><Card title="Monthly financials (thousands)"><Chart data={M.map((m,i)=>({name:m,i:REV[i],e:EXP[i]}))} keys={[{k:'i',name:'Income'},{k:'e',name:'Expenses'}]}/></Card><Card title="Expense categories"><PieBox data={cats}/></Card></div>
  <Card><Toolbar><h3 style={{margin:0}}>Transactions</h3><Spacer/><Sel value={c} all="All categories" opts={['Sales',...cats.map(x=>x.name)]} onChange={setC}/></Toolbar>
    <Table heads={['Date','Description','Category','Amount']} rows={db.tx.filter(t=>!c||t.cat===c).map(t=>[t.d,t.n,t.cat,f(t.a)])}/></Card><br/>
  <Card title="Invoices"><Table heads={['Invoice','Customer','Amount','Status','']} rows={db.inv.map(i=>[i.id,i.c,f(i.a),<Badge s={i.s}/>,<button onClick={()=>setInv(i)}>Preview</button>])}/></Card>
  {inv&&<Modal><h3>Invoice {inv.id}</h3><p><b>{s.biz}</b><br/>Billed to: {inv.c}<br/>Status: {inv.s}</p><Table heads={['Description','Amount']} rows={[['Goods supplied (sample)',f(inv.a)],[<b>Total</b>,<b>{f(inv.a)}</b>]]}/>
    <p className="k">Sample invoice for demonstration only.</p><Toolbar><Spacer/><button onClick={()=>window.print()}>Print</button><button className="p" onClick={()=>setInv(null)}>Close</button></Toolbar></Modal>}</>
}

function Employees(){const {db}=useApp();return <><PageHead title="Employees" sub="Sample directory"/><Card><Table heads={['Name','Department','Designation','Contact','Status']} rows={db.emp.map(e=>[e.n,e.dep,e.des,e.ph,<Badge s={e.s}/>])}/></Card></>}

function Tasks(){
  const {db,up}=useApp(),[m,setM]=useState(false)
  return <><PageHead title="Tasks & Projects" sub="Assign and track work"/><Toolbar><Spacer/><button className="p" onClick={()=>setM(true)}>+ Add task</button></Toolbar>
  <Card><Table heads={['Task','Assignee','Priority','Due','Status']} rows={db.task.map(t=>[t.t,t.who,<Badge s={t.p==='High'?'Overdue':t.p}/>,t.due,<Sel value={t.s} opts={['To Do','In Progress','Done']} onChange={v=>up('task',l=>l.map(x=>x.id===t.id?{...x,s:v}:x))}/>])}/></Card>
  {m&&<FormModal title="Add task" fields={[{k:'t',l:'Title'},{k:'who',l:'Assignee',opts:db.emp.map(e=>e.n)},{k:'p',l:'Priority',opts:['High','Medium','Low']},{k:'due',l:'Due date'}]} values={{}} onClose={()=>setM(false)} onSave={o=>{up('task',l=>[...l,{id:Date.now(),s:'To Do',...o}]);setM(false)}}/>}</>
}

function Reports(){
  const {db}=useApp(),[n,setN]=useState(6),sl=a=>M.slice(-n).map((m,i)=>({name:m,v:a.slice(-n)[i]}))
  const csv=()=>{const t='Month,Revenue(k),Expenses(k)\n'+M.slice(-n).map((m,i)=>[m,REV.slice(-n)[i],EXP.slice(-n)[i]].join(',')).join('\n')
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='report.csv';a.click()}
  return <><PageHead title="Reports & Analytics" sub="Sample data, filter by period"/>
  <Toolbar><select value={n} onChange={e=>setN(+e.target.value)}><option value={3}>Last 3 months</option><option value={6}>Last 6 months</option></select><Spacer/><button className="p" onClick={csv}>Export CSV</button></Toolbar>
  <div className="g g2"><Card title="Monthly revenue (k)"><Chart data={sl(REV)} keys={[{k:'v',name:'Revenue'}]}/></Card><Card title="Sales growth (%)"><Chart type="line" data={sl(SG)} keys={[{k:'v',name:'Growth'}]}/></Card>
    <Card title="Product performance (units)"><Chart data={db.prod.map(p=>({name:p.name.split(' ')[0],v:p.sold}))} keys={[{k:'v',name:'Units'}]}/></Card><Card title="Expense distribution"><PieBox data={expCats(db.tx)}/></Card>
    <Card title="Customer growth"><Chart type="line" data={sl(CG)} keys={[{k:'v',name:'Customers'}]}/></Card></div></>
}

function Automations(){
  const {db,up}=useApp()
  return <><PageHead title="Automations" sub="Simulated automations: toggles change the interface only, nothing runs."/>
  <Card>{db.auto.map((a,i)=><div className="tg" key={a.n}><div><b>{a.n}</b><div className="k">{a.d} · simulated</div></div><button className={a.on?'p':''} onClick={()=>up('auto',l=>l.map((x,j)=>j===i?{...x,on:!x.on}:x))}>{a.on?'On':'Off'}</button></div>)}</Card></>
}

function Notifications(){
  const {db}=useApp(),n=[...db.prod.filter(p=>p.stock<=10).map(p=>`Low stock: ${p.name} (${p.stock} left)`),...db.inv.filter(i=>i.s==='Overdue').map(i=>`Overdue invoice ${i.id} from ${i.c}`),...db.task.filter(t=>t.s!=='Done'&&t.p==='High').map(t=>`Task due ${t.due}: ${t.t}`)]
  return <><PageHead title="Notifications" sub="Generated from sample data"/><Card>{n.map(x=><div className="tg" key={x}>{x}</div>)}</Card></>
}

function Settings(){
  const {s,setS}=useApp()
  return <><PageHead title="Settings" sub="Saved in this browser (localStorage)"/>
  <div className="c" style={{maxWidth:480}}><label>Business name</label><input style={{width:'100%'}} value={s.biz} onChange={e=>setS({...s,biz:e.target.value})}/><br/><br/>
    <label>Currency symbol</label><Sel value={s.cur} opts={['₹','$','€']} onChange={v=>setS({...s,cur:v})}/><br/><br/>
    <label>Theme</label><select value={s.theme} onChange={e=>setS({...s,theme:e.target.value})}><option value="">System</option><option value="light">Light</option><option value="dark">Dark</option></select><br/><br/>
    {Object.keys(s.nf).map(k=><div className="tg" key={k}>{k[0].toUpperCase()+k.slice(1)} notifications<input type="checkbox" checked={s.nf[k]} onChange={e=>setS({...s,nf:{...s.nf,[k]:e.target.checked}})}/></div>)}</div></>
}

const NAV=[['dashboard','▦ Dashboard',Dashboard],['ai','✦ AI Intelligence',AI],['sales','☺ Sales & CRM',Sales],['inventory','▣ Inventory',Inventory],['procurement','⇄ Procurement',Procurement],['finance','₹ Finance',Finance],['employees','☻ Employees',Employees],['tasks','✓ Tasks & Projects',Tasks],['reports','▥ Reports & Analytics',Reports],['automations','⚙ Automations',Automations],['notifications','🔔 Notifications',Notifications],['settings','☰ Settings',Settings]]
const DEF={biz:'Business.ai',cur:'₹',theme:'',nf:{email:true,push:false,digest:true}}

export default function App(){
  const [db,setDb]=useState(D0),[page,setPage]=useState(location.hash.slice(1)||'dashboard')
  const [s,setS]=useState(()=>{try{return {...DEF,...JSON.parse(localStorage.getItem('bai-settings'))}}catch{return DEF}})
  useEffect(()=>{const h=()=>setPage(location.hash.slice(1)||'dashboard');addEventListener('hashchange',h);return()=>removeEventListener('hashchange',h)},[])
  useEffect(()=>{const r=document.documentElement;s.theme?r.dataset.theme=s.theme:delete r.dataset.theme;try{localStorage.setItem('bai-settings',JSON.stringify(s))}catch{}},[s])
  const up=(k,fn)=>setDb(d=>({...d,[k]:fn(d[k])}))
  const Page=(NAV.find(n=>n[0]===page)||NAV[0])[2]
  return <Cx.Provider value={{db,up,s,setS}}>
    <nav id="nav"><h1>{s.biz}</h1>{NAV.map(([id,l])=><a key={id} href={'#'+id} className={id===page?'on':''}>{l}</a>)}</nav>
    <main><div className="demo">Demonstration data only. Nothing here is live and automations and AI replies are simulated.</div><Page/></main></Cx.Provider>
}
