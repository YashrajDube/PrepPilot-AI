import AdminPortal from "./pages/admin/AdminPortal";
import StudyPlanner from "./pages/planner/StudyPlanner";
import CompanyPreparation from "./pages/companies/CompanyPreparation";
import ResumeAnalyzer from "./pages/resume/Resume";
import MockInterviewDashboard from "./pages/mock-interview/MockInterviewDashboard"; 
import TechnicalPreparation from './pages/technical/TechnicalPreparation';
import AptitudeSection from './pages/aptitude/AptitudeSection';
import DSASection from './pages/dsa/DSASection';

import React,{useEffect,useState}from'react';import{Routes,
  Route,
  Navigate,
  Link,
  NavLink,
  useLocation}from'react-router-dom';
import{LayoutDashboard,Code2,Brain,BookOpen,Users,Building2,CalendarCheck,FileText,ChartNoAxesCombined,MessageSquare, Bell,LogOut,Sun,Moon,Menu,Sparkles,Target,ClipboardList,Briefcase}from'lucide-react';
import api from'./api';
import dsaQuestions from'./data/dsaQuestions.json';
const modules = [
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['dsa', 'DSA Tracker', Code2],
  ['aptitude', 'Aptitude Preparation', Brain],
  ['technical', 'Technical Preparation', BookOpen],
  ['interviews', 'Interview Preparation', MessageSquare],
  ['resume', 'Resume Analyzer', FileText],
  ['companies', 'Company Preparation', Building2],
  ['planner', 'Study Planner', CalendarCheck],
  ['admin', 'Admin Portal', Briefcase]
];
const labels = {
  dsa: 'DSA Tracker',
  aptitude: 'Aptitude Preparation',
  technical: 'Technical Preparation',
  interviews: 'Interview Preparation',
  resume: 'Resume Analyzer',
  companies: 'Company Preparation',
  planner: 'Study Planner',
  admin: 'Admin Portal'
};

function App(){const[user,setUser]=useState(JSON.parse(localStorage.getItem('pp_user')||'null'));const[dark,setDark]=useState(localStorage.getItem('pp_dark')==='true');const[collapsed,setCollapsed]=useState(false);
 useEffect(()=>{document.documentElement.classList.toggle('dark',dark);localStorage.setItem('pp_dark',dark)},[dark]);
 const logout=()=>{localStorage.clear();setUser(null)};
 return !user?<Auth onLogin={u=>setUser(u)}/>:<div className="app-shell">
 <aside className={`sidebar ${collapsed?'small':''}`}><div className="brand"><div className="brand-icon"><Sparkles/></div>{!collapsed&&<span>PrepPilot <b>AI</b></span>}</div>
 <div className="nav-label">{!collapsed&&'WORKSPACE'}</div>{modules.map(([id, label, Icon]) => (
  <NavLink
    key={id}
    to={id === 'dashboard' ? '/' : `/${id}`}
    end={id === 'dashboard'}
    className={({ isActive }) =>
      `nav ${isActive ? 'active' : ''}`
    }
  >
    <Icon size={18} />
    {!collapsed && <span>{label}</span>}
  </NavLink>
))}
 <div className="sidebar-bottom"><button className="nav" onClick={()=>setDark(!dark)}>{dark?<Sun size={18}/>:<Moon size={18}/ >}{!collapsed&&<span>Toggle theme</span>}</button><button className="nav" onClick={logout}><LogOut size={18}/>{!collapsed&&<span>Sign out</span>}</button></div></aside>
 <main className="main"><header className="topbar"><button className="icon-btn" onClick={()=>setCollapsed(!collapsed)}><Menu/></button><div className="top-right"><span className="muted">Welcome back,</span><b>{user.name}</b><div className="avatar">{user.name?.[0]?.toUpperCase()}</div></div></header>
 <div className="content"><Routes>
  <Route path="/" element={<Dashboard />} />

{modules
  .filter(module => !['dashboard', 'admin'].includes(module[0]))
  .map(([id]) => (
    <Route
      key={id}
      path={
        id === 'dsa'
          ? '/dsa/*'
          : id === 'companies'
          ? '/companies/:companyId?'
          : `/${id}`
      }
      element={
        id === "planner" ? <StudyPlanner /> :
        id === "companies" ? <CompanyPreparation /> :
        id === 'resume' ? <ResumeAnalyzer /> :
        id === 'dsa' ? <DSASection /> :
        id === 'aptitude' ? <AptitudeSection /> :
        id === 'technical' ? <TechnicalPreparation /> :
        id === 'interviews' ? <MockInterviewDashboard /> :
        id === 'career' ? <Career /> :
        <Workspace module={id} />
      }
    />
  ))}

<Route path="/admin" element={<AdminPortal />} />

<Route path="*" element={<Navigate to="/" />} />
</Routes></div></main></div>
}

