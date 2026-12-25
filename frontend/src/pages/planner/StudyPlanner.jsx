import React,{useEffect,useMemo,useState} from "react";
import api from "../../api";
import "./study-planner.css";

const KEY="pp_study_planner_v1";
const today=()=>new Date().toISOString().slice(0,10);
const id=()=>`${Date.now()}-${Math.random().toString(16).slice(2)}`;
const blank={tasks:[],goals:[],revisions:[],sessions:[],reminders:[],target:{company:"",role:"Software Engineer",deadline:""}};
function load(){
 try{const u=JSON.parse(localStorage.getItem("pp_user")||"null");const key=`${KEY}_${u?.email||u?.id||"local"}`;return {key,data:{...blank,...JSON.parse(localStorage.getItem(key)||"{}")}}}
 catch{return {key:KEY,data:blank}}
}
const dateText=d=>new Date(`${d}T00:00:00`).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
const minutesText=n=>`${Math.floor(n/60)}h ${n%60}m`;
function parseStudyPlan(raw){
  if(!raw) return [];
  let text=String(raw).trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,"");
  try{
    let parsed=JSON.parse(text);
    if(!Array.isArray(parsed)){
      parsed=parsed.days||parsed.plan||parsed.schedule||parsed.studyPlan||parsed.items||[];
    }
    if(!Array.isArray(parsed)) return [];
    return parsed.map((x,i)=>({
      day:x.day??i+1,
      phase:x.phase||"",
      subject:x.subject||x.category||"Study",
      topic:x.topic||x.title||x.task||"Study session",
      duration:x.duration||x.time||"1 hour",
      practice:x.practice||x.activity||"",
      revision:x.revision||x.review||""
    }));
  }catch{
    return text.split(/\\r?\\n/).map(s=>s.replace(/^[-*#\\d.)\\s]+/,"").trim()).filter(Boolean).map((s,i)=>({
      day:i+1,phase:"",subject:"Study",topic:s,duration:"",practice:"",revision:""
    }));
  }
}


export default function StudyPlanner(){
 const [store]=useState(load),[data,setData]=useState(store.data),[tab,setTab]=useState("Overview");
 const [form,setForm]=useState({title:"",subject:"DSA",date:today(),start:"09:00",end:"10:00",priority:"Medium",notes:""});
 const [edit,setEdit]=useState(""),[goal,setGoal]=useState({title:"",category:"DSA",target:10,unit:"questions",due:today()}),[rev,setRev]=useState({topic:"",subject:"DSA",due:today()}),[rem,setRem]=useState({title:"",date:today(),time:"18:00"});
 const [ai,setAi]=useState({days:"15",hours:3,target:"Software Engineer",focus:"DSA, Aptitude, Core CS, Projects"}),[plan,setPlan]=useState(""),[aiBusy,setAiBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
 const [duration,setDuration]=useState(25),[left,setLeft]=useState(1500),[running,setRunning]=useState(false);
 const planItems=useMemo(()=>parseStudyPlan(plan),[plan]);
 useEffect(()=>localStorage.setItem(store.key,JSON.stringify(data)),[data,store.key]);
 useEffect(()=>{if(!running)return;const t=setInterval(()=>setLeft(v=>v<=1?0:v-1),1000);return()=>clearInterval(t)},[running]);
 useEffect(()=>{if(left===0&&running){setRunning(false);setData(d=>({...d,sessions:[...d.sessions,{id:id(),date:today(),minutes:duration}]}));if("Notification"in window&&Notification.permission==="granted")new Notification("PrepPilot Focus",{body:"Your focus session is complete."});}},[left,running,duration]);
 const todayTasks=data.tasks.filter(t=>t.date===today()),done=data.tasks.filter(t=>t.done).length;
 const week=useMemo(()=>Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7)+i);return d.toISOString().slice(0,10)}),[]);
 const weekTasks=data.tasks.filter(t=>week.includes(t.date)),weekDone=weekTasks.filter(t=>t.done).length;
 const focusTotal=data.sessions.reduce((s,x)=>s+x.minutes,0);
 const saveTask=e=>{e.preventDefault();if(!form.title.trim())return;const old=data.tasks.find(t=>t.id===edit);const item={...form,id:edit||id(),done:old?.done||false};setData(d=>({...d,tasks:edit?d.tasks.map(t=>t.id===edit?item:t):[...d.tasks,item]}));setEdit("");setForm({title:"",subject:"DSA",date:today(),start:"09:00",end:"10:00",priority:"Medium",notes:""});setMessage("Task saved.");};
 const taskDone=id0=>setData(d=>({...d,tasks:d.tasks.map(t=>t.id===id0?{...t,done:!t.done}:t)}));
 const taskEdit=t=>{setForm({title:t.title,subject:t.subject,date:t.date,start:t.start,end:t.end,priority:t.priority,notes:t.notes||""});setEdit(t.id);setTab("Daily Schedule")};
 const removeTask=id0=>setData(d=>({...d,tasks:d.tasks.filter(t=>t.id!==id0)}));
 const addGoal=e=>{e.preventDefault();if(goal.title.trim())setData(d=>({...d,goals:[...d.goals,{...goal,id:id(),current:0}]}));setGoal({title:"",category:"DSA",target:10,unit:"questions",due:today()})};
 const addRevision=e=>{e.preventDefault();if(rev.topic.trim())setData(d=>({...d,revisions:[...d.revisions,{...rev,id:id(),done:false}]}));setRev({topic:"",subject:"DSA",due:today()})};
 const addReminder=e=>{e.preventDefault();if(rem.title.trim())setData(d=>({...d,reminders:[...d.reminders,{...rem,id:id()}]}));setRem({title:"",date:today(),time:"18:00"})};
 const generate=async()=>{setAiBusy(true);setError("");setPlan("");try{const prompt=`Create a day-wise ${ai.days}-day placement study plan for target ${ai.target}. Study time ${ai.hours} hours/day. Focus: ${ai.focus}. Include subject, topic, duration, practice, revision and weekly mock tests.`;const r=await api.post("/ai/generate",{prompt});const x=r.data;setPlan(typeof x==="string"?x:(x.text||x.response||x.reply||x.generatedText||x.content||JSON.stringify(x,null,2)))}catch(e){setError(e.response?.data?.message||"AI endpoint unavailable. Confirm POST /api/ai/generate accepts {prompt}. Other planner features work without AI.")}finally{setAiBusy(false)}};

