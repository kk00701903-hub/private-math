import { useState, useEffect, useRef } from 'react';

const CSS = `
@keyframes fadeSlide { from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:translateX(0)} }
@keyframes popIn  { 0%{transform:scale(0) rotate(-10deg);opacity:0} 70%{transform:scale(1.2) rotate(3deg)} 100%{transform:scale(1) rotate(0);opacity:1} }
@keyframes shake  { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }
@keyframes bounceUp { 0%{transform:scale(.5) translateY(20px);opacity:0} 70%{transform:scale(1.1) translateY(-4px)} 100%{transform:scale(1) translateY(0);opacity:1} }
@keyframes slideDown{ from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }
* { box-sizing:border-box; }
button { -webkit-tap-highlight-color:transparent; }
input:focus { outline:none; }
`;

/* ─── Types ─────────────────────────────────────────────────────────── */
interface StepInfo { icon:string; label:string; body:string; extra?:string }
interface TopicData {
  id:string; emoji:string; title:string; subtitle:string;
  gradient:string; light:string; accent:string; tag:string;
  steps:StepInfo[];
  quiz:{ q:string; hint:string; ok:string[] };
  visual:string;
}

/* ─── Topic Data ─────────────────────────────────────────────────────── */
const TOPICS: TopicData[] = [
  {
    id:'trig', emoji:'🎡', title:'삼각함수의 활용', subtitle:'sin·cos 그래프 & 사인/코사인 법칙',
    gradient:'linear-gradient(135deg,#7c3aed,#4f46e5)', light:'#f5f3ff', accent:'#6d28d9', tag:'#ede9fe',
    steps:[
      { icon:'🌟', label:'한 줄 요약',
        body:'대관람차가 빙글빙글 돌 때,\n내가 앉은 칸의 높이가 그리는 파도 그림이\n바로 "사인 그래프"예요! 🎡',
        extra:'sin = 높이(위아래)  /  cos = 옆 거리(좌우)\n각도가 0°→360°→0°→... 반복될 때마다 파도 모양이 반복돼요!' },
      { icon:'🎡', label:'눈으로 직접 확인! (그래프 탐험)',
        body:'아래 그래프를 보면서 느껴봐요!\n\n🔴 sin = "나의 높이" — 0°에서 출발해 90°에서 최고(1), 180°에서 0, 270°에서 최저(-1)\n🔵 cos = "나의 옆 거리" — 0°에서 최고(1), 90°에서 0, 180°에서 최저(-1)\n\n▶ 버튼으로 멈추고, sin/cos 버튼으로 바꿔봐요!',
        extra:'기억 공식 🗝️\nsin 0°=0  sin 30°=½  sin 45°=√2/2  sin 60°=√3/2  sin 90°=1\ncos 는 sin 을 거꾸로! cos 90°=0  cos 0°=1' },
      { icon:'🛠️', label:'삼각형에서 쓰는 치트키',
        body:'⚔️ 사인법칙: a/sinA = b/sinB = c/sinC = 2R\n→ "변-각 쌍"이 두 개 보이면 이걸 써요!\n\n🛡️ 코사인법칙: a² = b² + c² − 2bc·cosA\n→ 피타고라스처럼 생겼죠? 끼인각을 알 때 써요!\n→ 세 변을 다 알면 코사인법칙으로 각도도 구해요',
        extra:'💡 언제 뭘?\n변+맞은편각 2쌍 → 사인법칙\n세 변 or 두 변+끼인각 → 코사인법칙' },
    ],
    quiz:{ q:'삼각형에서 a = 6, 각A = 30°일 때\n외접원의 반지름 R = ?', hint:'a/sinA = 2R → 6/sin30° = 6/0.5 = 12 = 2R → R = 6', ok:['6','r=6','r = 6','6cm'] },
    visual:'trig',
  },
  {
    id:'arith', emoji:'🪜', title:'등차수열', subtitle:'일정하게 더해지는 수열',
    gradient:'linear-gradient(135deg,#0ea5e9,#2563eb)', light:'#eff6ff', accent:'#1d4ed8', tag:'#dbeafe',
    steps:[
      { icon:'🌟', label:'한 줄 요약',
        body:'일정한 보폭으로 계단을 올라가는 사람의 발자국 번호예요! 🪜',
        extra:'매번 같은 숫자(공차 d)를 더하는 수열이에요' },
      { icon:'🎡', label:'스토리로 이해하기',
        body:'민준이가 계단을 올라가요!\n1층 → 4층 → 7층 → 10층... 매번 3층씩!\n이 3이 공차(d)예요. 처음 1층이 첫째항(a₁)이에요.\n100번째 층? → 1+(100-1)×3 = 298층! 공식 하나면 어떤 번째든 바로 나와요 🏃',
        extra:'등차수열 = 계단처럼 일정하게 올라가거나 내려가는 수열' },
      { icon:'🛠️', label:'시험 치트키',
        body:'📌 n번째 항: aₙ = a₁ + (n−1)d\n→ 처음값 + (번호−1) × 공차\n📌 합 공식: Sₙ = n(a₁+aₙ) / 2\n→ (처음+끝) ÷ 2 × 개수 = 전체 합',
        extra:'💡 공차(d) = 이웃한 두 항의 차 → aₙ₊₁ − aₙ = d' },
    ],
    quiz:{ q:'1, 4, 7, 10, ... 에서\n20번째 항은?', hint:'a₁=1, d=3 → a₂₀ = 1 + 19×3 = 1+57 = 58', ok:['58'] },
    visual:'stairs',
  },
  {
    id:'geo', emoji:'🦠', title:'등비수열', subtitle:'몇 배씩 곱해지는 수열',
    gradient:'linear-gradient(135deg,#10b981,#059669)', light:'#ecfdf5', accent:'#047857', tag:'#d1fae5',
    steps:[
      { icon:'🌟', label:'한 줄 요약',
        body:'세포처럼 매번 같은 배수로 폭발적으로 불어나는 몬스터 군단이에요! 🦠',
        extra:'매번 같은 숫자(공비 r)를 곱하는 수열이에요' },
      { icon:'🎡', label:'스토리로 이해하기',
        body:'마법의 슬라임 1마리가 매 시간 3배로 복제돼요!\n1 → 3 → 9 → 27 → 81...\n이 3이 공비(r)예요.\n10시간 뒤? → 1×3¹⁰ = 59,049마리! 더하기가 아니라 곱하기로 폭발! 🚀',
        extra:'바이러스·세포분열·복리 이자 = 모두 등비수열!' },
      { icon:'🛠️', label:'시험 치트키',
        body:'📌 n번째 항: aₙ = a₁ × r^(n−1)\n→ 처음값 × (공비)^(번호−1)\n📌 합 공식(r≠1): Sₙ = a₁(rⁿ−1) / (r−1)\n⚠️ r=1이면? Sₙ = a₁×n',
        extra:'💡 공비(r) = 이웃한 두 항의 비 → aₙ₊₁ / aₙ = r' },
    ],
    quiz:{ q:'2, 6, 18, 54, ... 에서\n6번째 항은?', hint:'a₁=2, r=3 → a₆ = 2×3⁵ = 2×243 = 486', ok:['486'] },
    visual:'cells',
  },
  {
    id:'sigma', emoji:'🤖', title:'시그마 (Σ)', subtitle:'자동으로 더해주는 로봇',
    gradient:'linear-gradient(135deg,#f59e0b,#ef4444)', light:'#fffbeb', accent:'#b45309', tag:'#fef3c7',
    steps:[
      { icon:'🌟', label:'한 줄 요약',
        body:'처음부터 끝까지 차례대로 더해주는 착한 자동 더하기 로봇이에요! 🤖',
        extra:'Σ(시그마) = 그리스어로 "합계"를 뜻해요' },
      { icon:'🎡', label:'스토리로 이해하기',
        body:'수학 로봇 Σ에게 명령해요: "k를 1부터 100까지 더해줘!"\n로봇이 공식을 꺼내요: 100×101÷2 = 5050!\n어린 가우스가 초등학생 때 발견한 비밀이에요 ✨\n직접 더하면 100번, 공식 쓰면 1번!',
        extra:'Σ 위 = 끝값, 아래 = 시작값 → "시작~끝까지 더해라" 명령어' },
      { icon:'🛠️', label:'시험 치트키',
        body:'📌 Σk = n(n+1)/2\n📌 Σk² = n(n+1)(2n+1)/6\n📌 Σk³ = {n(n+1)/2}²\n📌 Σc = cn  (상수×개수)',
        extra:'💡 시작이 1이 아니면?\nΣ(1~n) − Σ(1~시작−1) 로 쪼개세요!' },
    ],
    quiz:{ q:'Σk (k=1 ~ 10) 를\n계산하면?', hint:'n(n+1)/2에 n=10 → 10×11÷2 = 55', ok:['55'] },
    visual:'sigma',
  },
  {
    id:'induct', emoji:'🔁', title:'수학적 귀납법', subtitle:'"계속 통해요!" 증명법',
    gradient:'linear-gradient(135deg,#ec4899,#db2777)', light:'#fdf2f8', accent:'#be185d', tag:'#fce7f3',
    steps:[
      { icon:'🌟', label:'한 줄 요약',
        body:'도미노처럼 첫 번째만 넘어뜨리면 모든 게 넘어진다는 걸 증명하는 방법이에요! 🎴',
        extra:'"모든 자연수 n에 대해 성립한다"를 증명하는 강력한 도구' },
      { icon:'🎡', label:'스토리로 이해하기',
        body:'도미노가 무한히 있어요. 두 가지만 보이면 돼요!\n① 첫 번째가 넘어진다 (n=1 확인)\n② k번째가 넘어지면 k+1번째도 넘어진다 (귀납)\n이것만 증명하면 → 모든 도미노가 넘어져요! 🏆',
        extra:'계단: 1층 갈 수 있고, k층→k+1층 갈 수 있으면 → 모든 층 OK!' },
      { icon:'🛠️', label:'3단계 답안 틀',
        body:'✅ STEP 1: n=1일 때 직접 계산해서 성립 확인\n✅ STEP 2: "n=k일 때 성립한다고 가정한다" 쓰기\n✅ STEP 3: 가정 이용해서 n=k+1일 때도 성립 증명\n→ "이상으로 모든 자연수 n에 대해 성립"',
        extra:'💡 3단계 틀만 외우면 절반 완성! 나머지는 계산' },
    ],
    quiz:{ q:'n=1일 때\n1+3+5+…+(2n−1) = n²\n좌변의 값은?', hint:'좌변: 2×1−1 = 1  /  우변: 1² = 1  →  같아요!', ok:['1'] },
    visual:'domino',
  },
];

