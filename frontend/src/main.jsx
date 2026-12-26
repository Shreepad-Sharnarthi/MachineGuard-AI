import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
const API=import.meta.env.VITE_API_URL||'https://machineguard-ai-vocy.onrender.com';
const MACHINES=[{id:'machine-1',name:'CNC Milling Unit',loc:'Plant A · Bay 1',icon:'⚙️'},{id:'machine-2',name:'Hydraulic Press',loc:'Plant A · Bay 2',icon:'🏭'},{id:'machine-3',name:'Air Compressor',loc:'Plant B · Bay 1',icon:'💨'}];
const SENSORS=[{k:'temperature_c',label:'Temperature',unit:'°C',color:'#fb923c',icon:'🌡️'},{k:'vibration_mm_s',label:'Vibration',unit:'mm/s',color:'#38bdf8',icon:'📳'},{k:'pressure_bar',label:'Pressure',unit:'bar',color:'#a78bfa',icon:'🎛️'},{k:'rpm',label:'Speed',unit:'RPM',color:'#34d399',icon:'🔄'}];
function Chart({data,k,color}){
 const w=560,h=150,p=14; if(!data.length) return <div className="empty">Waiting for telemetry…</div>;
 const vals=data.map(d=>d[k]),min=Math.min(...vals),max=Math.max(...vals),rg=(max-min)||1;
 const pts=data.map((d,i)=>[p+i*(w-2*p)/Math.max(data.length-1,1),h-p-((d[k]-min)/rg)*(h-2*p)]);
 const line=pts.map(p=>p.join(',')).join(' ');
 const area=`${p},${h-p} ${line} ${w-p},${h-p}`;
 return <svg viewBox={`0 0 ${w} ${h}`} className="chart"><defs><linearGradient id={'g'+k} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".45"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs>
 {[0.25,0.5,0.75].map(f=><line key={f} x1={p} x2={w-p} y1={h*f} y2={h*f} className="grid"/>)}
 <polygon points={area} fill={`url(#g${k})`}/><polyline points={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round"/>
 {data.map((d,i)=>d.is_anomaly&&<circle key={i} cx={pts[i][0]} cy={pts[i][1]} r="5" fill="#f87171" stroke="#fff" strokeWidth="1.5"/>)}
 <circle cx={pts.at(-1)[0]} cy={pts.at(-1)[1]} r="4" fill={color}/></svg>}
function Gauge({v}){const r=80,c=2*Math.PI*r,off=c*(1-v/100);const col=v>=75?'#34d399':v>=55?'#fbbf24':'#f87171';
 return <div className="gauge"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r={r} className="track"/><circle cx="100" cy="100" r={r} fill="none" stroke={col} strokeWidth="14" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={off} transform="rotate(-90 100 100)"/></svg><div className="gaugeC"><b style={{color:col}}>{Math.round(v)}</b><span>HEALTH SCORE</span></div></div>}

function CmapssPanel(){
 const [info,setInfo]=useState(null),[res,setRes]=useState(null),[busy,setBusy]=useState(false),[err,setErr]=useState('');
 const refresh=()=>fetch(`${API}/api/v1/ml/model-info`).then(r=>r.json()).then(setInfo).catch(()=>setErr('API waking up — retry shortly'));
 useEffect(()=>{refresh();const t=setInterval(refresh,15000);return()=>clearInterval(t)},[]);
 const run=async()=>{setBusy(true);setErr('');setRes(null);try{
   const sr=await fetch(`${API}/api/v1/ml/sample-engine`);
   if(!sr.ok) throw new Error('Model still training on server — wait ~1 min and retry');
   const sample=await sr.json();
   const pr=await fetch(`${API}/api/v1/ml/predict-rul`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({engine_id:sample.engine_id,history:sample.history})});
   if(!pr.ok) throw new Error('Prediction failed — model may still be training');
   const pred=await pr.json();
   setRes({sample,pred}); refresh();
 }catch(e){setErr(e.message)} setBusy(false)};
 const m=info?.metrics;
 return <section className="card cmapss">
  <div className="chead"><h3>✈️ NASA C-MAPSS Trained Model <span className="badge2">separate from simulator above</span></h3>
  <span className={'pill '+(info?.status==='ready'?'on':'off')}>● {info?info.status:'connecting'}</span></div>
  <p className="muted">Gradient-boosting RUL + Isolation Forest trained on NASA turbofan degradation data (21 sensors, 212 rolling/lag/trend features). The machines above are a 4-sensor simulator demo — this panel runs the real trained model on a held-out NASA test engine.</p>
  {m&&<div className="mlstats">
   <div><span>RUL RMSE (NASA test)</span><b>{m.rul_official_test_rmse_cycles} cycles</b></div>
   <div><span>RUL MAE</span><b>{m.rul_official_test_mae_cycles} cycles</b></div>
   <div><span>Anomaly F1</span><b>{m.anomaly_validation_f1}</b></div>
   <div><span>Model</span><b>{info.model_version}</b></div>
  </div>}
  <div className="btns"><button className="btn primary" disabled={busy} onClick={run}>{busy?'Running model…':'▶ Run sample NASA engine'}</button></div>
  {err&&<p className="warn">⚠️ {err}</p>}
  {res&&<div className="mlresult">
   <div><span>Engine</span><b>{res.sample.engine_id} · {res.pred.cycles_used} cycles</b></div>
   <div><span>Predicted RUL</span><b>{res.pred.predicted_rul_cycles} cycles</b></div>
   <div><span>True RUL (NASA)</span><b>{res.sample.true_rul_cycles} cycles</b></div>
   <div><span>Anomaly</span><b>{res.pred.is_anomaly?'🔴 Yes':'🟢 No'} (score {res.pred.anomaly_score})</b></div>
  </div>}
 </section>}