{/* Login */}

function Auth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);

    try {
      const r = await api.post(
        '/auth/' + mode,
        mode === 'register'
          ? { name, email, password }
          : { email, password }
      );

      localStorage.setItem('pp_token', r.data.token);
      localStorage.setItem('pp_user', JSON.stringify(r.data.user));
      onLogin(r.data.user);
    } catch (x) {
      setErr(
        x.response?.data?.message ||
        'Could not connect to backend. Start Spring Boot first.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-brand">
          <div className="brand-icon">
            <Sparkles />
          </div>
          <span>PrepPilot <b>AI</b></span>
        </div>

        <div className="auth-heading">
          <div className="auth-welcome">WELCOME TO PREPPILOT</div>
          <h1>
            {mode === 'login' ? 'Welcome back!' : 'Create your account'}
          </h1>
          <p>
            {mode === 'login'
              ? 'Continue your journey towards placement success.'
              : 'Start your personalized placement preparation journey.'}
          </p>
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <div className="auth-field">
              <label>Full name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label>Password</label>
            <div className="auth-password">
              <input
                type={showPassword ? 'text' : 'password'}
                minLength="8"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {err && <div className="error">{err}</div>}

          <button className="primary full auth-submit" disabled={busy}>
            {busy
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign in to your account'
              : 'Create my account'}
          </button>
        </form>

        <div className="auth-divider">
          <span>YOUR PLACEMENT JOURNEY STARTS HERE</span>
        </div>

        <p className="switch">
          {mode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}
          {' '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setErr('');
            }}
          >
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>

        <div className="auth-footer">
          Powered by PrepPilot AI
        </div>

      </div>
    </div>
  );
}


{/* Dashboard */}
function Dashboard(){const[data,setData]=useState(null),[err,setErr]=useState('');useEffect(()=>{api.get('/dashboard/summary').then(r=>setData(r.data)).catch(e=>setErr(e.response?.data?.message||'Could not load dashboard'))},[]);
 return <><PageTitle eyebrow="OVERVIEW" title="Your preparation dashboard" desc="Build consistency, track progress and become placement-ready."/><div className="stats-grid">{[['Activities',data?.totalActivities??'—','Total tracked items'],['Completed',data?.completed??'—','Marked as completed'],['Pending',data?.pending??'—','Still in progress'],['Average score',data?.averageScore??'—','Across scored activities']].map(([a,b,c])=><div className="stat card" key={a}><span>{a}</span><strong>{b}</strong><small>{c}</small></div>)}</div><div className="grid-two"><div className="card"><h3>Quick launch</h3><div className="quick-grid">{modules.slice(1,9).map(([id,l,I])=><Link to={'/'+id} className="quick" key={id}><I/><span>{l}</span></Link>)}</div></div><div className="card"><h3>How readiness grows</h3><div className="readiness"><div className="readiness-ring"><strong>{data?.totalActivities?Math.round((data.completed/data.totalActivities)*100):0}%</strong><span>Completion</span></div><p className="muted">Add practice, assessments and planner tasks. Mark completed activities to track your preparation progress.</p></div><Link className="text-link" to="/planner">Open study planner →</Link></div></div>{err&&<div className="error">{err}</div>}</>}