/* ─── Visual Demos ───────────────────────────────────────────────────── */

/** 🎡 Interactive sin/cos graph with unit circle */
function TrigDemo() {
  const [deg, setDeg] = useState(0);
  const [mode, setMode] = useState<'sin'|'cos'>('sin');
  const [playing, setPlaying] = useState(true);
  const rafRef = useRef<number|null>(null);
  const lastRef = useRef<number>(0);
  const degRef = useRef(0);

  useEffect(() => {
    if (!playing) { if (rafRef.current) cancelAnimationFrame(rafRef.current); return; }
    const tick = (ts: number) => {
      if (ts - lastRef.current > 30) {
        degRef.current = (degRef.current + 2) % 360;
        setDeg(degRef.current);
        lastRef.current = ts;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [playing]);

  const rad = deg * Math.PI / 180;
  const sinV = Math.sin(rad), cosV = Math.cos(rad);
  const curV = mode === 'sin' ? sinV : cosV;
  const color = mode === 'sin' ? '#ef4444' : '#2563eb';

  // Unit circle (130×130)
  const CX=65, CY=65, R=48;
  const px = CX + R * Math.cos(rad);
  const py = CY - R * Math.sin(rad);

  // Wave (240×110)
  const GW=240, GH=110, gp=14;
  const toGX = (d:number) => gp + (d/360)*(GW-2*gp);
  const toGY = (v:number) => GH/2 - v*(GH/2-gp)*0.85;
  const wavePts = Array.from({length:361},(_,i)=>{
    const v = mode==='sin' ? Math.sin(i*Math.PI/180) : Math.cos(i*Math.PI/180);
    return `${toGX(i)},${toGY(v)}`;
  }).join(' ');
  const dotGX = toGX(deg), dotGY = toGY(curV);

  // sin value table entries
  const sinTable = [
    {a:'0°',  sv:'0',    cv:'1'},
    {a:'30°', sv:'1/2',  cv:'√3/2'},
    {a:'45°', sv:'√2/2', cv:'√2/2'},
    {a:'60°', sv:'√3/2', cv:'1/2'},
    {a:'90°', sv:'1',    cv:'0'},
  ];

  return (
    <div style={{padding:'4px 0'}}>
      {/* Controls */}
      <div style={{display:'flex',gap:8,justifyContent:'center',marginBottom:12,flexWrap:'wrap'}}>
        {(['sin','cos'] as const).map(m=>(
          <button key={m} onClick={()=>setMode(m)} style={{
            padding:'6px 18px',borderRadius:20,border:'none',fontWeight:800,cursor:'pointer',fontSize:14,
            background:mode===m?(m==='sin'?'#ef4444':'#2563eb'):'#e5e7eb',
            color:mode===m?'#fff':'#6b7280',
          }}>{m} 파도</button>
        ))}
        <button onClick={()=>setPlaying(p=>!p)} style={{
          padding:'6px 14px',borderRadius:20,border:'2px solid #7c3aed',background:'#fff',cursor:'pointer',fontWeight:800,color:'#7c3aed',fontSize:14,
        }}>{playing?'⏸ 멈춤':'▶ 재생'}</button>
      </div>

      {/* Unit circle + Wave side by side */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,flexWrap:'wrap'}}>
        {/* Unit circle */}
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:11,color:'#6d28d9',fontWeight:800,marginBottom:3}}>🎡 대관람차 (유닛원)</div>
          <svg width="130" height="130">
            {/* axes */}
            <line x1="14" y1={CY} x2="118" y2={CY} stroke="#e5e7eb" strokeWidth="1.5"/>
            <line x1={CX} y1="10" x2={CX} y2="118" stroke="#e5e7eb" strokeWidth="1.5"/>
            {/* circle */}
            <circle cx={CX} cy={CY} r={R} fill="none" stroke="#c4b5fd" strokeWidth="2"/>
            {/* dashed projection */}
            {mode==='sin'
              ? <line x1={px} y1={CY} x2={px} y2={py} stroke={color} strokeWidth="2.5" strokeDasharray="5,3"/>
              : <line x1={CX} y1={py} x2={px} y2={py} stroke={color} strokeWidth="2.5" strokeDasharray="5,3"/>
            }
            {/* radius arm */}
            <line x1={CX} y1={CY} x2={px} y2={py} stroke="#7c3aed" strokeWidth="2.5"/>
            {/* dot on circle */}
            <circle cx={px} cy={py} r="7" fill={color} stroke="#fff" strokeWidth="2.5"/>
            {/* center */}
            <circle cx={CX} cy={CY} r="3.5" fill="#7c3aed"/>
            {/* labels */}
            <text x={CX+R+3} y={CY+4} fontSize="10" fill="#7c3aed" fontWeight="700">0°</text>
            <text x={CX-6} y="10" fontSize="10" fill="#7c3aed" fontWeight="700">90°</text>
            <text x="2" y={CY+4} fontSize="10" fill="#7c3aed" fontWeight="700">180°</text>
            <text x={CX-8} y="126" fontSize="10" fill="#7c3aed" fontWeight="700">270°</text>
          </svg>
        </div>

        <div style={{fontSize:22,color:'#7c3aed',fontWeight:700}}>→</div>

        {/* Wave graph */}
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:11,color:'#6d28d9',fontWeight:800,marginBottom:3}}>📈 {mode}(각도) 그래프</div>
          <svg width={GW} height={GH}>
            {/* grid lines */}
            <line x1={gp} y1={GH/2} x2={GW-gp/2} y2={GH/2} stroke="#e5e7eb" strokeWidth="1.5"/>
            <line x1={gp} y1={gp} x2={gp} y2={GH-gp/2} stroke="#e5e7eb" strokeWidth="1"/>
            {/* zero crossings tick */}
            {[90,180,270,360].map(d=>(
              <line key={d} x1={toGX(d)} y1={GH/2-3} x2={toGX(d)} y2={GH/2+3} stroke="#d1d5db" strokeWidth="1.5"/>
            ))}
            {/* wave */}
            <polyline points={wavePts} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round"/>
            {/* vertical dashed to dot */}
            <line x1={dotGX} y1={GH/2} x2={dotGX} y2={dotGY} stroke={color} strokeWidth="1.5" strokeDasharray="4,3" opacity="0.7"/>
            {/* moving dot */}
            <circle cx={dotGX} cy={dotGY} r="7" fill={color} stroke="#fff" strokeWidth="2.5"/>
            {/* labels */}
            <text x={gp+2} y={gp+8} fontSize="9" fill="#9ca3af" fontWeight="700">1</text>
            <text x={gp+2} y={GH-gp+2} fontSize="9" fill="#9ca3af" fontWeight="700">-1</text>
            {[90,180,270,360].map(d=>(
              <text key={d} x={toGX(d)-8} y={GH-2} fontSize="8" fill="#9ca3af">{d}°</text>
            ))}
          </svg>
        </div>
      </div>

      {/* Live value */}
      <div style={{textAlign:'center',marginTop:10,padding:'8px 16px',background:'#f5f3ff',borderRadius:12}}>
        <span style={{fontSize:15,fontWeight:800,color:'#6d28d9'}}>
          {mode}({deg}°) ={' '}
          <span style={{fontSize:20,color}}>{curV.toFixed(2)}</span>
        </span>
        <span style={{fontSize:12,color:'#9ca3af',marginLeft:10}}>
          {Math.abs(curV) > 0.99 ? '📌 최댓값!' : Math.abs(curV) < 0.01 ? '📌 0!' : ''}
        </span>
      </div>

      {/* Sin value table */}
      <div style={{marginTop:14,borderRadius:12,overflow:'hidden',border:'1.5px solid #c4b5fd'}}>
        <div style={{background:'#7c3aed',padding:'7px 12px',color:'#fff',fontWeight:800,fontSize:13}}>
          📋 꼭 외워야 할 sin·cos 값 표
        </div>
        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}>
            <thead>
              <tr style={{background:'#ede9fe'}}>
                {['각도','sin','cos'].map(h=>(
                  <th key={h} style={{padding:'7px 10px',color:'#6d28d9',fontWeight:800,textAlign:'center',borderBottom:'1px solid #ddd8fe'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sinTable.map((row,i)=>(
                <tr key={i} style={{background:i%2===0?'#faf9ff':'#fff'}}>
                  <td style={{padding:'7px 10px',textAlign:'center',fontWeight:800,color:'#7c3aed'}}>{row.a}</td>
                  <td style={{padding:'7px 10px',textAlign:'center',fontWeight:700,color:'#ef4444'}}>{row.sv}</td>
                  <td style={{padding:'7px 10px',textAlign:'center',fontWeight:700,color:'#2563eb'}}>{row.cv}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{background:'#ede9fe',padding:'6px 12px',fontSize:12,color:'#6d28d9',fontWeight:700}}>
          💡 sin은 0→½→√2/2→√3/2→1  /  cos는 sin을 거꾸로!
        </div>
      </div>
    </div>
  );
}

function StairsDemo() {
  const vals=[1,4,7,10,13];
  return (
    <div style={{display:'flex',alignItems:'flex-end',gap:6,justifyContent:'center',padding:'10px 0 4px'}}>
      {vals.map((v,i)=>(
        <div key={i} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:3}}>
          <span style={{fontSize:12,fontWeight:700,color:'#1d4ed8'}}>{v}</span>
          <div style={{width:36,borderRadius:'6px 6px 0 0',background:'linear-gradient(180deg,#60a5fa,#2563eb)',height:`${20+i*12}px`}}/>
          <span style={{fontSize:11,color:'#93c5fd'}}>a{i+1}</span>
        </div>
      ))}
      <span style={{fontSize:18,color:'#2563eb',marginBottom:20,marginLeft:2}}>…</span>
    </div>
  );
}

function CellsDemo() {
  const [tick,setTick]=useState(0);
  useEffect(()=>{const t=setInterval(()=>setTick(p=>p+1),800);return()=>clearInterval(t);},[]);
  const step=tick%5; const counts=[1,3,9,27];
  return (
    <div style={{textAlign:'center',padding:'6px 0'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,flexWrap:'wrap'}}>
        {counts.map((c,i)=>(
          <div key={i} style={{display:'flex',alignItems:'center',gap:8}}>
            <div style={{display:'flex',flexWrap:'wrap',gap:3,width:Math.min(c,9)*14+'px',justifyContent:'center'}}>
              {Array.from({length:Math.min(c,9)}).map((_,j)=>(
                <div key={j} style={{width:12,height:12,borderRadius:'50%',background:i===step?'#fbbf24':'#10b981',transition:'background .3s'}}/>
              ))}
            </div>
            {i<counts.length-1&&<span style={{color:'#047857',fontWeight:700,fontSize:15}}>×3→</span>}
          </div>
        ))}
        <span style={{color:'#047857',fontWeight:700,fontSize:16}}>…</span>
      </div>
      <div style={{fontSize:12,color:'#047857',marginTop:6,fontWeight:600}}>
        {step<4?`${['1','3','9','27'][step]}마리 → 3배씩 복제 중!`:'무한 증식!'}
      </div>
    </div>
  );
}

function SigmaDemo() {
  const [active,setActive]=useState(-1);
  useEffect(()=>{const t=setInterval(()=>setActive(p=>(p>=4?-1:p+1)),700);return()=>clearInterval(t);},[]);
  const nums=[1,2,3,4,5];
  const total=nums.slice(0,Math.max(0,active+1)).reduce((a,b)=>a+b,0);
  return (
    <div style={{textAlign:'center',padding:'8px 0 4px'}}>
      <div style={{display:'flex',justifyContent:'center',gap:6,marginBottom:8}}>
        {nums.map((n,i)=>(
          <div key={i} style={{width:36,height:36,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:17,transition:'all .3s',background:i<=active?'linear-gradient(135deg,#f59e0b,#ef4444)':'#f3f4f6',color:i<=active?'#fff':'#9ca3af',transform:i===active?'scale(1.2)':'scale(1)'}}>{n}</div>
        ))}
      </div>
      <div style={{fontSize:14,color:'#b45309',fontWeight:700}}>누적 합 = <span style={{fontSize:22,color:'#ef4444'}}>{total}</span></div>
    </div>
  );
}

function DominoDemo() {
  const [fallen,setFallen]=useState(0);
  useEffect(()=>{
    if(fallen<5){const t=setTimeout(()=>setFallen(p=>p+1),600);return()=>clearTimeout(t);}
    else{const t=setTimeout(()=>setFallen(0),1800);return()=>clearTimeout(t);}
  },[fallen]);
  return (
    <div style={{display:'flex',alignItems:'flex-end',gap:10,justifyContent:'center',padding:'10px 0 4px',height:72}}>
      {[1,2,3,4,5].map((n,i)=>(
        <div key={i} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:2}}>
          <span style={{fontSize:11,color:'#be185d',fontWeight:700}}>n={n}</span>
          <div style={{width:16,height:44,borderRadius:4,border:'1.5px solid #db2777',background:i<fallen?'#fce7f3':'linear-gradient(180deg,#ec4899,#be185d)',transformOrigin:'bottom center',transform:i<fallen?'rotate(80deg) translateX(10px)':'rotate(0deg)',transition:`transform .35s ease ${i*.08}s`}}/>
        </div>
      ))}
      <span style={{color:'#be185d',fontSize:18,marginBottom:20}}>…</span>
    </div>
  );
}

