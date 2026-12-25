import React,{useEffect,useRef,useState} from 'react';
import {Clock3,ArrowLeft,BookOpen,ClipboardList,CheckCircle2,XCircle} from 'lucide-react';
import aptitudeData from '../../data/aptitudeQuestions.json';
import AptitudeStatCards from '../../components/aptitude/AptitudeStatCards';
import AptitudeQuestionCard from '../../components/aptitude/AptitudeQuestionCard';
import AptitudeMockTestCard from '../../components/aptitude/AptitudeMockTestCard';
import './aptitude.css';

const STORE='pp_aptitude_v1';
const practiceQuestions=aptitudeData.sections.flatMap(section=>section.topics.flatMap(topic=>topic.questions));
const questions=[...practiceQuestions,...aptitudeData.mockTestQuestions];
const tests=Array.from({length:10},(_,i)=>({
  id:i+1,
  title:`Aptitude Mock Test ${i+1}`,
  description:['Numerical ability and logical reasoning.','Arithmetic, verbal and data interpretation.','A balanced set to test speed and accuracy.','Core placement aptitude practice.','Mixed reasoning and quantitative questions.','Build confidence with a fresh question set.','A new challenge across aptitude topics.','Practice decision-making under time pressure.','Measure your consistency and accuracy.','Final mixed aptitude assessment.'][i],
  questions:questions.slice(500+i*10,510+i*10)
}));