function PageTitle({eyebrow,title,desc}){return <div className="page-title"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>}
function Workspace({module}){const[items,setItems]=useState([]),[title,setTitle]=useState(''),[description,setDescription]=useState(''),[difficulty,setDifficulty]=useState('MEDIUM'),[status,setStatus]=useState('NOT_STARTED'),[score,setScore]=useState(''),[err,setErr]=useState(''),[loading,setLoading]=useState(true);
 const refresh=()=>{setLoading(true);api.get('/workspace/'+module).then(r=>setItems(r.data)).catch(e=>setErr(e.response?.data?.message||'Unable to load records')).finally(()=>setLoading(false))};useEffect(()=>{refresh()},[module]);
 async function add(e){e.preventDefault();setErr('');try{await api.post('/workspace/'+module,{title,description,status,difficulty,score:score===''?null:Number(score)});setTitle('');setDescription('');setScore('');refresh()}catch(e){setErr(e.response?.data?.message||'Could not save item')}}
 async function update(item,patch){await api.put('/workspace/'+module+'/'+item.id,{...item,...patch});refresh()}
 async function remove(item){if(confirm('Delete this item?')){await api.delete('/workspace/'+module+'/'+item.id);refresh()}}
 const titleText=labels[module]||module;
 return <><PageTitle eyebrow="PREPARATION MODULE" title={titleText} desc="Add activities, track status and review your progress. Your records are saved to MySQL."/><div className="workspace-layout"><section className="card"><h3>Add to {titleText}</h3><form className="stack-form" onSubmit={add}><input placeholder="Title (e.g. Two Sum / DBMS normalization)" value={title} onChange={e=>setTitle(e.target.value)} required/><textarea placeholder="Description, notes, question details or next action..." value={description} onChange={e=>setDescription(e.target.value)}/><div className="form-row"><select value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option>EASY</option><option>MEDIUM</option><option>HARD</option></select><select value={status} onChange={e=>setStatus(e.target.value)}><option value="NOT_STARTED">Not started</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option></select></div><input type="number" min="0" max="100" placeholder="Score (optional, 0–100)" value={score} onChange={e=>setScore(e.target.value)}/><button className="primary">Save activity</button></form>{err&&<div className="error">{err}</div>}</section><section className="card"><div className="section-head"><h3>Your records</h3><span className="pill">{items.length} items</span></div>{loading?<p className="muted">Loading...</p>:items.length===0?<div className="empty"><Sparkles/><b>No records yet</b><span>Add your first activity using the form.</span></div>:<div className="record-list">{items.map(item=><article className="record" key={item.id}><div className="record-main"><b>{item.title}</b><p>{item.description||'No description added.'}</p><div className="record-meta"><span>{item.difficulty||'GENERAL'}</span>{item.score!=null&&<span>Score: {item.score}%</span>}</div></div><div className="record-actions"><select value={item.status||'NOT_STARTED'} onChange={e=>update(item,{status:e.target.value})}><option value="NOT_STARTED">Not started</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option></select><button className="danger-link" onClick={()=>remove(item)}>Delete</button></div></article>)}</div>}</section></div></>}

