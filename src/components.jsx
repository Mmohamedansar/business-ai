import {useState} from 'react'
import {BarChart,Bar,LineChart,Line,PieChart,Pie,Cell,XAxis,YAxis,Tooltip,Legend,CartesianGrid,ResponsiveContainer} from 'recharts'

const cls=s=>/Low|Pending|Ordered|In Progress|Draft|Lead|To Do|Contract|Medium/.test(s)?'wn':/Active|Paid|Delivered|Done|Received|Full-time|In Stock|Shipped|^Low$/.test(s)?'ok':'er'
export const Badge=({s})=><span className={'bd '+cls(s)}>{s}</span>
export const Card=({title,children})=><div className="c">{title&&<h3>{title}</h3>}{children}</div>
export const Kpi=({label,value})=><div className="c"><div className="k">{label}</div><div className="v">{value}</div></div>
export const Table=({heads,rows})=>(
  <div className="tw"><table><thead><tr>{heads.map(h=><th key={h}>{h}</th>)}</tr></thead>
  <tbody>{rows.length?rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>):<tr><td>No records</td></tr>}</tbody></table></div>)
export const Toolbar=({children})=><div className="tb">{children}</div>
export const Spacer=()=><span className="sp"/>
export const PageHead=({title,sub})=><><h2>{title}</h2><div className="sub">{sub}</div></>

const COLORS=['#3b6cf6','#16a34a','#f59e0b','#dc2626','#8b5cf6','#0ea5e9']
export function Chart({data,keys,type='bar',height=220}){
  const C=type==='line'?LineChart:BarChart
  return <ResponsiveContainer width="100%" height={height}><C data={data}>
    <CartesianGrid strokeDasharray="3 3" stroke="var(--bd)"/><XAxis dataKey="name" fontSize={11}/><YAxis fontSize={11}/>
    <Tooltip/>{keys.length>1&&<Legend/>}
    {keys.map((k,i)=>type==='line'
      ?<Line key={k.k} type="monotone" dataKey={k.k} name={k.name} stroke={COLORS[i]} strokeWidth={2.5}/>
      :<Bar key={k.k} dataKey={k.k} name={k.name} fill={COLORS[i]} radius={[4,4,0,0]}/>)}
  </C></ResponsiveContainer>
}
export const PieBox=({data})=><ResponsiveContainer width="100%" height={220}><PieChart>
  <Pie data={data} dataKey="value" nameKey="name" outerRadius={80} label>{data.map((_,i)=><Cell key={i} fill={COLORS[i%6]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer>

export function Modal({children}){return <div id="md" className="on"><div className="c">{children}</div></div>}

export function FormModal({title,fields,values,onSave,onClose}){
  const [v,setV]=useState(values),[err,setErr]=useState('')
  const save=()=>{
    const o={}
    for(const f of fields){
      let x=String(v[f.k]??'').trim()
      if(!x)return setErr(f.l+' is required')
      if(f.type==='number'){x=Number(x);if(isNaN(x)||x<0)return setErr(f.l+' must be a valid number')}
      o[f.k]=x
    }
    onSave(o)
  }
  return <Modal><h3>{title}</h3>
    {fields.map(f=><div key={f.k}><label>{f.l}</label>
      {f.opts?<select value={v[f.k]??f.opts[0]} onChange={e=>setV({...v,[f.k]:e.target.value})}>{f.opts.map(o=><option key={o}>{o}</option>)}</select>
      :<input type={f.type||'text'} value={v[f.k]??''} onChange={e=>setV({...v,[f.k]:e.target.value})}/>}</div>)}
    {err&&<div className="er2">{err}</div>}
    <Toolbar><Spacer/><button onClick={onClose}>Cancel</button><button className="p" onClick={save}>Save</button></Toolbar></Modal>
}
export const Confirm=({text,onYes,onClose})=><Modal><h3>Are you sure?</h3><p>{text}</p>
  <Toolbar><Spacer/><button onClick={onClose}>Cancel</button><button className="p" onClick={onYes}>Delete</button></Toolbar></Modal>