export default function AptitudeSection(){
 const [tab,setTab]=useState('practice');
 const [activeSection,setActiveSection]=useState(null);
 const [topic,setTopic]=useState(null);
 const [search,setSearch]=useState('');
 const [answers,setAnswers]=useState({});
 const [revealed,setRevealed]=useState({});
 const [saved,setSaved]=useState(()=>{try{return JSON.parse(localStorage.getItem(STORE)||'{}')}catch{return {}}});
 const [test,setTest]=useState(null);
 const [testAnswers,setTestAnswers]=useState({});
 const [seconds,setSeconds]=useState(900);
 const [result,setResult]=useState(null);
 const answersRef=useRef({});
 const submittedRef=useRef(false);

 useEffect(()=>{localStorage.setItem(STORE,JSON.stringify(saved));},[saved]);
 useEffect(()=>{
   if(!test||result)return;
   const timer=setInterval(()=>{
     setSeconds(current=>{
       if(current<=1){clearInterval(timer);finishTest(test,answersRef.current,true);return 0;}
       return current-1;
     });
   },1000);
   return ()=>clearInterval(timer);
 },[test,result]);

 const activeSectionData=aptitudeData.sections.find(s=>s.id===activeSection);
 const activeTopicData=activeSectionData?.topics.find(t=>t.id===topic);
 const filtered=(activeTopicData?.questions||[]).filter(q=>
   (`${q.question} ${q.topic}`.toLowerCase().includes(search.toLowerCase()))
 );
 const answered=Object.keys(saved.practice||{}).length;
 const done=Object.keys(saved.tests||{}).length;
 const average=done?Math.round(Object.values(saved.tests).reduce((a,b)=>a+b.percent,0)/done):0;

 function start(t){
   setTest(t);setTestAnswers({});answersRef.current={};submittedRef.current=false;
   setSeconds(900);setResult(null);
 }
 function finishTest(activeTest,chosen,auto=false){
   if(!activeTest||submittedRef.current)return;
   submittedRef.current=true;
   const score=activeTest.questions.filter(q=>chosen[q.id]===q.answer).length;
   const review=activeTest.questions.map(q=>({
     id:q.id,topic:q.topic,question:q.question,options:q.options,
     selected:chosen[q.id]??null,answer:q.answer,explanation:q.explanation,
     correct:chosen[q.id]===q.answer
   }));
   const r={score,total:activeTest.questions.length,percent:Math.round(score/activeTest.questions.length*100),review,auto};
   setResult(r);
   setSaved(prev=>({...prev,tests:{...(prev.tests||{}),[activeTest.id]:{score:r.score,percent:r.percent}}}));
 }
 function exit(){setTest(null);setResult(null);setTestAnswers({});answersRef.current={};}
 const time=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;

 if(test)return <div className="apt-page">
   <div className="apt-testbar"><button className="apt-back" onClick={exit}><ArrowLeft size={16}/> Back</button><b>{test.title}</b>{!result&&<span><Clock3 size={16}/> {time}</span>}</div>
   {result?<div className="apt-result-wrap">
     <section className="card apt-result">
       <div className="eyebrow">TEST SUBMITTED {result.auto?'· TIME EXPIRED':''}</div>
       <h1>{result.score}/{result.total}</h1>
       <p className="apt-result-percent">{result.percent}% Score</p>
       <div className="apt-result-summary"><span><CheckCircle2/> Correct: {result.score}</span><span><XCircle/> Incorrect / skipped: {result.total-result.score}</span></div>
       <p>Review every question below to see the correct answer and explanation.</p>
       <button className="primary" onClick={()=>start(test)}>Retake test</button>
       <button className="apt-back" onClick={exit}>Back to aptitude</button>
     </section>
     <h2 className="apt-review-title">Answer review</h2>
     {result.review.map((q,i)=><article className="card apt-question apt-review-card" key={q.id}>
       <div className="apt-qhead"><b>QUESTION {i+1} · {q.topic}</b><span className={q.correct?'apt-review-correct':'apt-review-wrong'}>{q.correct?'Correct':'Incorrect / Not answered'}</span></div>
       <h3>{q.question}</h3>
       <div className="apt-options">{q.options.map((option,j)=><div key={j} className={'apt-option apt-review-option '+(j===q.answer?'correct':'')+(j===q.selected&&!q.correct?' wrong':'')}>
         <b>{String.fromCharCode(65+j)}</b>{option}{j===q.answer?' ✓':''}{j===q.selected?' · Your answer':''}
       </div>)}</div>
       <div className="apt-explain"><b>Explanation</b><p>{q.explanation}</p></div>
     </article>)}
   </div>:<>
     <div className="apt-testnote">{Object.keys(testAnswers).length}/{test.questions.length} answered · 15-minute timer · Submit to see solutions</div>
     <div className="apt-testlayout">
       <div>{test.questions.map((q,i)=><article className="card apt-question" key={q.id}>
         <div className="apt-qhead"><b>QUESTION {i+1}/{test.questions.length} · {q.topic}</b></div>
         <h3>{q.question}</h3>
         <div className="apt-options">{q.options.map((o,j)=><button type="button" className={'apt-option '+(testAnswers[q.id]===j?'selected':'')} key={j} onClick={()=>{
           const next={...answersRef.current,[q.id]:j};answersRef.current=next;setTestAnswers(next);
         }}><b>{String.fromCharCode(65+j)}</b>{o}</button>)}</div>
       </article>)}</div>
       <aside className="card apt-submit"><b>Test progress</b><div className="apt-testnums">{test.questions.map((q,i)=><span key={q.id} className={testAnswers[q.id]!==undefined?'filled':''}>{i+1}</span>)}</div><p>{test.questions.length-Object.keys(testAnswers).length} unanswered</p><button className="primary full" onClick={()=>finishTest(test,answersRef.current,false)}>Submit test</button></aside>
     </div>
   </>}
 </div>;

 return <div className="apt-page">
   <div className="page-title"><div className="eyebrow">PLACEMENT PREPARATION</div><h1>Aptitude Practice</h1><p>Choose a section, select a topic and practise questions topic by topic.</p></div>
   <AptitudeStatCards total={practiceQuestions.length} answered={answered} tests={done} average={average}/>
   <div className="apt-tabs"><button className={tab==='practice'?'active':''} onClick={()=>{setTab('practice');setActiveSection(null);setTopic(null);}}><BookOpen size={16}/> Practice questions</button><button className={tab==='tests'?'active':''} onClick={()=>setTab('tests')}><ClipboardList size={16}/> Mock tests (10 × 10)</button></div>
   {tab==='practice'?<>
     {!activeSectionData?<>
       <div className="apt-testintro"><h2>Choose an Aptitude Section</h2><p>Select a section to see its topics and question counts.</p></div>
       <div className="apt-testgrid">{aptitudeData.sections.map(section=><article className="card apt-question apt-section-card" key={section.id}><div className="eyebrow">{section.topicCount} TOPICS</div><h2>{section.name}</h2><p>{section.questionCount} practice questions</p><button className="primary" onClick={()=>setActiveSection(section.id)}>View topics</button></article>)}</div>
     </>:!activeTopicData?<>
       <button className="apt-back" onClick={()=>setActiveSection(null)}><ArrowLeft size={16}/> All sections</button>
       <div className="apt-testintro"><h2>{activeSectionData.name}</h2><p>Select a topic to start practising.</p></div>
       <div className="apt-testgrid">{activeSectionData.topics.map(t=><article className="card apt-question apt-section-card" key={t.id}><div className="eyebrow">TOPIC PRACTICE</div><h2>{t.name}</h2><p>{t.questionCount} questions</p><button className="primary" onClick={()=>setTopic(t.id)}>Start practice</button></article>)}</div>
     </>:<>
       <button className="apt-back" onClick={()=>setTopic(null)}><ArrowLeft size={16}/> Back to {activeSectionData.name} topics</button>
       <div className="apt-testintro"><h2>{activeTopicData.name}</h2><p>{activeTopicData.questionCount} questions · Work through the questions and check each solution.</p></div>
       <div className="apt-tools"><input placeholder="Search this topic..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
       <p className="apt-count">Showing {filtered.length} of {activeTopicData.questionCount} questions.</p>
       {filtered.map(q=><div key={q.id}><AptitudeQuestionCard q={q} selected={answers[q.id]} revealed={!!revealed[q.id]} onSelect={v=>setAnswers(a=>({...a,[q.id]:v}))}/>{!revealed[q.id]&&<div className="apt-check"><button className="primary" disabled={answers[q.id]===undefined} onClick={()=>{setRevealed(r=>({...r,[q.id]:true}));setSaved(p=>({...p,practice:{...(p.practice||{}),[q.id]:answers[q.id]}}));}}>Check answer & view solution</button></div>}</div>)}
     </>}
   </>:<>
     <div className="apt-testintro"><h2>10 Timed Mock Tests</h2><p>Each test contains 10 unique questions and has a 15-minute time limit. After submission, you will get your score, correct answers and explanations for all questions.</p></div>
     <div className="apt-testgrid">{tests.map(t=><AptitudeMockTestCard key={t.id} test={t} attempt={saved.tests?.[t.id]} onStart={start}/>)}</div>
   </>}
 </div>;
}