function DsaBank(){
 const [records,setRecords]=useState([]),[search,setSearch]=useState(''),[topic,setTopic]=useState('All topics'),[difficulty,setDifficulty]=useState('All levels'),[statusFilter,setStatusFilter]=useState('All statuses'),[busy,setBusy]=useState(true),[error,setError]=useState('');
 const refresh=()=>{setBusy(true);api.get('/workspace/dsa').then(r=>setRecords(r.data)).catch(e=>setError(e.response?.data?.message||'Could not load saved progress')).finally(()=>setBusy(false));};
 useEffect(()=>{refresh()},[]);
 const topics=['All topics',...new Set(dsaQuestions.map(q=>q.topic))];
 const progressById={};
 records.forEach(r=>{const m=(r.description||'').match(/Question ID:\s*(PP-\d+)/);if(m)progressById[m[1]]=r;});
 const filtered=dsaQuestions.filter(q=>{
  const rec=progressById[q.id],st=rec?.status||'NOT_STARTED';
  return (topic==='All topics'||q.topic===topic)&&(difficulty==='All levels'||q.difficulty===difficulty)&&(statusFilter==='All statuses'||(statusFilter==='Solved'&&st==='COMPLETED')||(statusFilter==='In progress'&&st==='IN_PROGRESS')||(statusFilter==='Not started'&&st==='NOT_STARTED'))&&(`${q.title} ${q.topic}`.toLowerCase().includes(search.toLowerCase()));
 });
 const solved=Object.values(progressById).filter(x=>x.status==='COMPLETED').length;
 const attempted=Object.values(progressById).filter(x=>x.status==='IN_PROGRESS').length;
 async function save(q,next){setError('');const old=progressById[q.id];const payload={title:q.title,description:`Question ID: ${q.id} | Topic: ${q.topic} | Placement question bank`,difficulty:q.difficulty,status:next,score:old?.score??null};try{if(old)await api.put('/workspace/dsa/'+old.id,payload);else await api.post('/workspace/dsa',payload);refresh()}catch(e){setError(e.response?.data?.message||'Could not save progress. Please sign in again.')}}
 return <><PageTitle eyebrow="PLACEMENT QUESTION BANK" title="DSA 300 – Company Preparation" desc="A curated set of 300 high-value coding problems across core DSA topics. Track your practice progress and open each problem on LeetCode."/>
 <div className="dsa-stats"><div className="card"><span>Total questions</span><b>300</b></div><div className="card"><span>Solved</span><b>{solved}</b></div><div className="card"><span>In progress</span><b>{attempted}</b></div><div className="card"><span>Remaining</span><b>{300-solved-attempted}</b></div></div>
 <div className="dsa-toolbar card"><input aria-label="Search questions" placeholder="Search question, topic or company..." value={search} onChange={e=>setSearch(e.target.value)}/><select value={topic} onChange={e=>setTopic(e.target.value)}>{topics.map(x=><option key={x}>{x}</option>)}</select><select value={difficulty} onChange={e=>setDifficulty(e.target.value)}>{['All levels','EASY','MEDIUM','HARD'].map(x=><option key={x}>{x}</option>)}</select><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>{['All statuses','Not started','In progress','Solved'].map(x=><option key={x}>{x}</option>)}</select></div>
 <div className="dsa-results-head"><b>{filtered.length} questions</b><span className="muted">Progress is saved to your account</span></div>
 {error&&<div className="error">{error}</div>}{busy?<div className="card">Loading your DSA progress...</div>:<div className="dsa-question-list">{filtered.map(q=>{const rec=progressById[q.id],st=rec?.status||'NOT_STARTED';const slug = q.title
  .toLowerCase()
  .replace(/[^a-z0-9\s-]/g, '')
  .trim()
  .replace(/\s+/g, '-');

const link = `https://leetcode.com/problems/${slug}/`;return <article className="dsa-question card" key={q.id}><div className="dsa-q-main"><div className="dsa-q-top"><span className="dsa-id">{q.id}</span><span className={'difficulty '+q.difficulty.toLowerCase()}>{q.difficulty}</span><span className={'dsa-status '+st.toLowerCase()}>{st==='COMPLETED'?'SOLVED':st==='IN_PROGRESS'?'IN PROGRESS':'NOT STARTED'}</span></div><h3>{q.title}</h3><div className="dsa-q-meta"><span>{q.topic}</span><span>Common placement practice</span></div></div><div className="dsa-q-actions"><a href={link} target="_blank" rel="noreferrer">Open on LeetCode ↗</a><select aria-label={'Update status for '+q.title} value={st} onChange={e=>save(q,e.target.value)}><option value="NOT_STARTED">Not started</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Solved</option></select></div></article>})}</div>}
 <p className="dsa-disclaimer">This is a curated general placement-practice set, not a verified company-wise question-frequency database. LeetCode search opens matching problem results.</p>
 </>;
}