const applyPlan = () => {
  const items = planItems;

  if (!items.length) {
    setError("The AI response could not be read as a study plan. Please regenerate it.");
    return;
  }

  setData(d => ({
    ...d,
    tasks: [
      ...d.tasks,
      ...items.map(x => ({
        id: id(),
        title: `Day ${x.day}: ${x.topic}`,
        notes: `${x.subject}${x.duration ? ` · ${x.duration}` : ""}${x.practice ? ` · Practice: ${x.practice}` : ""}${x.revision ? ` · Revision: ${x.revision}` : ""}`,
        subject: x.subject,
        date: today(),
        start: "09:00",
        end: "10:00",
        priority: "Medium",
        done: false
      }))
    ]
  }));

  setMessage("Study plan sessions added to today's schedule.");
};

 const notify=async()=>{if(!("Notification"in window)){setMessage("Browser notifications are not supported.");return}const p=await Notification.requestPermission();setMessage(p==="granted"?"Notifications enabled. Keep PrepPilot open to receive reminders.":"Notification permission not granted.")};
 const tabs=["Overview","Daily Schedule","Calendar","AI Study Plan","Goals & Targets","Revision Manager","Focus Mode","Analytics","Reminders","Placement Tracker"];
 return <div className="sp-root">
 <header className="sp-head"><div><small>PLAN • FOCUS • IMPROVE</small><h1>Study Planner</h1><p>Organise your placement preparation and build a consistent routine.</p></div><button className="sp-primary" onClick={()=>setTab("Daily Schedule")}>＋ Add study task</button></header>
 {message&&<div className="sp-message">{message}<button onClick={()=>setMessage("")}>×</button></div>}
 <nav className="sp-tabs">{tabs.map(x=><button key={x} className={tab===x?"active":""} onClick={()=>setTab(x)}>{x}</button>)}</nav>
 {tab==="Overview"&&<><div className="sp-stats"><Stat label="Today's tasks" value={todayTasks.length} detail={`${todayTasks.filter(t=>t.done).length} completed`}/><Stat label="Weekly completion" value={`${weekTasks.length?Math.round(weekDone/weekTasks.length*100):0}%`} detail={`${weekDone}/${weekTasks.length} tasks`}/><Stat label="Focus time" value={minutesText(focusTotal)} detail={`${data.sessions.length} sessions`}/><Stat label="Active goals" value={data.goals.filter(g=>g.current<Number(g.target)).length} detail="Targets to complete"/></div><div className="sp-columns"><Panel title="Today's schedule" action="Daily Schedule" go={()=>setTab("Daily Schedule")}>{todayTasks.length?<TaskList tasks={todayTasks} done={taskDone} edit={taskEdit} remove={removeTask}/>:<Empty text="No study tasks planned for today."/>}</Panel><Panel title="Weekly progress" action="Analytics" go={()=>setTab("Analytics")}><div className="sp-week">{week.map((d,i)=>{let a=weekTasks.filter(t=>t.date===d),n=a.filter(t=>t.done).length;return <div><div className="sp-bar"><i style={{height:`${a.length?n/a.length*100:0}%`}}/></div><b>{["M","T","W","T","F","S","S"][i]}</b><small>{n}/{a.length}</small></div>})}</div><Progress value={weekTasks.length?weekDone/weekTasks.length*100:0}/><small className="sp-muted">{weekDone} completed of {weekTasks.length} planned</small></Panel><Panel title="Goals at a glance" action="Manage goals" go={()=>setTab("Goals & Targets")}>{data.goals.slice(0,4).map(g=><GoalItem key={g.id} g={g} update={n=>setData(d=>({...d,goals:d.goals.map(x=>x.id===g.id?{...x,current:n}:x)}))}/>) }{!data.goals.length&&<Empty text="Set a measurable study target."/>}</Panel><Panel title="Upcoming revisions" action="Revision Manager" go={()=>setTab("Revision Manager")}>{data.revisions.filter(x=>!x.done).slice(0,5).map(r=><div className="sp-row"><span><b>{r.topic}</b><small>{r.subject} · {dateText(r.due)}</small></span><button onClick={()=>setData(d=>({...d,revisions:d.revisions.map(x=>x.id===r.id?{...x,done:true}:x)}))}>Mark revised</button></div>)}{!data.revisions.length&&<Empty text="No revisions scheduled."/>}</Panel></div></>}
 {tab==="Daily Schedule"&&<div className="sp-columns sp-top"><Panel title={edit?"Edit study task":"Create study task"}><form className="sp-form" onSubmit={saveTask}><Field label="Task title"><input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Binary Tree practice"/></Field><div className="sp-two"><Field label="Subject"><select value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}>{["DSA","Aptitude","Core CS","Java","SQL","Project","Interview","Revision","Other"].map(x=><option>{x}</option>)}</select></Field><Field label="Priority"><select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>{["Low","Medium","High"].map(x=><option>{x}</option>)}</select></Field></div><Field label="Date"><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></Field><div className="sp-two"><Field label="Start"><input type="time" value={form.start} onChange={e=>setForm({...form,start:e.target.value})}/></Field><Field label="End"><input type="time" value={form.end} onChange={e=>setForm({...form,end:e.target.value})}/></Field></div><Field label="Notes"><textarea rows="3" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></Field><button className="sp-primary">{edit?"Update task":"Save task"}</button></form></Panel><Panel title="All scheduled tasks">{data.tasks.slice().sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).map(t=><TaskCard t={t} done={taskDone} edit={taskEdit} remove={removeTask}/>)}{!data.tasks.length&&<Empty text="Your schedule is clear. Add a task to get started."/>}</Panel></div>}
 {tab==="Calendar"&&<Panel title="Monthly calendar"><Calendar tasks={data.tasks} choose={d=>{setForm(f=>({...f,date:d}));setTab("Daily Schedule")}}/></Panel>}
 {tab==="AI Study Plan"&&<div className="sp-columns sp-top"><Panel title="Generate a personalised plan"><p className="sp-muted">Uses your existing backend AI endpoint. Your Gemini key stays on the server.</p><div className="sp-form"><Field label="Duration"><select value={ai.days} onChange={e=>setAi({...ai,days:e.target.value})}>{["7","15","30","60"].map(x=><option value={x}>{x} days</option>)}</select></Field><Field label="Hours per day"><input type="number" min="1" max="12" value={ai.hours} onChange={e=>setAi({...ai,hours:e.target.value})}/></Field><Field label="Target role/company"><input value={ai.target} onChange={e=>setAi({...ai,target:e.target.value})}/></Field><Field label="Focus areas"><textarea rows="3" value={ai.focus} onChange={e=>setAi({...ai,focus:e.target.value})}/></Field><button className="sp-primary" disabled={aiBusy} onClick={generate}>{aiBusy?"Generating...":"✦ Generate AI study plan"}</button>{error&&<p className="sp-error">{error}</p>}</div></Panel><Panel title="Your personalised study plan">{planItems.length?<><div className="sp-plan-summary"><span>{planItems.length} study sessions generated</span><span>{ai.days}-day preparation roadmap</span></div><div className="sp-plan-list">{planItems.map((item,i)=><article className="sp-plan-card" key={i}><div className="sp-plan-day"><span>DAY</span><b>{item.day}</b></div><div className="sp-plan-content"><div className="sp-plan-meta"><b>{item.subject}</b>{item.phase&&<span>{item.phase}</span>}<span>{item.duration}</span></div><h4>{item.topic}</h4>{item.practice&&<p><strong>Practice</strong>{item.practice}</p>}{item.revision&&<p><strong>Revision</strong>{item.revision}</p>}<button onClick={()=>{setData(d=>({...d,tasks:[...d.tasks,{id:id(),title:`Day ${item.day}: ${item.topic}`,subject:item.subject,date:today(),start:"09:00",end:"10:00",priority:"Medium",done:false,notes:`${item.duration}. ${item.practice} ${item.revision}`}]}));setMessage(`Day ${item.day} added to your schedule.`)}}>＋ Add to schedule</button></div></article>)}</div><button className="sp-primary" onClick={applyPlan}>Add complete plan to schedule</button></>:plan?<><pre className="sp-output">{plan}</pre><p className="sp-error">The response format was not recognised. Try generating the plan again.</p></>:<Empty text="Generate your plan to see a structured day-wise roadmap here."/>}</Panel></div>}
 {tab==="Goals & Targets"&&<div className="sp-columns sp-top"><Panel title="Create a goal"><form className="sp-form" onSubmit={addGoal}><Field label="Goal title"><input required value={goal.title} onChange={e=>setGoal({...goal,title:e.target.value})} placeholder="Solve 50 DSA problems"/></Field><div className="sp-two"><Field label="Category"><select value={goal.category} onChange={e=>setGoal({...goal,category:e.target.value})}>{["DSA","Aptitude","Technical","Interview","Project","Other"].map(x=><option>{x}</option>)}</select></Field><Field label="Target"><input type="number" min="1" value={goal.target} onChange={e=>setGoal({...goal,target:e.target.value})}/></Field></div><div className="sp-two"><Field label="Unit"><select value={goal.unit} onChange={e=>setGoal({...goal,unit:e.target.value})}>{["questions","hours","topics","mock tests","sessions"].map(x=><option>{x}</option>)}</select></Field><Field label="Due date"><input type="date" value={goal.due} onChange={e=>setGoal({...goal,due:e.target.value})}/></Field></div><button className="sp-primary">Add goal</button></form></Panel><Panel title="Your targets">{data.goals.map(g=><div className="sp-goal"><GoalItem g={g} update={n=>setData(d=>({...d,goals:d.goals.map(x=>x.id===g.id?{...x,current:n}:x)}))}/><button className="sp-delete" onClick={()=>setData(d=>({...d,goals:d.goals.filter(x=>x.id!==g.id)}))}>Delete</button></div>)}{!data.goals.length&&<Empty text="No goals created yet."/>}</Panel></div>}
 {tab==="Revision Manager"&&<div className="sp-columns sp-top"><Panel title="Schedule revision"><form className="sp-form" onSubmit={addRevision}><Field label="Topic"><input required value={rev.topic} onChange={e=>setRev({...rev,topic:e.target.value})} placeholder="DBMS Normalization"/></Field><Field label="Subject"><select value={rev.subject} onChange={e=>setRev({...rev,subject:e.target.value})}>{["DSA","Aptitude","OS","DBMS","CN","Java","Other"].map(x=><option>{x}</option>)}</select></Field><Field label="Revision date"><input type="date" value={rev.due} onChange={e=>setRev({...rev,due:e.target.value})}/></Field><button className="sp-primary">Schedule revision</button></form></Panel><Panel title="Revision checklist">{data.revisions.slice().sort((a,b)=>a.due.localeCompare(b.due)).map(r=><div className="sp-row"><label><input type="checkbox" checked={r.done} onChange={()=>setData(d=>({...d,revisions:d.revisions.map(x=>x.id===r.id?{...x,done:!x.done}:x)}))}/> <b>{r.topic}</b><small>{r.subject} · {dateText(r.due)}</small></label><button className="sp-delete" onClick={()=>setData(d=>({...d,revisions:d.revisions.filter(x=>x.id!==r.id)}))}>Delete</button></div>)}{!data.revisions.length&&<Empty text="No revisions scheduled."/>}</Panel></div>}
 {tab==="Focus Mode"&&<Panel title="Deep work session"><div className="sp-focus"><small>STAY FOCUSED. ONE TASK AT A TIME.</small><div className="sp-clock">{String(Math.floor(left/60)).padStart(2,"0")}:{String(left%60).padStart(2,"0")}</div><div className="sp-presets">{[25,50,90].map(n=><button className={duration===n?"active":""} onClick={()=>{setDuration(n);setLeft(n*60);setRunning(false)}}>{n} min</button>)}</div><button className="sp-primary" onClick={()=>{if(left===0)setLeft(duration*60);setRunning(!running)}}>{running?"Pause":"Start focus"}</button> <button onClick={()=>{setRunning(false);setLeft(duration*60)}}>Reset</button><p className="sp-muted">Completed sessions are added to analytics. Keep this tab open while timer runs.</p></div></Panel>}
 {tab==="Analytics"&&<><div className="sp-stats"><Stat label="Focus time" value={minutesText(focusTotal)} detail="Recorded sessions"/><Stat label="Completed tasks" value={done} detail={`${data.tasks.length} total tasks`}/><Stat label="Task completion" value={`${data.tasks.length?Math.round(done/data.tasks.length*100):0}%`} detail="All scheduled tasks"/><Stat label="Revision completion" value={`${data.revisions.length?Math.round(data.revisions.filter(x=>x.done).length/data.revisions.length*100):0}%`} detail="Revisions completed"/></div><div className="sp-columns"><Panel title="Tasks by subject">{Object.entries(data.tasks.reduce((a,t)=>({...a,[t.subject]:(a[t.subject]||0)+1}),{})).map(([s,n])=><div className="sp-analytics"><span>{s}</span><Progress value={n/Math.max(data.tasks.length,1)*100}/><b>{n}</b></div>)}{!data.tasks.length&&<Empty text="Add tasks to see subject distribution."/>}</Panel><Panel title="Recent focus sessions">{data.sessions.slice(-10).reverse().map(s=><div className="sp-row"><span><b>{dateText(s.date)}</b><small>Completed focus session</small></span><b>{s.minutes} min</b></div>)}{!data.sessions.length&&<Empty text="Complete a focus session to start tracking."/>}</Panel></div></>}
 {tab==="Reminders"&&<div className="sp-columns sp-top"><Panel title="Create reminder"><form className="sp-form" onSubmit={addReminder}><Field label="Reminder"><input required value={rem.title} onChange={e=>setRem({...rem,title:e.target.value})} placeholder="Take aptitude mock test"/></Field><Field label="Date"><input type="date" value={rem.date} onChange={e=>setRem({...rem,date:e.target.value})}/></Field><Field label="Time"><input type="time" value={rem.time} onChange={e=>setRem({...rem,time:e.target.value})}/></Field><button className="sp-primary">Save reminder</button><button type="button" onClick={notify}>Enable browser notifications</button></form><p className="sp-muted">Browser notifications require PrepPilot to remain open. This is not server push.</p></Panel><Panel title="Your reminders">{data.reminders.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(r=><div className="sp-row"><span><b>{r.title}</b><small>{dateText(r.date)} at {r.time}</small></span><button className="sp-delete" onClick={()=>setData(d=>({...d,reminders:d.reminders.filter(x=>x.id!==r.id)}))}>Delete</button></div>)}{!data.reminders.length&&<Empty text="No reminders added."/>}</Panel></div>}
 {tab==="Placement Tracker"&&<div className="sp-columns sp-top"><Panel title="Placement target"><div className="sp-form"><Field label="Target company"><input value={data.target.company} onChange={e=>setData(d=>({...d,target:{...d.target,company:e.target.value}}))} placeholder="PubMatic / Baker Hughes"/></Field><Field label="Target role"><input value={data.target.role} onChange={e=>setData(d=>({...d,target:{...d.target,role:e.target.value}}))}/></Field><Field label="Deadline"><input type="date" value={data.target.deadline} onChange={e=>setData(d=>({...d,target:{...d.target,deadline:e.target.value}}))}/></Field><p className="sp-muted">This tracker uses planner data only; it does not automatically read DSA, Aptitude or Interview scores.</p></div></Panel><Panel title="Preparation pulse"><div className="sp-readiness">{data.tasks.length?Math.round(done/data.tasks.length*100):0}%<small>Planner task completion</small></div><div className="sp-row"><span>Company</span><b>{data.target.company||"Not set"}</b></div><div className="sp-row"><span>Role</span><b>{data.target.role}</b></div><div className="sp-row"><span>Deadline</span><b>{data.target.deadline?dateText(data.target.deadline):"Not set"}</b></div></Panel></div>}
 </div>;
}
function Stat({label,value,detail}){return <div className="sp-stat"><small>{label}</small><strong>{value}</strong><span>{detail}</span></div>}
function Panel({title,action,go,children}){return <section className="sp-panel"><header><h3>{title}</h3>{action&&<button onClick={go}>{action} →</button>}</header>{children}</section>}
function Field({label,children}){return <label className="sp-field"><span>{label}</span>{children}</label>}
function Empty({text}){return <div className="sp-empty">{text}</div>}
function Progress({value}){return <div className="sp-progress"><i style={{width:`${value}%`}}/></div>}
function GoalItem({g,update}){let p=Math.min(100,Math.round(Number(g.current)/Math.max(1,Number(g.target))*100));return <div className="sp-goal-item"><b>{g.title}</b><small>{g.category} · Due {dateText(g.due)}</small><Progress value={p}/><div className="sp-goal-meta"><span>{g.current}/{g.target} {g.unit}</span><span><button onClick={()=>update(Math.max(0,Number(g.current)-1))}>−</button><button onClick={()=>update(Math.min(Number(g.target),Number(g.current)+1))}>＋</button></span></div></div>}
function TaskList({tasks,done,edit,remove}){return tasks.slice().sort((a,b)=>a.start.localeCompare(b.start)).map(t=><TaskCard t={t} done={done} edit={edit} remove={remove}/>)}
function TaskCard({t,done,edit,remove}){return <article className={`sp-task ${t.done?"done":""}`}><label><input type="checkbox" checked={t.done} onChange={()=>done(t.id)}/><span><b>{t.title}</b><small>{t.date} · {t.subject} · {t.start}-{t.end} · {t.priority}</small>{t.notes&&<small>{t.notes}</small>}</span></label><div><button onClick={()=>edit(t)}>Edit</button><button className="sp-delete" onClick={()=>remove(t.id)}>Delete</button></div></article>}
function Calendar({tasks,choose}){const [month,setMonth]=useState(new Date()),y=month.getFullYear(),m=month.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7,count=new Date(y,m+1,0).getDate(),cells=[...Array(offset).fill(0),...Array.from({length:count},(_,i)=>i+1)];return <><div className="sp-month"><button onClick={()=>setMonth(new Date(y,m-1,1))}>←</button><b>{month.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</b><button onClick={()=>setMonth(new Date(y,m+1,1))}>→</button></div><div className="sp-calendar">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(x=><b>{x}</b>)}{cells.map((n,i)=>{if(!n)return <div/>;let d=`${y}-${String(m+1).padStart(2,"0")}-${String(n).padStart(2,"0")}`,items=tasks.filter(t=>t.date===d);return <button onClick={()=>choose(d)} className={d===today()?"today":""}><strong>{n}</strong>{items.slice(0,2).map(t=><small>{t.title}</small>)}{items.length>2&&<em>+{items.length-2}</em>}</button>})}</div></>}