function App(){
 const [mid,setMid]=useState('machine-1'),[rows,setRows]=useState([]),[model,setModel]=useState(null),[online,setOnline]=useState(null),[busy,setBusy]=useState(false),[live,setLive]=useState(true),[msg,setMsg]=useState('');
 const load=async(id=mid,rate=0.05,count=60)=>{setBusy(true);try{
   const r=await fetch(`${API}/api/v1/machines/${id}/simulate`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({count,seed:Math.floor(Math.random()*99999),anomaly_rate:rate})});
   const d=await r.json(); setRows(d.readings||[]); setOnline(true); setMsg(rate>0.2?`⚠️ Fault injected — ${d.anomalies} anomalies detected by AI`:`✅ ${d.generated} readings · ${d.anomalies} anomalies`);
 }catch{setOnline(false);setMsg('Backend waking up (free tier) — retry in ~50s')} setBusy(false)};
 useEffect(()=>{fetch(`${API}/api/v1/ai/model-info`).then(r=>r.json()).then(setModel).catch(()=>{});load('machine-1')},[]);
 useEffect(()=>{if(!live)return;const t=setInterval(()=>load(mid,0.05,60),20000);return()=>clearInterval(t)},[live,mid]);
 const last=rows.at(-1)||{},avg=k=>rows.length?(rows.reduce((a,r)=>a+r[k],0)/rows.length):0;
 const anomalies=rows.filter(r=>r.is_anomaly),health=last.health_score??0;
 const status=health>=75?['OPERATIONAL','#34d399']:health>=55?['WATCH','#fbbf24']:['CRITICAL','#f87171'];
 return <div className="app">
  <header><div className="brand"><div className="logo">🛡️</div><div><h1>MachineGuard <span>AI</span></h1><p>Industrial Predictive Maintenance & Anomaly Detection</p></div></div>
  <div className="headR"><span className={'pill '+(online?'on':'off')}>{online===null?'● Connecting…':online?'● API Live':'● API Sleeping'}</span>
  <a className="btn ghost" href={API+'/docs'} target="_blank">API Docs ↗</a>
  <button className="btn ghost" onClick={()=>setLive(!live)}>{live?'⏸ Pause Live':'▶ Resume Live'}</button></div></header>

  <section className="machines">{MACHINES.map(m=><button key={m.id} className={'mcard '+(mid===m.id?'sel':'')} onClick={()=>{setMid(m.id);load(m.id)}}>
   <span className="micon">{m.icon}</span><span><b>{m.name}</b><small>{m.loc} · {m.id}</small></span><span className="dot" style={{background:mid===m.id?status[1]:'#475569'}}/></button>)}</section>

  <section className="hero">
   <div className="card gaugeCard"><Gauge v={health}/><div className="status" style={{color:status[1],borderColor:status[1]}}>{status[0]}</div>
    <div className="rul"><span>Remaining Useful Life</span><b>{last.rul_hours_estimate?last.rul_hours_estimate.toLocaleString()+' hrs':'—'}</b><small>≈ {last.rul_hours_estimate?Math.round(last.rul_hours_estimate/24)+' days':''} · heuristic estimate</small></div></div>
   <div className="right">
    <div className="stats">{SENSORS.map(s=><div className="card stat" key={s.k}><span>{s.icon} {s.label}</span><b style={{color:s.color}}>{last[s.k]!=null?Number(last[s.k]).toFixed(s.k==='rpm'?0:2):'—'}<small> {s.unit}</small></b><small>avg {avg(s.k).toFixed(s.k==='rpm'?0:2)} {s.unit}</small></div>)}</div>
    <div className="card actions"><div><h3>🎮 Live Demo Controls</h3><p>{msg||'Simulate normal operation or inject a fault — Isolation Forest flags anomalies in real time.'}</p></div>
     <div className="btns"><button className="btn primary" disabled={busy} onClick={()=>load(mid,0.05,60)}>{busy?'Running…':'▶ Simulate Normal'}</button>
     <button className="btn danger" disabled={busy} onClick={()=>load(mid,0.45,60)}>⚠️ Inject Fault</button></div></div>
   </div>
  </section>

  <section className="charts">{SENSORS.map(s=><div className="card" key={s.k}><div className="chead"><h3>{s.icon} {s.label}</h3><span style={{color:s.color}}>{last[s.k]!=null?Number(last[s.k]).toFixed(2):'—'} {s.unit}</span></div><Chart data={rows} k={s.k} color={s.color}/></div>)}</section>

  <section className="bottom">
   <div className="card"><h3>🚨 Anomaly Alerts <span className="badge">{anomalies.length}</span></h3>
    {anomalies.length?anomalies.slice(-6).reverse().map((a,i)=><div className="alert" key={i}><span>🔴</span><div><b>Anomaly detected</b><small>{new Date(a.timestamp).toLocaleTimeString()} · Temp {a.temperature_c}°C · Vib {a.vibration_mm_s} mm/s · Health {a.health_score}</small></div><span className="score">{a.anomaly_score}</span></div>):<p className="ok">✅ No anomalies in current window. Machine healthy.</p>}</div>
   <div className="card"><h3>🧠 Simulator AI Model</h3>{model?<div className="model">
     <div><span>Algorithm</span><b>{model.model}</b></div><div><span>Library</span><b>{model.library}</b></div>
     <div><span>Trees</span><b>{model.n_estimators}</b></div><div><span>Contamination</span><b>{model.contamination}</b></div>
     <div><span>Training readings</span><b>{model.training_readings}</b></div><div><span>Features</span><b>{model.features?.join(', ')}</b></div>
     <p>{model.rul}</p></div>:<p>Loading model info…</p>}
     <div className="stack">FastAPI · PostgreSQL · scikit-learn · React · Docker · Render</div></div>
  </section>
  <CmapssPanel/>
  <footer>Built by <b>Shreepad Sharnarthi</b> · Python Backend Developer · <a href="https://github.com/Shreepad-Sharnarthi" target="_blank">GitHub</a> · <a href="https://linkedin.com/in/shreepadsharnarthi" target="_blank">LinkedIn</a> · Live telemetry refreshes every 20s</footer>
 </div>}
createRoot(document.getElementById('root')).render(<App/>);