function Interview(){const[q,setQ]=useState('');const[role,setRole]=useState('Java Developer');const[answer,setAnswer]=useState('');const[feedback,setFeedback]=useState('');const[busy,setBusy]=useState(false);
 async function ask(){setBusy(true);try{const r=await api.post('/ai/chat',{message:`Act as an interviewer for ${role}. Ask me one realistic interview question, then assess this answer: ${answer||'Start by asking a question.'}. Give strengths, gaps and a model answer.`});setFeedback(r.data.reply)}catch(e){setFeedback('Could not reach AI service. Check Gemini key and backend.')}finally{setBusy(false)}}
 return <><PageTitle eyebrow="AI PRACTICE" title="AI mock interview" desc="Practice role-specific questions and get structured feedback from your AI mentor."/><div className="card interview-card"><label>Target role</label><select value={role} onChange={e=>setRole(e.target.value)}>{['Java Developer','Frontend Developer','Full Stack Developer','Data Analyst','Software Engineer','Python Developer'].map(x=><option>{x}</option>)}</select><label>Your answer / response</label><textarea rows="7" placeholder="Write your answer here. Leave blank to generate a question..." value={answer} onChange={e=>setAnswer(e.target.value)}/><button className="primary" onClick={ask} disabled={busy}>{busy?'Thinking...':'Generate question / Evaluate answer'}</button>{feedback&&<div className="ai-feedback"><h3><Sparkles size={18}/> AI feedback</h3><p>{feedback}</p></div>}</div></>}
function Resume(){const[file,setFile]=useState(null),[result,setResult]=useState(null),[busy,setBusy]=useState(false),[err,setErr]=useState('');
 async function analyze(){if(!file)return;setBusy(true);setErr('');const fd=new FormData();fd.append('file',file);try{const r=await api.post('/resume/analyze',fd,{headers:{'Content-Type':'multipart/form-data'}});setResult(r.data)}catch(e){setErr(e.response?.data?.message||'Resume analysis failed')}finally{setBusy(false)}}
 return <><PageTitle eyebrow="CAREER TOOLS" title="AI resume analyzer" desc="Upload a PDF resume to extract skills and receive first-pass improvement suggestions."/><div className="card resume-card"><div className="upload-zone"><FileText size={34}/><h3>Upload your resume</h3><p className="muted">PDF only · Maximum 8 MB</p><input type="file" accept="application/pdf" onChange={e=>setFile(e.target.files[0])}/>{file&&<p>{file.name}</p>}<button className="primary" disabled={!file||busy} onClick={analyze}>{busy?'Analyzing...':'Analyze resume'}</button></div>{err&&<div className="error">{err}</div>}{result&&<div className="analysis"><div className="score-box"><strong>{result.score}</strong><span>First-pass score / 100</span></div><h3>Detected skills</h3><div className="chips">{result.skills.map(s=><span>{s}</span>)}</div><h3>Suggestions</h3><ul>{result.suggestions.map(s=><li>{s}</li>)}</ul><small className="muted">{result.message}</small></div>}</div></>}
function Career(){const[goal,setGoal]=useState('');const[output,setOutput]=useState('');const[busy,setBusy]=useState(false);async function generate(){setBusy(true);try{const r=await api.post('/ai/chat',{message:`Create a realistic 8-week placement career roadmap for this target: ${goal}. Include skills, weekly milestones, projects and measurable outcomes.`});setOutput(r.data.reply)}catch(e){setOutput('AI service unavailable. Check backend and Gemini API key.')}finally{setBusy(false)}}
 return <><PageTitle eyebrow="CAREER INTELLIGENCE" title="Career guidance" desc="Generate a skill roadmap for your target role."/><div className="card interview-card"><label>What role are you targeting?</label><input placeholder="e.g. Java Full Stack Developer" value={goal} onChange={e=>setGoal(e.target.value)}/><button className="primary" disabled={!goal||busy} onClick={generate}>{busy?'Creating roadmap...':'Generate my roadmap'}</button>{output&&<div className="ai-feedback"><h3>Suggested roadmap</h3><p>{output}</p></div>}</div></>}
export default App;