function VisualDemo({type}:{type:string}) {
  if(type==='trig')   return <TrigDemo/>;
  if(type==='stairs') return <StairsDemo/>;
  if(type==='cells')  return <CellsDemo/>;
  if(type==='sigma')  return <SigmaDemo/>;
  if(type==='domino') return <DominoDemo/>;
  return null;
}

/* ─── State ──────────────────────────────────────────────────────────── */
type QS = 'idle'|'correct'|'wrong';
interface TS { step:number; input:string; status:QS; tries:number; done:boolean }
const init = ():TS => ({step:0,input:'',status:'idle',tries:0,done:false});

/* ─── App ────────────────────────────────────────────────────────────── */
export default function App() {
  const [openId,setOpenId]=useState<string|null>(null);
  const [states,setStates]=useState<Record<string,TS>>(
    ()=>Object.fromEntries(TOPICS.map(t=>[t.id,init()]))
  );
  const inputRefs=useRef<Record<string,HTMLInputElement|null>>({});
  const doneCount=Object.values(states).filter(s=>s.done).length;

  const upd=(id:string,p:Partial<TS>)=>setStates(prev=>({...prev,[id]:{...prev[id],...p}}));

  const check=(t:TopicData)=>{
    const raw=states[t.id].input.trim().replace(/\s+/g,'').toLowerCase();
    const ok=t.quiz.ok.some(a=>a.replace(/\s+/g,'').toLowerCase()===raw);
    if(ok) upd(t.id,{status:'correct',done:true});
    else   upd(t.id,{status:'wrong',tries:states[t.id].tries+1});
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{__html:CSS}}/>
      <div style={{fontFamily:"'Segoe UI','Apple SD Gothic Neo',sans-serif",background:'#f0f4ff',minHeight:'100vh'}}>

        {/* HERO */}
        <header style={{background:'linear-gradient(135deg,#4f46e5 0%,#7c3aed 50%,#db2777 100%)',padding:'34px 20px 28px',textAlign:'center'}}>
          <div style={{fontSize:44,marginBottom:6}}>🎉</div>
          <h1 style={{color:'#fff',fontSize:25,fontWeight:800,margin:'0 0 6px'}}>수학 겁쟁이 탈출 작전!</h1>
          <p style={{color:'rgba(255,255,255,.85)',fontSize:14,margin:'0 0 16px'}}>단계별로 배우고, 직접 풀면서 이해해요 ✨</p>
          <div style={{maxWidth:340,margin:'0 auto',background:'rgba(255,255,255,.15)',borderRadius:18,padding:'12px 18px'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
              <span style={{color:'#fff',fontSize:13,fontWeight:700}}>🏆 정복한 단원</span>
              <span style={{color:'#fef3c7',fontSize:16,fontWeight:800}}>{doneCount}/{TOPICS.length}</span>
            </div>
            <div style={{background:'rgba(255,255,255,.25)',borderRadius:10,height:10,overflow:'hidden',marginBottom:10}}>
              <div style={{background:'linear-gradient(90deg,#fbbf24,#f59e0b)',height:'100%',width:`${(doneCount/TOPICS.length)*100}%`,borderRadius:10,transition:'width .6s ease'}}/>
            </div>
            <div style={{display:'flex',justifyContent:'center',gap:10}}>
              {TOPICS.map(t=>(
                <span key={t.id} style={{fontSize:22,filter:states[t.id].done?'none':'grayscale(1) opacity(.35)',transition:'filter .4s',animation:states[t.id].done?'popIn .5s ease':'none'}}>{t.emoji}</span>
              ))}
            </div>
          </div>
        </header>

        <main style={{maxWidth:740,margin:'0 auto',padding:'18px 14px 56px'}}>
          {TOPICS.map(t=>{
            const ts=states[t.id];
            const isOpen=openId===t.id;
            const TOTAL=t.steps.length+1;
            const pct=(ts.step/TOTAL)*100;

            return (
              <div key={t.id} style={{marginBottom:16}}>
                {/* Card header */}
                <button onClick={()=>setOpenId(p=>p===t.id?null:t.id)}
                  style={{width:'100%',border:'none',padding:0,cursor:'pointer',background:'none',borderRadius:isOpen?'20px 20px 0 0':20,overflow:'hidden',boxShadow:'0 4px 20px rgba(0,0,0,.12)',display:'block'}}>
                  <div style={{background:t.gradient,display:'flex',alignItems:'center',gap:12,padding:'15px 18px',textAlign:'left'}}>
                    <span style={{fontSize:34,position:'relative',lineHeight:1}}>
                      {t.emoji}
                      {ts.done&&<span style={{position:'absolute',top:-4,right:-6,fontSize:14,animation:'popIn .4s ease'}}>⭐</span>}
                    </span>
                    <div style={{flex:1}}>
                      <div style={{color:'#fff',fontWeight:800,fontSize:16}}>{t.title}</div>
                      <div style={{color:'rgba(255,255,255,.75)',fontSize:12,marginTop:1}}>{t.subtitle}</div>
                    </div>
                    {ts.done&&<span style={{background:'#fef3c7',color:'#92400e',fontSize:11,fontWeight:700,padding:'3px 8px',borderRadius:20,whiteSpace:'nowrap'}}>완료 🎯</span>}
                    <span style={{color:'rgba(255,255,255,.8)',fontSize:17,marginLeft:4}}>{isOpen?'▲':'▼'}</span>
                  </div>
                  <div style={{position:'relative',height:5,background:'rgba(0,0,0,.12)'}}>
                    <div style={{position:'absolute',left:0,top:0,height:'100%',background:'rgba(255,255,255,.6)',width:`${pct}%`,transition:'width .4s ease',borderRadius:'0 4px 4px 0'}}/>
                  </div>
                  <div style={{background:t.light,padding:'8px 18px',display:'flex',alignItems:'center',gap:8,textAlign:'left'}}>
                    <span style={{fontSize:13}}>💡</span>
                    <span style={{color:t.accent,fontSize:13,fontWeight:600}}>{t.steps[0].body.split('\n')[0]}</span>
                  </div>
                </button>

                {/* Expanded */}
                {isOpen&&(
                  <div style={{borderRadius:'0 0 20px 20px',overflow:'hidden',border:`2px solid ${t.accent}22`,borderTop:'none',boxShadow:'0 8px 24px rgba(0,0,0,.10)',animation:'slideDown .22s ease'}}>
                    {/* Step dots */}
                    <div style={{background:t.light,padding:'10px 18px',display:'flex',alignItems:'center',gap:8,borderBottom:`1px solid ${t.accent}18`}}>
                      {Array.from({length:TOTAL}).map((_,i)=>(
                        <div key={i} style={{height:9,borderRadius:5,transition:'all .3s',width:i===ts.step?26:10,background:i<ts.step?t.accent:i===ts.step?t.accent:`${t.accent}30`}}/>
                      ))}
                      <span style={{marginLeft:'auto',color:t.accent,fontSize:12,fontWeight:700,whiteSpace:'nowrap'}}>
                        {ts.step<t.steps.length?`${ts.step+1}/${TOTAL}단계`:'🚀 퀴즈!'}
                      </span>
                    </div>

                    {/* Content */}
                    <div key={ts.step} style={{background:'#fff',padding:'20px',animation:'fadeSlide .25s ease'}}>
                      {ts.step < t.steps.length ? (
                        <div>
                          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:14}}>
                            <span style={{background:t.accent,color:'#fff',borderRadius:10,padding:'3px 10px',fontSize:12,fontWeight:700}}>{ts.step+1}단계</span>
                            <span style={{fontSize:19}}>{t.steps[ts.step].icon}</span>
                            <span style={{color:t.accent,fontWeight:800,fontSize:16}}>{t.steps[ts.step].label}</span>
                          </div>

                          {/* Show visual on step 1 (story) for ALL topics */}
                          {ts.step===1&&(
                            <div style={{background:t.light,borderRadius:14,marginBottom:14,padding:'10px 6px 8px'}}>
                              <VisualDemo type={t.visual}/>
                            </div>
                          )}

                          <div style={{background:t.light,borderRadius:12,padding:'14px 16px',whiteSpace:'pre-line',fontSize:15,color:'#374151',lineHeight:1.8,marginBottom:t.steps[ts.step].extra?12:0}}>
                            {t.steps[ts.step].body}
                          </div>
                          {t.steps[ts.step].extra&&(
                            <div style={{background:t.tag,borderRadius:10,padding:'10px 14px',fontSize:13,color:t.accent,fontWeight:600,whiteSpace:'pre-line'}}>
                              {t.steps[ts.step].extra}
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Quiz */
                        <div>
                          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:14}}>
                            <span style={{background:t.accent,color:'#fff',borderRadius:10,padding:'3px 10px',fontSize:12,fontWeight:700}}>{TOTAL}단계</span>
                            <span style={{fontSize:19}}>🚀</span>
                            <span style={{color:t.accent,fontWeight:800,fontSize:16}}>직접 풀어봐요!</span>
                          </div>
                          <div style={{background:t.light,borderRadius:14,padding:'16px',marginBottom:14}}>
                            <div style={{fontSize:13,color:t.accent,fontWeight:700,marginBottom:6}}>❓ 문제</div>
                            <div style={{color:'#1f2937',fontSize:16,fontWeight:700,whiteSpace:'pre-line',lineHeight:1.7}}>{t.quiz.q}</div>
                          </div>
                          {ts.status!=='correct'&&(
                            <div style={{display:'flex',gap:8,marginBottom:10,animation:ts.status==='wrong'?'shake .4s ease':'none'}}>
                              <input
                                ref={el=>{inputRefs.current[t.id]=el;}}
                                value={ts.input}
                                onChange={e=>upd(t.id,{input:e.target.value,status:'idle'})}
                                onKeyDown={e=>{if(e.key==='Enter')check(t);}}
                                placeholder="숫자로 입력하세요…"
                                style={{flex:1,padding:'14px 16px',borderRadius:14,fontSize:17,fontWeight:700,border:`2px solid ${ts.status==='wrong'?'#ef4444':`${t.accent}55`}`,background:ts.status==='wrong'?'#fef2f2':'#fff',color:'#1f2937'}}
                              />
                              <button onClick={()=>check(t)} style={{padding:'14px 18px',borderRadius:14,border:'none',background:t.gradient,color:'#fff',fontWeight:800,fontSize:16,cursor:'pointer',whiteSpace:'nowrap'}}>확인 ✓</button>
                            </div>
                          )}
                          {ts.status==='wrong'&&(
                            <div style={{background:'#fef2f2',border:'2px solid #ef4444',borderRadius:14,padding:'14px 16px',marginBottom:10,animation:'slideDown .25s ease'}}>
                              <div style={{color:'#dc2626',fontWeight:800,fontSize:15,marginBottom:ts.tries>=1?6:0}}>❌ 아직 아니에요! 다시 도전해봐요 💪</div>
                              {ts.tries>=1&&<div style={{color:'#6b7280',fontSize:14,lineHeight:1.6}}>💡 힌트: {t.quiz.hint}</div>}
                            </div>
                          )}
                          {ts.status==='correct'&&(
                            <div style={{background:'#ecfdf5',border:'2px solid #10b981',borderRadius:16,padding:'22px',textAlign:'center',animation:'bounceUp .5s ease'}}>
                              <div style={{fontSize:50,marginBottom:6}}>🎉</div>
                              <div style={{color:'#065f46',fontWeight:800,fontSize:20,marginBottom:6}}>완벽해요! 정답이에요!</div>
                              <div style={{background:'rgba(16,185,129,.1)',borderRadius:10,padding:'10px 14px',fontSize:13,color:'#047857',lineHeight:1.7}}>📝 {t.quiz.hint}</div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Nav */}
                    <div style={{background:'#f8fafc',padding:'12px 16px',display:'flex',gap:10,borderTop:`1px solid ${t.accent}18`}}>
                      <button onClick={()=>upd(t.id,{step:Math.max(0,ts.step-1),status:'idle'})} disabled={ts.step===0}
                        style={{flex:1,padding:'13px',borderRadius:14,fontWeight:700,fontSize:15,cursor:ts.step===0?'default':'pointer',border:`2px solid ${ts.step===0?'#e5e7eb':t.accent+'55'}`,background:ts.step===0?'#f3f4f6':'#fff',color:ts.step===0?'#9ca3af':t.accent}}>
                        ← 이전
                      </button>
                      {ts.step<t.steps.length?(
                        <button onClick={()=>upd(t.id,{step:ts.step+1})}
                          style={{flex:2,padding:'13px',borderRadius:14,border:'none',background:t.gradient,color:'#fff',fontWeight:800,fontSize:15,cursor:'pointer'}}>
                          {ts.step===t.steps.length-1?'퀴즈 풀기 🚀':'다음 →'}
                        </button>
                      ):ts.done?(
                        <button onClick={()=>setOpenId(null)}
                          style={{flex:2,padding:'13px',borderRadius:14,border:'none',background:'linear-gradient(135deg,#10b981,#059669)',color:'#fff',fontWeight:800,fontSize:15,cursor:'pointer'}}>
                          🎉 완료! 다음 단원으로 →
                        </button>
                      ):null}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {doneCount===TOPICS.length&&(
            <div style={{background:'linear-gradient(135deg,#4f46e5,#7c3aed)',borderRadius:22,padding:'28px 20px',textAlign:'center',marginTop:8,animation:'bounceUp .6s ease',boxShadow:'0 10px 40px rgba(79,70,229,.35)'}}>
              <div style={{fontSize:50,marginBottom:8}}>🏆</div>
              <div style={{color:'#fff',fontWeight:800,fontSize:24,marginBottom:4}}>모든 단원 정복!</div>
              <div style={{color:'rgba(255,255,255,.85)',fontSize:16}}>이제 수학이 두렵지 않아요! ✨</div>
            </div>
          )}
          <footer style={{textAlign:'center',padding:'18px 0 8px'}}>
            <p style={{color:'#9ca3af',fontSize:13}}>✨ 수학은 무섭지 않아요. 아직 친해지지 않았을 뿐이에요! ✨</p>
          </footer>
        </main>
      </div>
    </>
  );
}
