// 설계기준서(AC-001·003·004·006)와 앱 상수·계산식의 일치를 확인하는 회귀 테스트.
// 실행: node tests/standards.test.js   (외부 패키지 없음)
// 기준서가 바뀌면 아래 기대값을 기준서와 같이 고친다. 앱과 기준서가 따로 가지 않게 하는 장치다.
const fs=require('fs'), path=require('path');
// Windows 에서 git 이 CRLF 로 꺼내도 같은 결과가 나오게 줄바꿈을 LF 로 맞춘다 (2026-11-27)
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/\r\n/g,'\n');
const grab=(re,name)=>{const m=src.match(re); if(!m) throw new Error('코드에서 찾지 못함: '+name); return m[0];};
const g={};
new Function('g',[
  grab(/function pws\(t\)[^\n]*/,'pws'),
  grab(/function omegaWB\(tdb,twb\)\{[\s\S]*?\n[^\n]*\}/,'omegaWB'),
  grab(/function omegaRH\([^\n]*/,'omegaRH'),
  grab(/const WEATHER_DATA = \{[\s\S]*?\n\};/,'WEATHER_DATA'),
  grab(/const INSUL_ZONE = \{[\s\S]*?\n\};/,'INSUL_ZONE'),
  grab(/const UREF = \{[\s\S]*?\n\};/,'UREF'),
  grab(/const UFLOOR = \{[\s\S]*?\n\};/,'UFLOOR'),
  grab(/const RT = \{[\s\S]*?\n\};/,'RT'),
  grab(/const DIR_HF = \{[^\n]*/,'DIR_HF'),
  grab(/const DIR_HF_ROOF = [^\n]*/,'DIR_HF_ROOF'),
  "Object.assign(g,{pws,omegaWB,omegaRH,WEATHER_DATA,INSUL_ZONE,UREF,UFLOOR,RT,DIR_HF,DIR_HF_ROOF});"
].join('\n'))(g);

let pass=0, fail=0; const ok=(c,msg)=>{ if(c)pass++; else {fail++; console.log('  ✗ '+msg);} };
const near=(a,b,t)=>Math.abs(a-b)<=t;

// ── AC-001 2장 확정값 (2026-09-30) ──────────────────────────
const AC001={ // 지역: [여름DB, 여름WB, 여름RH, 여름x, 겨울DB, 겨울WB, 겨울RH, 겨울x]
 '서울':[31.2,25.5,63.6,0.01827,-11.3,-12.3,63,0.00090],'인천':[30.1,25.0,66.4,0.01790,-10.4,-11.6,58,0.00089],
 '수원':[31.2,25.5,63.6,0.01827,-12.4,-13.2,70,0.00090],'춘천':[31.6,25.2,60.0,0.01760,-14.7,-15.2,77,0.00080],
 '강릉':[31.6,25.1,59.4,0.01743,-7.9,-9.9,42,0.00081],'대전':[32.3,25.5,58.3,0.01780,-10.3,-11.1,71,0.00110],
 '청주':[32.5,25.8,59.0,0.01823,-12.1,-12.7,76,0.00101],'전주':[32.4,25.8,59.5,0.01827,-8.7,-9.6,72,0.00129],
 '서산':[31.1,25.8,65.9,0.01882,-9.6,-10.3,78,0.00129],'광주':[31.8,26.0,63.5,0.01887,-6.6,-7.7,70,0.00151],
 '대구':[33.3,25.8,55.4,0.01789,-7.6,-9.0,61,0.00120],'부산':[30.7,26.2,70.4,0.01968,-5.3,-7.5,46,0.00111],
 '진주':[31.6,26.3,66.2,0.01947,-8.4,-9.2,76,0.00140],'울산':[32.2,26.8,66.0,0.02010,-7.0,-8.1,70,0.00146],
 '포항':[32.5,26.0,60.1,0.01857,-6.4,-8.7,41,0.00090],'목포':[31.1,26.3,68.8,0.01969,-4.7,-5.7,75,0.00190],
 '제주':[30.9,26.3,69.9,0.01977,0.1,-1.5,70,0.00266]};
console.log('AC-001 지역 외기조건');
Object.entries(AC001).forEach(([k,e])=>{const w=g.WEATHER_DATA[k]; ok(!!w,k+' 없음'); if(!w)return;
  const got=[w.s_db,w.s_wb,w.s_rh,w.s_x,w.w_db,w.w_wb,w.w_rh,w.w_x];
  e.forEach((v,i)=>ok(near(got[i],v,1e-9),`${k} ${i}번째 값 ${got[i]} ≠ 기준서 ${v}`));
  ok(near(g.omegaWB(w.s_db,w.s_wb),w.s_x,0.000006),`${k} 습구→수분비 계산 ${g.omegaWB(w.s_db,w.s_wb).toFixed(5)} ≠ ${w.s_x}`);
});

// ── AC-003·004 실 유형 실내조건 ─────────────────────────────
console.log('AC-003·004 실 유형');
const AC003={office:[26,50,21,null],control:[24,50,24,50],locker:[26,60,22,null],shower:[null,null,24,null],
 kitchen:[26,50,21,null],toilet:[null,null,20,null],elec:[30,null,null,null],mech:[null,null,5,null],
 genset:[null,null,null,null],storage:[null,null,null,null]};
Object.entries(AC003).forEach(([k,e])=>{const t=g.RT[k]; ok(!!t,k+' 없음'); if(!t)return;
  [t.cdb,t.crh,t.hdb,t.hrh].forEach((v,i)=>ok(v===e[i],`${k} ${['냉방DB','냉방RH','난방DB','난방RH'][i]} ${v} ≠ 기준서 ${e[i]}`));});
const humid=Object.entries(g.RT).filter(([k,t])=>t.hrh!=null).map(([k])=>k);
ok(humid.length===1&&humid[0]==='control',`난방 RH(가습)는 중앙제어실류만: 현재 ${humid}`);
const x2450=g.omegaRH(24,50);
ok(near(x2450*1000,9.3,0.05),`24℃·50% 수분비 ${(x2450*1000).toFixed(2)} ≠ 9.3 g/kgDA`);
ok(near(360*(x2450-0.00090),3.0,0.05),`AC-004 가습량 예제 ${(360*(x2450-0.0009)).toFixed(2)} ≠ 약 3.0 kg/h`);

// ── AC-006 단열 지역구분과 별표1 fallback ───────────────────
console.log('AC-006 외피 U값');
const ZONE={'서울':'중부2','인천':'중부2','수원':'중부2','춘천':'중부1','강릉':'중부2','대전':'중부2','청주':'중부2',
 '전주':'중부2','서산':'중부2','광주':'남부','대구':'남부','부산':'남부','진주':'남부','울산':'남부','포항':'남부','목포':'남부','제주':'제주도'};
Object.entries(ZONE).forEach(([k,z])=>ok(g.INSUL_ZONE[k]===z,`${k} 지역구분 ${g.INSUL_ZONE[k]} ≠ ${z}`));
const U={'중부1':[0.170,0.150,1.300,0.240,0.170],'중부2':[0.240,0.150,1.500,0.290,0.200],
 '남부':[0.320,0.180,1.800,0.350,0.250],'제주도':[0.410,0.250,2.200,0.470,0.330]};
Object.entries(U).forEach(([z,e])=>{const u=g.UREF[z],f=g.UFLOOR[z];
  [u.wall,u.roof,u.win,f.ground,f.outdoor].forEach((v,i)=>ok(near(v,e[i],1e-9),`${z} ${['외벽','지붕','창','접지바닥','외기바닥'][i]} ${v} ≠ ${e[i]}`));});

// ── AC-005 난방 방위계수 (표 2.36 채택, 2026-10-05) ───────────
console.log('AC-005 방위계수');
[['N',1.20],['E',1.10],['S',1.00],['W',1.10]].forEach(([d,v])=>ok(near(g.DIR_HF[d],v,1e-9),`방위계수 ${d} ${g.DIR_HF[d]} ≠ ${v}`));
ok(near(g.DIR_HF_ROOF,1.20,1e-9),`지붕 방위계수 ${g.DIR_HF_ROOF} ≠ 1.20`);
// AC-005 4.4.2 예제: 침기 135·외기 250 ㎥/h, ΔT 32.3K, 계수 0.336
ok(Math.round(0.336*135*32.3)===1465&&Math.round(0.336*250*32.3)===2713,'AC-005 4.4.2 침기·외기 열손실 예제');
ok(233+485+1465+2713===4896&&4896-1630===3266,'AC-005 4.4.2 합계 4,896 W / 비교값 3,266 W');

// ── AC-032 저수조 동시사용률·기구 (2026-10-05판 2.1·2.2, 주방싱크·세탁기 사용자 지정 2026-10-19) ──
console.log('AC-032 저수조');
const wt={};new Function('g',[grab(/const WT_FX=\[[\s\S]*?\]\];/,'WT_FX'),grab(/const WT_SIM=[^\n]*/,'WT_SIM'),'Object.assign(g,{WT_FX,WT_SIM});'].join('\n'))(wt);
const SIM032=[[2,100],[3,80],[4,75],[5,70],[10,53],[15,48],[20,44],[30,40],[50,36],[100,30]];
ok(JSON.stringify(wt.WT_SIM)===JSON.stringify(SIM032),`저수조 동시사용률 ${JSON.stringify(wt.WT_SIM)} ≠ AC-032 2.2`);
[['대변기(세정밸브)',15,6],['소변기(세정밸브)',6,15],['세면기',10,12],['샤워기',16,3],['주방싱크',15,6],['세탁기',15,1]].forEach(([n,l,u])=>{
  const r=wt.WT_FX.find(x=>x[1]===n);ok(r&&r[2]===l&&r[3]===u,`${n} 1회 ${r&&r[2]} L·${r&&r[3]} 회/h ≠ ${l}·${u}`);});
new Function('g',[grab(/const WT_SIM=[^\n]*/,'WT_SIM'),grab(/function wtSimRate\(n\)[^\n]*/,'wtSimRate'),'g.f=wtSimRate;'].join('\n'))(wt);
[[1,100],[2,100],[3,80],[9,53],[10,53],[17,44],[19,44],[21,40],[36,36],[100,30],[150,30]].forEach(([n,v])=>ok(wt.f(n)===v,`기구 ${n}개 동시사용률 ${wt.f(n)} ≠ ${v} (다음 큰 행)`));
// AC-033 표 3.5 행 선택 (위로 근접, 공란 건너뜀) — 5.4 예제 68 → 80행 235, 43 → 50행 193
const bpx={};new Function('g',[grab(/const BP_T35=\[[\s\S]*?\]\];/,'BP_T35'),grab(/function bpFlow\(w,valve\)[^\n]*/,'bpFlow'),'g.f=bpFlow;g.T=BP_T35;'].join('\n'))(bpx);
[[68,true,80,235],[72,true,80,235],[43,true,50,193],[45,true,50,193],[275,false,300,322],[4,true,5,83],[3,false,3,11]].forEach(([w,v,row,q])=>{const r=bpx.f(w,v);ok(r&&r.row===row&&r.q===q,`WSFU ${w} ${v?'밸브':'탱크'} → ${r&&r.row}행 ${r&&r.q} ≠ ${row}행 ${q}`);});
ok(bpx.T.length===55&&bpx.T.find(r=>r[0]===358)===undefined,'표 3.5 행 수');
// 표 3.4 (b) 상업용 — 1회 세정량으로 행 선택 (사용자 제공 원표 356쪽)
const bu={};new Function('g',[grab(/const BP_FLUSH_KDS=[^\n]*/,'BP_FLUSH_KDS'),grab(/function bpUnit\(k,lpf\)\{[\s\S]*?\n\}/,'bpUnit'),'g.f=bpUnit;'].join('\n'))(bu);
[['f2',15,8.0],['f2',6,5.0],['f3',6,5.0],['f3',3.8,4.0],['f1',10,1.0],['f4',16,2.0],['f6',15,1.0],['f7',15,null]].forEach(([k,l,v])=>ok(bu.f(k,l)[0]===v,`표 3.4(b) ${k} ${l} L → ${bu.f(k,l)[0]} ≠ ${v}`));
// 회사 엑셀 예제: 대변기 16·소변기 6·세면기 4·샤워 10 = 36개, 2,940 L/h
ok([[15,6,16],[6,15,6],[10,12,4],[16,3,10]].reduce((s,[l,u,c])=>s+l*u*c,0)===2940,'회사 엑셀 예제 2,940 L/h');
ok(new Set(wt.WT_FX.map(x=>x[0])).size===wt.WT_FX.length&&wt.WT_FX.some(x=>x[0]==='f5'),'기구 키 중복 없음·기타(f5) 유지');

// ── 2026-10-23 최종 검토 확정값 ─────────────────────────────
console.log('2026-10-23 검토 확정값');
ok(/const SC_REF = 0\.87;/.test(src),'일사 SC 기준 0.87 (SC=SHGC÷0.87)');
ok(/sg\[d\]=winA\(room,d\)\*\(wn\.shgc\/SC_REF\)/.test(src),'일사부하에 SC 적용 (창 면적 = 폭×높이×개수)');
ok(/const IW_U=2\.71;/.test(src),'내벽 기본 U 2.71 (콘크리트 200·양면 미장)');
ok(near(1/(0.11+0.11+0.2/1.6+0.036/1.5),2.71,0.005),'내벽 U 계산식 = 2.71');
ok(/lw:6, eqKW:0/.test(src)&&g.RT.office.lw===6,'새 실 조명 기본값 = 사무실 6 W/㎡');
ok((src.match(/shgc:0\.6,/g)||[]).length===4,'창 SHGC 기본값 0.6 (4방위)');
ok(!/iw_u/.test(src),'화장실 내벽 별도 U(2.38) 폐지');
ok(/function fFacC\(r\)\{ const m=fMode\(r\); return m==='outdoor'\?1:\(m==='soil'\?0:0\.5\); \}/.test(src),'바닥 냉방계수: 땅 0 · 비공조실 위 0.5 · 필로티 1');
ok(g.RT.office.lb==='사무실류','실 유형 명칭: 사무실류');

// ── 2026-11-02 전기온수기 가열능력 (학회 설계기준 표 4.2-1 주 1) ──────
console.log('2026-11-02 전기온수기 가열능력');
ok(!/heatHrs/.test(src),'가열시간으로 나누는 식 폐지');
{const line=grab(/const autoKw=Qh>0[^\n]*/,'autoKw');
 const kw=new Function('Qh','dTw',line+'\nreturn autoKw;');
 ok(kw(45,45)===2.4,'세면기 5개 예제: 45 L/h × 45℃ × 1.163 = 2.36 → 2.4 kW');
 ok(kw(0,45)===0&&kw(45,0)===0,'급탕량·온도차 0 이면 0 kW');}

// ── 2026-11-04 급탕 동시사용률 — 학회 설계기준 표 4.5 (2003 ASHRAE) ──────
console.log('2026-11-04 급탕 동시사용률 표 4.5');
{const hw={};new Function('g',grab(/const HW_USE_ALL=\[[\s\S]*?\]\];/,'HW_USE')+'\ng.T=HW_USE_ALL;')(hw);
 const T45={house:[30,0.70],apt:[30,1.25],office:[30,2.00],hotel:[25,0.80],hosp:[25,0.60],factory:[40,1.00],school:[40,1.00],ymca:[40,1.00],gym:[40,1.00]};
 ok(hw.T.length===9,'표 4.5 건물 용도 9종');
 Object.entries(T45).forEach(([k,[p,h]])=>{const r=hw.T.find(x=>x[0]===k);ok(r&&r[2]===p&&r[3]===h,`표 4.5 ${k}: ${r&&r[2]}%·${r&&r[3]} ≠ ${p}%·${h}`);});}
ok(!/const SIM=\[\[3,100\]/.test(src),'실별 전기온수기 기구 수 곡선 폐지');
ok(/storeFactor=defH\('storeFactor',useRowR\[3\]\)/.test(src),'실별 저탕용량 계수 = 용도별 표 값');

// ── 2026-11-04 표 4.5 기구별 급탕량·보일러 가열능력 ──────
console.log('2026-11-04 표 4.5 기구별 급탕량');
{const fx={};new Function('g',grab(/const HW_USE_ALL=\[[\s\S]*?\]\];/,'HW_USE')+'\n'+grab(/const FX45=\[[\s\S]*?\]\]\];/,'FX45')+'\ng.U=HW_USE_ALL;g.F=FX45;')(fx);
 const col=k=>fx.U.findIndex(x=>x[0]===k), v=(f,k)=>{const r=fx.F.find(x=>x[0]===f);return r&&r[2][col(k)];};
 ok(fx.F.length===11&&fx.F.every(r=>r[2].length===9),'표 4.5 기구 11종 × 용도 9종');
 ok(JSON.stringify(fx.F.find(x=>x[0]==='sh')[3])==='[0,0,0,0,0,850,850,850,850]','샤워 원래 표 값(850) 보존 표시');
 [['wb','factory',5.5],['wb','school',57],['sh','factory',360],['sh','gym',360],['sh','hotel',284],['sh','hotel',284],['sh','office',114],['ks','hotel',114],['mop','apt',76],['ba','ymca',106],['hub','hosp',2270],['hydro','hosp',1520],['tub','gym',114],['cafe','factory',0],['pwb','gym',7.6]]
   .forEach(([f,k,e])=>ok(v(f,k)===e,`표 4.5 ${f}/${k}: ${v(f,k)} ≠ ${e}`));
 ok(JSON.stringify(v('dw','hotel'))==='[190,570]'&&JSON.stringify(v('dw','factory'))==='[75,380]','식기세척기 범위값');}
ok(!/가열능력은 계산하지 않는다/.test(src),'보일러: 가열능력 미계산 판단 폐지');
ok(/const reqKW=\(Qh>0&&Th>Tc\)\?Math\.ceil\(Qh\*\(Th-Tc\)\*1\.163\/100\)\/10:0;/.test(src),'보일러 가열능력 = Qh × (Th−Tc) × 1.163 (표 4.5 주 1)');
ok(/Qh\*mix\*pkMin\/60/.test(src),'피크 검산: 60℃ 기준 Qh 에 혼합계수');

// ── 2026-11-05 기준서 개정 반영 (AC-022 · AC-028 · AC-018) ──────
console.log('2026-11-05 기준서 개정 반영');
ok(/const HW_TC=\(\)=>\{const v=\(STATE\.project\|\|\{\}\)\.hwTc;return\(v!==undefined&&v!==''\)\?\(parseFloat\(v\)\|\|0\):5;\};/.test(src),'AC-022 Rule 6: 급수온도 프로젝트 공통 기본 5 ℃');
ok(!/tCold',15/.test(src)&&/tCold=HW_TC\(\)/.test(src)&&/Tc=HW_TC\(\)/.test(src),'실별·보일러 모두 공통 급수온도 (실별 15 ℃ 폐지)');
ok(/const HW_EFF=0\.75;/.test(src),'AC-022 Rule 1: 유효율 0.75');
ok(/const reqStoreCap=V\/HW_EFF;/.test(src),'실별 표준탱크: 공칭 × 0.75 ≥ V');
ok(/STD_TANK\.find\(v=>v\*HW_EFF>=stReq\)/.test(src),'보일러 권장 규격: 공칭 × 0.75 ≥ V');
ok(/const okB=stVol>0&&stEffV>=stReq&&okKW;/.test(src),'보일러 판정: 유효 저탕량');
ok(/gShBase\+=cnt\*gv\('shFlow',11\.4\)\*15;/.test(src)&&!/shLpf/.test(src),'AC-022 Rule 3: 샤워 1회 = 헤드 유량 × 15 분 (40 L 폐지)');
ok(/const circLph=\(retLen>0&&retDT>0\)\?retLen\*retWpm\/\(1\.163\*retDT\):0;/.test(src)&&!/circDiv/.test(src),'AC-022 Rule 5: 순환수량 = 길이 × 30 W/m ÷ (1.163 × 5 K) (Qh ÷ 8 폐지)');
ok(!/관내 용적 3 lit/.test(src),'환탕 생략 3 L 기준 폐지 (HW-001 30 m · 15 m)');
{const circ=(L,w,dt)=>L*w/(1.163*dt); ok(Math.round(circ(60,30,5))===310,'순환배관 60 m → 310 L/h');}
ok(/diffPa=d\('diffPa',17\)/.test(src)&&/diffPa=defV\('diffPa',26\)/.test(src)&&!/diffPa',30/.test(src),'AC-028 Rule 2-1: 기구 손실 = 유효풍속 동압 × 3 (ERV 17 · 인라인 26, 종전 30 폐지)');
ok(!/500 kW 약 27 ㎡/.test(src),'AC-018: 발전기실 루버 27 ㎡ 표기 폐지 (KDS 4.4)');
ok(!/AC-02[268] (2[268]\.|4-)/.test(src),'AC-022·026·028 옛 절 번호 제거');

// ── AC-007 인체발열 · 재실인원 (2026-11-05) ──────
{const h={};
 new Function('h',[grab(/const RT = \{[\s\S]*?\n\};/,'RT'),grab(/function occDens\(r\)\{[\s\S]*?\n\}/,'occDens'),
  grab(/function occOf\([^\n]*/,'occOf'),grab(/const PH_T=[^\n]*/,'PH_T'),grab(/const PH_ACT=\{[\s\S]*?\n\};/,'PH_ACT'),
  grab(/function actOf\([^\n]*/,'actOf'),grab(/function phOf\(r\)\{[\s\S]*?\n\}/,'phOf'),
  'Object.assign(h,{RT,occOf,phOf,PH_ACT});'].join('\n'))(h);
 console.log('AC-007 인체발열 (학회 표 2.32) · 재실인원 정수');
 const ph=(type,cdb)=>{const p=h.phOf({type,cdb});return [p.s,p.l];};
 const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
 ok(eq(ph('office',26),[63,69]),'사무실 26℃ = 63/69 (사무소·경보행)');
 ok(eq(ph('control',24),[72,59]),'중앙제어실 24℃ = 72/59');
 ok(eq(ph('kitchen',26),[62,56]),'탕비실 26℃ = 62/56 (경작업)');
 ok(eq(ph('toilet',null),[62,56]),'화장실 냉방 없음 → 26℃ 로 봄 62/56');
 ok(eq(ph('office',25),[68,64]),'25℃ 직선보간 (63+72)/2 · (69+59)/2');
 ok(eq(ph('office',30),[52,79])&&eq(ph('office',18),[84,48]),'표 밖 실온은 끝값');
 ['office','control','kitchen','toilet','locker','mech'].forEach(t=>{const p=h.phOf({type:t,cdb:26});
   ok(Math.abs(p.s+p.l-h.PH_ACT[h.RT[t].act].tot)<=1,t+' 현열+잠열 ≈ 전발생열 (원문 표 반올림 ±1)');});
 ok(h.occOf({ia:50},30)===1,'화장실 30 ㎡ ÷ 50 = 0.6 → 1 인 (올림)');
 ok(h.occOf({ia:10},100)===10,'사무실 100 ㎡ ÷ 10 = 10 인 (부동소수 올림 오류 없음)');
 ok(h.occOf({ia:10},123)===13,'123 ㎡ ÷ 10 = 12.3 → 13 인');
 ok(h.occOf({ia:0},100)===0&&h.occOf({ia:10},0)===0,'무인 · 면적 0 → 0 인');
 ok(!/phS\?\?57|phL\?\?62/.test(src),'고정 57/62 W 폐지');
}

// ── AC-009 기기부하 (2026-11-05) ──────
{const h={};
 new Function('h',[grab(/const RT = \{[\s\S]*?\n\};/,'RT'),grab(/function eqDefW\([^\n]*/,'eqDefW'),grab(/function eqDefKW\([^\n]*/,'eqDefKW'),
  grab(/function eqReqOf\([^\n]*/,'eqReqOf'),grab(/function eqOf\([^\n]*/,'eqOf'),grab(/function eqIsDefault\([^\n]*/,'eqIsDefault'),grab(/function eqMissing\([^\n]*/,'eqMissing'),
  'Object.assign(h,{eqOf,eqIsDefault,eqMissing});'].join('\n'))(h);
 console.log('AC-009 기기부하');
 ok(h.eqOf({type:'elec'},150)===27000&&h.eqOf({type:'elec'},200)===27000,'전기실 27 kW/실 — 면적 무관');
 ok(h.eqOf({type:'elec',eqKW:40},150)===40000,'직접입력(1·2순위)이 기본값을 이김');
 ok(h.eqOf({type:'control'},80)===22000,'중앙제어실 22 kW/실');
 ok(h.eqOf({type:'office'},100)===400&&h.eqOf({type:'office'},200)===800,'사무실 4 W/㎡ — 면적 비례');
 ok(h.eqOf({type:'genset'},120)===0&&!h.eqMissing({type:'genset'}),'발전기실 — 잡지 않음, 미입력 경고 없음');
 ok(h.eqOf({type:'locker'},30)===0&&!h.eqMissing({type:'locker'}),'탈의실 eqReq:false — 경고 없음');
 ok(h.eqMissing({type:'kitchen'}),'탕비실 — 기본값 없음 → 미입력 표시');
 ok(h.eqIsDefault({type:'elec'})&&h.eqIsDefault({type:'office'})&&!h.eqIsDefault({type:'office',eqKW:1}),'기본값 사용 여부 표시');
}

// ── AC-017 인당 외기량 입력 (2026-11-05) ──────
{const h={}; new Function('h',[grab(/function oaPP\([^\n]*/,'oaPP'),'h.oaPP=oaPP;'].join('\n'))(h);
 console.log('AC-017 인당 외기량');
 ok(h.oaPP({})===25&&h.oaPP({oaPP:''})===25&&h.oaPP({oaPP:0})===25,'기본 25 ㎥/h·인');
 ok(h.oaPP({oaPP:30})===30,'실별 입력값 우선 (발주처 기준 등)');
 ok(!/oaPpl\*25|\)\*25\)/.test(src),'25 하드코딩 제거 — oaPP() 한 곳');
}

// ── AC-006 외기 직접 문 (2026-11-16) — 별표1 「공동주택 외 — 문」, 당사 부하계산서 DOOR 방식 ──
{const h={}; new Function('h',[grab(/const UREF = \{[\s\S]*?\n\};/,'UREF'),grab(/function _nOf\([^\n]*/,'_nOf'),grab(/function envXOf\([^\n]*/,'envXOf'),grab(/function winA1\([^\n]*/,'winA1'),grab(/function winA\([^\n]*/,'winA'),grab(/function wallH\([^\n]*/,'wallH'),grab(/function doorA\([^\n]*/,'doorA'),
  grab(/function wallNetA\([^\n]*/,'wallNetA'),'h.UREF=UREF;h.winA=winA;h.doorA=doorA;h.wallNetA=wallNetA;'].join('\n'))(h);
 console.log('AC-006 외기 직접 문');
 [['중부1',1.500],['중부2',1.500],['남부',1.800],['제주도',2.200]].forEach(([z,v])=>ok(near(h.UREF[z].door,v,1e-9),`${z} 문 U ${h.UREF[z].door} ≠ 별표1 ${v}`));
 ok(h.UREF['중부1'].door!==h.UREF['중부1'].win,'중부1 은 창 1.300 · 문 1.500 으로 갈린다');
 // 당사 부하계산서 예 (2026-11-16 사용자 제시): OUT.WALL SE 19.4×6.0 − (창 1.5+3.0 + 문 3.0×3.0×1) = 102.9 ㎡
 const r={wallS:{en:true,len:19.4,u:0.32},winS:{w:4.5,h:1.0},doorS:{w:3.0,h:3.0,n:1,u:2.70}};
 ok(near(h.doorA(r,'S'),9.0,1e-9),'문 면적 = 너비×높이×개수');
 ok(near(h.wallNetA(r,'S',6.0),102.9,1e-9),`외벽 순면적 창·문 공제 ${h.wallNetA(r,'S',6.0)} ≠ 102.9`);
 ok(near(h.doorA({doorS:{w:4,h:4,n:1}},'S'),16,1e-9)&&near(h.doorA({doorS:{w:1,h:2,n:3}},'S'),6,1e-9),'개수 곱');
 ok(h.doorA({},'S')===0&&h.doorA({doorS:{w:3,h:3}},'S')===9,'예전 저장본(문 없음)=0, 개수 없으면 1');
 ok(near(h.wallNetA({wallS:{len:10},winS:{w:2,h:1}},'S',3),28,1e-9),'문 없는 예전 실은 종전과 같은 순면적');
 // 냉방 = 같은 방위 외벽 CLTD (계산서 예: 9.0×10.1×2.70=245 W), 난방 = U×A×ΔT×방위계수 (16×2.70×14.6×1.10=694 W)
 const cl=grab(/DIRS\.forEach\(d=>\{const A=doorA\(room,d\);if\(A>0\)dc\[d\][^\n]*/,'door cooling');
 const ht=grab(/DIRS\.forEach\(d=>\{const A=doorA\(room,d\);if\(A>0\)\{const u[^\n]*/,'door heating');
 const cw=grab(/DIRS\.forEach\(d=>\{const wd=room\['wall'\+d\];if\(wallOn\(room,d\)\)\{const netA=wallNetA\(room,d,h\);wc\[d\][^\n]*/,'wall cooling');
 ok(/CLTD_WALL\[d\]\|\|CLTD_WALL\.N\)\[ti\]\+cltdAdj/.test(cl)&&/CLTD_WALL\[d\]\|\|CLTD_WALL\.N\)\[ti\]\+cltdAdj/.test(cw),'문 냉방은 외벽과 같은 CLTD 식');
 const c={}; new Function('c',[grab(/function _nOf\([^\n]*/,'_nOf'),grab(/function envXOf\([^\n]*/,'envXOf'),grab(/function doorA\([^\n]*/,'doorA'),'const DIRS=["N","E","S","W"],CLTD_WALL={S:[10.1,12,8.5,5.8]},ti=0,cltdAdj=0,dTh=14.6,DIR_HF={N:1.2,E:1.1,S:1.1,W:1.1};',
  'const room={doorS:{w:3,h:3,n:1,u:2.70}};const dc={N:0,E:0,S:0,W:0};',cl,
  'const room2={doorS:{w:4,h:4,n:1,u:2.70}};let hdoor=0,hDir=0;const hdoorD={N:0,E:0,S:0,W:0};',ht.replace(/room\b/g,'room2'),'c.dc=dc.S;c.h=hdoorD.S;'].join('\n'))(c);
 ok(Math.round(c.dc)===245,`문 냉방 ${c.dc} ≠ 계산서 245 W`);
 ok(Math.round(c.h)===694,`문 난방 ${c.h} ≠ 계산서 694 W`);
 ok(/'doorN','doorE','doorS','doorW'/.test(grab(/function migrateRoom\(r\)\{[\s\S]*?\n\}/,'migrateRoom')),'migrateRoom 이 문 칸을 기본값으로 채움');
 ok(/hdoor\+hroof/.test(src)&&/Object\.values\(dc\)/.test(src),'문 부하가 냉방 ①②③ · 난방 합계에 들어감');
}

// ── AC-005 내벽 높이 = 천장고 (2026-11-17 사용자 결정) ──
{const h={}; new Function('h',[grab(/function iwH\([^\n]*/,'iwH'),'h.f=iwH;'].join('\n'))(h);
 console.log('AC-005 내벽 높이 = 천장고');
 ok(h.f({height:5.7,ceilH:3})===3,'천장고 입력 시 천장고');
 ok(h.f({height:5.7})===5.7&&h.f({height:5.7,ceilH:null})===5.7&&h.f({height:5.7,ceilH:''})===5.7,'미입력(예전 저장본) = 층고 → 결과 불변');
 ok(h.f({height:3,ceilH:4})===3,'천장고가 층고보다 크면 층고로 제한');
 const calc=grab(/function calcLE\(room\)\{[\s\S]*?\n\}/,'calcLE');
 ok((calc.match(/len\*hIW\*dT[ch]_iw/g)||[]).length===8&&!/iw\d\.len\*h\*dT/.test(calc),'냉·난방 내벽 8줄 모두 천장고 사용');
 ok(/천장고 미입력 — 내벽 층고 적용/.test(src),'천장고 미입력 표시');
}

// ── 2026-11-20 환기 장비 수량 → 카탈로그 자동 선정 ──────
console.log('2026-11-20 환기 장비 자동 선정');
ok(/function setVentCnt\(rid,tab,v\)[\s\S]{0,200}autoSelVent\(rid,tab\); renderCapCalc\(\);/.test(src),'수량 변경 → 자동 선정 → 다시 그림');
ok(["setVentCnt('${rid}','전열교환기'","setVentCnt('${rid}','인라인덕트팬'","setVentCnt('${rid}','${capTab}'"].every(x=>src.includes(x)),'전열교환기·인라인·천정/벽부/루프 수량 입력이 자동 선정을 거침');
{const fn=grab(/function pickVent\(type,need,minSp\)\{[\s\S]*?\n\}/,'pickVent');
 const rows=[{'최대풍량(m³/h)':300,'최대정압(Pa)':180,'소비전력(W)':70},{'최대풍량(m³/h)':500,'최대정압(Pa)':180,'소비전력(W)':70},{'최대풍량(m³/h)':600,'최대정압(Pa)':180,'소비전력(W)':70},{'최대풍량(m³/h)':500,'최대정압(Pa)':90,'소비전력(W)':40}];
 const pick=new Function('catRowsOf','_vNum',fn+'\nreturn pickVent;')(()=>rows,v=>{const n=parseFloat(v);return isFinite(n)?n:NaN;});
 ok(pick('FAN_CEILING',957/2,0).row['최대풍량(m³/h)']===500,'957 CMH ÷ 2대 → 500 CMH 선정');
 ok(pick('FAN_CEILING',957/2,0).row['소비전력(W)']===40,'같은 풍량이면 소비전력 작은 쪽');
 ok(pick('FAN_INLINE',478,150).row['최대정압(Pa)']===180,'인라인: 최대정압 ≥ ESP');
 ok(pick('FAN_CEILING',957,0).err==='none','맞는 장비 없음');}
ok(/autoSaf=Math\.ceil\(calcCMH\/\(r\.capV\.cnt\|\|1\)\/100\)\*100/.test(src),'인라인 선정풍량 = 대당');
ok(/dv\('TYPE',VENT_TYPE\[capTab\]/.test(src)&&/'천정형팬':'CEILING FAN \(셀링팬\)'/.test(src),'상세 카드 TYPE = 장비 형식 (셀링팬)');

ok(/autoSelIfEmpty\(rid,'전열교환기'\)/.test(src)&&/autoSelIfEmpty\(rid,capTab\)/.test(src)&&/autoSelIfEmpty\(rid,'인라인덕트팬'\)/.test(src),'미선정 실은 화면을 그릴 때 자동 선정 (수량 기본 1 대응)');
ok((src.match(/onclick="autoSelAll\(/g)||[]).length===3,'전체 자동 선정 버튼 3개 탭');

// ── 2026-11-20 물탱크 여러 개 — 총용량 합계로 판정 ──────
console.log('2026-11-20 물탱크 분할');
{const fn=grab(/function wtTanks\(wt\)\{[\s\S]*?\n\}/,'wtTanks'); const wtTanks=new Function(fn+'\nreturn wtTanks;')();
 const L=wtTanks({wtW:2,wtL:2,wtH:2,extra:[{w:2,l:2,h:1}]});
 ok(L.length===2&&L[0].cap===8000&&L[1].cap===4000,'탱크 2개 용량');
 ok(L[0].tag==='M-WT-001'&&L[1].tag==='M-WT-002','자동 장비번호');
 ok(wtTanks({}).length===1,'추가 없으면 1개 (기존 저장 호환)');}
ok(/wtTotCap=tanks\.reduce\(\(a,t\)=>a\+t\.cap,0\)/.test(src),'판정 = 총용량 합계');
ok(/tks=wtTanks\(wt\), tW=tks\.reduce/.test(src),'부스터펌프 저수조 총용량 = 합계');

// ── 2026-11-20 전기온수기 저탕탱크 수동 선정 ──────
console.log('2026-11-20 저탕탱크 수동 선정');
ok(/const manCap=parseFloat\(r\.capHW\.storeCap\)>0, selCap=manCap\?parseFloat\(r\.capHW\.storeCap\):autoStoreCap;/.test(src),'수동 선정값 우선');
ok(/selOK=V<=0\|\|selCap\*HW_EFF\*selCnt>=V/.test(src),'판정 = 공칭 × 0.75 × 수량 ≥ V');
ok(src.includes('(필요 공칭 ${f1(reqStoreCap)} lit)')&&src.includes('(유효 ${f1(selCap*HW_EFF*selCnt)} lit)'),'유효율 0.75 역산 표시 (12-07 한 줄 「→ 선정 (유효)」)');
ok(/Math\.ceil\(autoKw\/selCnt\*10\)\/10/.test(src),'소비전력 기본값 = 대당');


// ── CH-20261123-01 일괄 변경 (2026-11-23 사용자 확정) ──────
// 앱 스크립트 전체를 가짜 document 위에서 실행해 calcLE 등을 그대로 부른다 (init() 는 부르지 않음)
const app=(()=>{const vm=require('vm');
  const m=src.match(/<script>\n\/\/ ═+\n\/\/  CONSTANTS[\s\S]*?\n<\/script>/); if(!m) throw new Error('앱 스크립트를 찾지 못함');
  const code=m[0].replace(/^<script>|<\/script>$/g,'').replace(/\ninit\(\);\s*$/,'\n');
  const noop=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':noop,apply:()=>noop,construct:()=>noop});
  const ctx={console,Math,JSON,Date,parseFloat,parseInt,isFinite,isNaN,Number,String,Array,Object,Set,Map,
    document:noop,window:noop,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},alert(){},confirm:()=>true,navigator:{},location:{},setTimeout(){},gtag(){}};
  vm.createContext(ctx);
  vm.runInContext(code+'\n;globalThis.__x={calcLE,roomDefaults,STATE,bpUnit,BP_FLUSH_KDS,ventCalcCMH,ventCmpTxt,elecHeatCMH,RT,radReq,sfRatioC,sfRatioH,winA,wallH,wallNetA,autoVals,roomChecks,wallOn,wallLegacyOff,getInfACH};',ctx);
  return ctx.__x;})();
const mkRoom=(o)=>{const r=app.roomDefaults(); r.id='T1'; r.width=10; r.depth=10; r.height=3; r.wallS.en=true; r.wallS.len=10; r.winS.w=4; r.winS.h=1.5; Object.assign(r,o||{}); return r;};

console.log('2026-12-19 H-01 옛 저장본(od 만) 외기량');
{const r=mkRoom(); const ia=r.ia; const base=app.calcLE(r);
 const old=mkRoom({ia:0,od:1/ia}); const lo=app.calcLE(old);   // 구버전 재실밀도 od = 인/㎡
 ok(base.oaCMH_raw===250,'새 저장본(ia) 250 ㎥/h 그대로');
 ok(lo.oaPpl===base.oaPpl&&lo.oaCMH_raw===250,`od 만 있는 옛 저장본도 외기량 250 ㎥/h (전에는 0) — ${lo.oaCMH_raw}`);
 ok(Math.abs(lo.totalH-base.totalH)<1e-9&&Math.abs(lo.tlh-base.tlh)<1e-9,'옛·새 저장본 부하 같음');
 const none=mkRoom({ia:0,od:0}); ok(app.calcLE(none).oaCMH_raw===0,'무인실(ia·od 없음) 외기량 0');}

console.log('CH-20261123-01 1-1 외기 부하 안전율 제외');
{const r=mkRoom(); const le=app.calcLE(r);
 ok(le.oaCMH_raw===250,'사무실 100 ㎡ · 10 ㎡/인 → 10인 × 25 = 250 ㎥/h');
 le.td.forEach((d,i)=>ok(Math.abs(le.tsh[i]-((d.rsh-d.oaS)*1.1+d.oaS))<1e-9,`냉방 현열 ${i}: (실현열−외기)×1.1+외기`));
 ok(Math.abs(le.tlh-((le.rlh-le.oaL)*1.1+le.oaL))<1e-9,'냉방 잠열: (실잠열−외기)×1.1+외기');
 ok(Math.abs(le.totalH-((le.hRsh-le.oaH)*1.1+le.oaH))<1e-9,'난방: (열손실−외기)×1.1+외기');
 ok(le.oaS>0&&le.oaL>0&&le.oaH>0,'외기 현열·잠열·난방 모두 0 보다 큼 (시험 조건 확인)');
 ok(le.infL>0&&Math.abs(le.sfL-(le.rlh-le.oaL)*0.1)<1e-9,'침기는 안전율 유지 (잠열 SF 에 침기 포함)');
 ok(le.ervDef===true,'전열교환기 효율 미입력 → 기본값 경고 플래그');
 const r2=mkRoom(); r2.capV.effC=60; r2.capV.effH=75; ok(app.calcLE(r2).ervDef===false,'효율 입력 → 경고 없음');
 const r3=mkRoom({oa:false}); const l3=app.calcLE(r3); ok(Math.abs(l3.totalH-l3.hRsh*1.1)<1e-9&&Math.abs(l3.tlh-l3.rlh*1.1)<1e-9,'외기 없는 실은 종전과 같음 (×1.1)');
 ok(Math.abs(app.sfRatioH(r)-le.totalH/le.hRsh)<1e-12&&app.sfRatioH(r)<1.1,'선정 총 여유의 순부하 비율 = 실제 비율 (1.10 아님)');
 ok(src.includes('냉 · 난방 부하 10 % (외기 부하 제외)')&&!src.includes('외기는 안전율 미적용'),'계산서 표시 문구 (기준 코드 없이)');}

console.log('CH-20261123-01 2-5 부스터 WSFU 기본 행');
ok(app.BP_FLUSH_KDS.f2===6&&app.BP_FLUSH_KDS.f3===2,'기본 세정량 = KDS 표 4.4-1 대변기 6 L · 소변기 2 L');
ok(app.bpUnit('f2',6)[0]===5.0&&app.bpUnit('f3',2)[0]===4.0,'기본 → 대변기 6 L 행 5.0 · 소변기 3.8 L 행 4.0');
ok(/기구 최대 물소비량 6 L 초과/.test(app.bpUnit('f2',13)[1]),'13 L 입력 시 최대 물소비량 초과 경고');
ok(src.includes("bpUnit(k,BP_FLUSH_KDS[k]?defP('flush_'+k,BP_FLUSH_KDS[k]):defWT(k+'l',dl))"),'행 선택에 물탱크 1회 사용량(15·6 L)을 쓰지 않음');

console.log('CH-20261123-01 2-11 · 2-12 · 2-13 · U2');
ok(src.split("'FAN SYSTEM EFFECT'+espDn").length===3&&!src.includes('(팬 시스템 효과)')&&src.includes('filtPa+sysPa, sf=sub*0.1')&&src.includes('louT+filtT+sysPa;'),'ESP 표 2곳에 시스템 효과 수동 칸 · 소계 포함');
// CH-20261124-02 — 빨간 경고 → 회색 안내, 「제조사 자료 없음」 선택 시 계산서에 한 줄
ok(src.includes('저온 난방능력 미입력 — 정격(외기 7 ℃) 기준 판정')&&src.includes('미입력 — 정격(외기 7 ℃) 기준 판정</span>'),'PAC · EHP 실외기 저온능력 미입력 안내 (기준 코드 없이)');
ok(!src.includes('제상·저온 능력 미반영'),'빨간 경고 문구 삭제');
ok(!src.includes('제조사 자료 없음</label>'),'「제조사 자료 없음」 표시 삭제 (2026-12-07 사용자 5차 ②)');
ok(/<span style="font-size:9px;color:#94a3b8">저온 난방능력 미입력/.test(src),'안내는 회색 글씨');
{const r=mkRoom({capH:{radPre:'20',radCor:'0.8'}}); ok(app.radReq(1000,r)===1000,'방열기 = 열손실 그대로 (예열 0 %·보정 1.0 고정, 저장값 무시)');
 ok(!src.includes('예열 가산(%)')&&!src.includes('radWarnOf')&&src.includes('const RAD_DEF={pre:0,cor:1.0};')&&src.includes('※ 예열은 조기 기동으로 해결 · 보정계수 1.0(전기식·표준 조건)'),'예열·보정 열 삭제, 기본값 한 곳, 표 아래 안내');}
ok(src.includes("'1운전 1예비 (2대)'")&&src.includes("'2운전 1예비 (3대)'")&&src.includes("'3운전 1예비 (4대)'")&&src.includes('Qper=Qlpm/nRun')&&src.includes('KW=(Qper*selHVal)'),'부스터 운전 방식 선택 · 대당 유량 = 전체 ÷ 운전 대수 (12-07 7차)');

console.log('CH-20261123-01 U3 전기실 · 배기량 회/h');
ok(app.RT.elec.tCtl===true&&app.RT.elec.tMax===40,'전기실 온도감지기 자동운전 채택 · 허용 40 ℃');
{const r=mkRoom({type:'elec',cdb:30}); const q=app.elecHeatCMH(r); ok(Math.abs(q-27000/(0.336*(40-31.2)))<1e-6,'발열 기준 환기량(참고) = 27 kW ÷ (0.336 × 8.8 K)');}
{const t=mkRoom({type:'toilet',ventACH:15,height:3,width:5,depth:4,kdsN:'6',oa:false}); // 60 ㎥ × 15 = 900 / 6 × 35 × 3.6 = 756
 ok(app.ventCalcCMH(t)===900,'화장실 60 ㎥ × 15 회/h = 900 (KDS 비교 삭제, 2026-11-24)'); t.kdsN='20'; ok(app.ventCalcCMH(t)===900,'옛 저장본의 변기 수는 무시');
 const lk=mkRoom({type:'locker',ventACH:5,width:5,depth:4,height:3,oa:false}); ok(app.ventCalcCMH(lk)===300,'탈의실 60 ㎥ × 5 회/h = 300');
 ok(app.ventCalcCMH(mkRoom({oa:true}))===250,'사무실은 종전과 같음 (인원 × 25)');}

// ── CH-20261123-06 앱 간 값 옮기기 표기 (앱간_값옮기기_표기기준.md) ──────
console.log('CH-20261123-06 값 옮기기 표기');
ok(src.includes('<span>▶ 옮겨 적을 값 → 밸브 앱에 입력</span>'),'보내는 상자 제목 (2026-11-24)');
ok(src.includes('<th style="${td}">번호</th><th class="L" style="${td}">받는 칸 이름</th><th style="${td}">값</th><th style="${td}">단위</th></tr>')&&!src.includes('>받는 위치</th>'),'열 4개 (받는 위치 열 없음)');
ok(['①\',\'주펌프 대수','②\',\'토출유량 (L/min)','③\',\'저수조 총용량 (㎥)','④\',\'유효용량 (㎥)','⑤\',\'저수조 칸 수','⑥\',\'양정 H'].every(x=>src.includes("R('"+x)),'행 = 밸브 화면 칸 이름 · 순서');
ok(src.includes('background:#eff6ff;border:1.5px solid #2563eb'),'연한 파랑 바탕 · 파랑 테두리');
ok(!src.includes('← 위생배관 ①')&&!src.includes("defP('sanQ'"),'부스터 위생배관 Q·H 칸 삭제 (2026-11-24, 이 탭이 산정)');
ok(src.includes('const Qlpm=Qgen+Qcont;')&&src.includes("(parseFloat(selHStored)||0):Htot;"),'Q = 표 3.5 + 연속부하, H = H1~H5 합');
ok(src.includes('유량 계산 — WSFU → 표 3.5 동시사용유량')&&src.includes("'WSFU = '+fW(wsfu)+' → 표 3.5 '+fW(fr.row)+' 적용 → '")&&src.includes('<div class="no-print" style="font-size:9.5px;color:#64748b">(참고) 종전 방식 시간평균 × 3배'),'WSFU 식 · 표 3.5 근거 · 참고 비교 한 줄');
{const ord=['DUCT','FITTINGS','DIFF.&amp;GRILLE','V.D','F.D','LOUVER','FILTER','FAN SYSTEM EFFECT'],no='①②③④⑤⑥⑦⑧';
 const chk=part=>{let at=0;return ord.every((n,k)=>{let i=part.indexOf(n+"'+espDn('"+no[k]+"')",at); if(i<0) i=part.indexOf(n+"${espDn('"+no[k]+"')}",at);if(i<0)return false;at=i;return true;});};
 const a=src.indexOf('function espHTML'), b=src.indexOf('const espSub=');
 ok(chk(src.slice(a,a+6000)),'전열교환기 ESP 줄 순서 · ← 덕트설계 ①~⑧');
 ok(chk(src.slice(b,b+12000)),'인라인덕트팬 ESP 줄 순서 · ← 덕트설계 ①~⑧');}
ok(src.includes('1.1 저수조·급수펌프 (급수 계통)')&&src.includes('1.2 덕트 정압 (환기 계통)')&&(src.match(/<tr style="font-weight:700"><td [^>]*>②<\/td><td [^>]*>용량부하/g)||[]).length===1&&src.includes('양정 항목(H1·H3·H5)과 MAIN 관경'),'안내 탭 순서표 2개 · 이 앱 단계 굵게');
// ── CH-20261124-03 화면 개편 (웹앱_화면_기준.md) — 계산 불변 · 저장 호환 ──────
console.log('CH-20261124-03 화면 개편');
{const r=mkRoom(); const le0=app.calcLE(r);
 ok(app.winA(r,'S')===6,'창 개수 없음(예전 저장본) → 1개로 계산 (4×1.5)');
 r.winS.n=2; ok(app.winA(r,'S')===12,'창 개수 2 → 면적 2배');
 r.winS.n=1; const le1=app.calcLE(r); ok(Math.abs(le1.maxRth-le0.maxRth)<1e-9&&Math.abs(le1.totalH-le0.totalH)<1e-9,'창 개수 1 = 종전 결과');
 ok(app.wallH(r,'S')===3&&app.wallNetA(r,'S',3)===30-6,'외벽 높이 없음 → 층고 (10×3 − 창 6)');
 r.wallS.h=2.5; ok(app.wallH(r,'S')===2.5&&Math.abs(app.wallNetA(r,'S',3)-(25-6))<1e-9,'외벽 높이 입력 → 그 값');
 const r2=mkRoom(); r2.iw1.len=5; r2.iw1.dw=0.9; r2.iw1.dh=2.1; r2.iw1.dn=1; const r3=mkRoom(); r3.iw1.len=5;
 ok(Math.abs(app.calcLE(r2).totalH-app.calcLE(r3).totalH)<1e-9,'내벽 문 치수는 기록용 — 계산 불변');}
{const r=mkRoom(); const L=app.roomChecks(r);
 ok(L.some(x=>x.lv==='c'&&/전열교환기 효율 미입력/.test(x.msg)),'확인 목록: 전열교환기 효율 미입력 = 확인');
 ok(L.some(x=>x.lv==='n'&&/외벽 U/.test(x.msg)),'확인 목록: 기본값 사용 = 참고');
 const p=mkRoom({ce:'PAC',he:'PAC'}); p.capC.selC='100'; ok(app.roomChecks(p).some(x=>x.lv==='v'&&x.tgt==='tab:PAC'),'확인 목록: PAC 능력 부족 = 위반 → 용량계산서로 이동');
 const w=mkRoom(); w.winS.w=20; w.winS.h=3; ok(app.roomChecks(w).some(x=>x.lv==='v'&&/창·문 면적이 벽 면적보다 큼/.test(x.msg)),'확인 목록: 창이 벽보다 큼 = 위반');
 const av=app.autoVals(r); ok(av.filter(x=>x.chg).length===0,'기본 실은 바꾼 값 0개'); r.lw=9; ok(app.autoVals(r).filter(x=>x.chg).length===1,'조명 바꾸면 1개');}
ok(src.includes('<span class="appn">용량부하 계산서</span>')&&!src.includes('class="stepc"'),'상단 바: 앱 이름 · 프로젝트명 · 저장·불러오기 (단계 번호 줄 없음, 2026-11-24)');
ok(src.includes('#cst,#cc{max-width:1200px;margin-left:auto;margin-right:auto}'),'용량계산서 1,200 px 가운데 상자');
ok(!src.includes('function stackWideTables')&&src.includes('#cc table td{white-space:nowrap}'),'한 실 = 한 줄 (두 묶음 쌓기 삭제)');
ok(src.includes('.lec td,.lec th{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}')&&src.includes('grid-template-columns:11fr 9fr'),'계산서 한 줄 표시 · 냉방 쪽 넓게');
ok(src.includes('자동값 요약 ▸')&&src.includes('바꾼 값 \'+nChg+\'개'),'자동값 요약 한 줄 · 바꾼 값 n개');
ok(src.includes('<th rowspan="2">구분</th><th rowspan="2">방위 · 조건</th><th colspan="2">외벽 · 내벽</th><th colspan="3">창</th><th colspan="3">문</th>')&&!src.includes('<th>외기접함</th>'),'외피 한 표 (외기접함 칸 삭제)');
// 보충 2 — 줄 추가 · 자동 정렬 · 내벽 인접 조건
{const x={};
 const fn=['IW_ADJ','iwAdj','iwLoad','iwShown'].map(k=>k==='IW_ADJ'?grab(/const IW_ADJ=\{[^\n]*/,k):grab(new RegExp('function '+k+'\\([^\\n]*'),k)).join('\n');
 new Function('x',fn+'\nObject.assign(x,{iwAdj,iwLoad,iwShown});')(x);
 ok(x.iwAdj({len:5})==='unc'&&x.iwLoad({len:5}),'예전 저장본(adj 없음) = 비공조 인접 → 종전 계산');
 ok(!x.iwLoad({len:5,adj:'cond'})&&x.iwLoad({len:5,adj:'corr'}),'공조 인접 = 손실 없음 · 복도(비공조) = ΔT/2');
 ok(x.iwShown({len:0,on:true})&&!x.iwShown({len:0}),'추가만 한 빈 줄도 보임');}
{const r=mkRoom(); r.iw1.len=5; const a=app.calcLE(r).totalH; r.iw1.adj='cond'; const b=app.calcLE(r).totalH; r.iw1.adj='corr'; const c=app.calcLE(r).totalH;
 ok(b<a&&Math.abs(c-a)<1e-9,'공조 인접이면 내벽 난방손실 0, 복도는 종전과 같음');}
ok(src.includes("const envBody=D.map(envRow).join('')+[1,2,3,4].filter(n=>n===1||iwShown(r['iw'+n])).map(iwRow).join('')+roofRow+floorRow;"),'기본 줄: 외벽 4 → 내벽 1 → 지붕 → 바닥');
ok(src.includes("msg='내벽은 4줄까지입니다'"),'내벽 줄 한도 안내');
// 보충 3 — 천장고 칸은 층고 옆
ok(src.indexOf("capN('외벽 높이')")>0&&src.indexOf("capN('내벽 높이·체적(환기·침기)')")>src.indexOf("capN('외벽 높이')"),'층고 → 천장고 순, 설명 문구');
// 보충 4 — 한 줄로 복사
ok(src.includes("const oneLine='펌프='+pumpTxt+'; Q='+r1(Qlpm)+' L/min; 총용량='+(tW?r1(tW):'—')+' ㎥; 유효='+(tW?r1(tW*0.8):'—')+' ㎥; 칸='+(tW?kan:'—')+'; H='+r1(selHVal)+' m';")&&src.includes('onclick="copyLine(this)"')&&src.includes('const kan=tW>5?2:1;'),'한 줄로 복사 형식 (칸 = 숫자)');


// ── CH-20261124-05 사용자 의견 36건 (웹앱_화면_기준.md 4-1절) ──────
console.log('CH-20261124-05 사용자 의견 반영');
{const r=mkRoom(); r.wallS.len=0; ok(!app.wallOn(r,'S')&&app.getInfACH(r)===0,'외벽 길이 0 = 외벽 없음 → 침기 0 (외기접함 칸 삭제)');
 r.wallS.len=10; ok(app.wallOn(r,'S')&&app.getInfACH(r)===0.5,'길이 넣으면 외벽 1면 → 0.5 회/h');
 r.wallS.en=false; ok(!app.wallOn(r,'S')&&app.wallLegacyOff(r,'S'),'옛 저장본 「외기접함 해제 + 길이」 = 계산 제외 유지(결과 불변)');
 ok(app.roomChecks(r).some(x=>x.lv==='c'&&/예전 저장본/.test(x.msg)),'옛 저장본 조합은 확인 목록에 알림');}
ok(src.includes("function setWallLen(d,v){ const i=getRi(); if(i<0) return; const w=STATE.rooms[i]['wall'+d]; w.len=parseFloat(v)||0; w.en=true;"),'길이를 다시 넣으면 반영');
ok(!/CAP_TABS[\s\S]{0,400}k:'EHP실외기'/.test(src)&&src.includes("if(k==='EHP실외기')k='EHP실내기';"),'EHP실외기 탭 삭제 (EHP 탭 안 실외기 선정)');
ok(!src.includes('작 성</td>')&&!src.includes('${defaultsBlock()}'),'계산서 작성·검토·승인 칸, 기본값 안내 삭제');
ok(src.includes('function fmtNumInputs(root)')&&src.includes('fmtNumInputs(cc)'),'숫자 입력 천 단위 쉼표');
ok(src.includes('덕트설계 앱과 최종 연동할 것')&&!src.includes('EXTERNAL STATIC PRESSURE (급기·배기 중 큰 쪽) — ${stageLb()}'),'ESP 기본/실시설계 꼬리표 삭제, 연동 안내');
ok((src.match(/\$\{dv\('MODEL',r\.capV\.model,''\)\}/g)||[]).length===0&&!src.includes("${selRow('model','MODEL'"),'팬·전열교환기 MODEL 칸 삭제 (12-07 전열교환기도 삭제)');
ok(!src.includes("(r.capV.maxAf?fW(r.capV.maxAf)+' m³/h':'—')"),'인라인 비고에 최대풍량 없음 (12-07 사용자 6차 ①, 상세 사양 최대풍량 줄에 있음)');
ok((src.match(/class="card2"/g)||[]).length===4,'팬·유니트히터·라디에이터 상세 카드 한 줄에 두 개');
ok(src.includes('zoom:.6')&&!src.includes('.lec{background:#fff;border:1px solid #555;border-top:3px solid var(--nv);margin-bottom:32px;width:210mm'),'인쇄 = 화면 폭 그대로 축소');
{const g0=src.slice(0,src.indexOf('<div class="tp" id="tab4">')).split('\n').length-1, g1=src.slice(0,src.indexOf('<!-- ③ 부하계산서 -->')>0?src.indexOf('<!-- ③ 부하계산서 -->'):src.indexOf('<div class="tp" id="tab2">')).split('\n').length;   // 사용 가이드 탭(적용 기준 표) 줄 범위
 const gEnd=src.slice(0,src.indexOf('</div>',src.indexOf('적용 기준 및 참조 법령'))+6).split('\n').length+40;
 const vis=src.split('\n').filter((l,i)=>!(i>=g0&&i<=gEnd)&&!/^\s*(\/\/|\/\*|<!--)/.test(l)).map(l=>{const m=l.match(/(^|[\s;{(,])\/\//);return m?l.slice(0,m.index):l;}).join('\n');
 ok(!/AC-\d{3}|KDS ?\d|RTS-SAREK|HW-001|IN-001/.test(vis.replace(/console\.log\([^)]*\)/g,'')),'화면 문자열에 기준 코드 없음 (사용 가이드 「적용 기준」 표 제외)');}
{const h=src.indexOf('>급수소요량 집계</div>'), w=src.indexOf('물탱크 용량 계산서'), b=src.indexOf("if(capTab==='부스터펌프')");
 ok(src.split('>급수소요량 집계</div>').length===2&&h>w&&h<b,'급수소요량 집계는 물탱크 탭에만 (부스터 탭에서 삭제)');}
ok(!src.includes("${esc(r.capV.model)}</div>`:'')}</td>")&&!/<th style="background:#f(0fdf4|8fafc)">/.test(src),'선정 장비 모델명·연한 머리칸 없음 (CH-20261124-06)');
// ── 2026-11-26 수정 대기 목록 일괄 (CH-20261125-01 · 11-26 순서 · 36건 대조 빠진 것) ──────
ok(src.includes("const ESP_APPROX=['ductLen','ductPa','diffEa','diffPa','vdEa','vdPa','louEa','louPa'];")&&src.includes('개략값 기준 · 덕트설계 값 입력 후 확정')&&src.includes('espMarkRows(cc)'),'ESP 기본값 흐리게 · 개략값 판정');
ok(src.includes('OA·EA 포함 값</span>')&&!src.includes('2026-11-25 이전에 옮긴 값')&&!src.includes('B.D.D'),'전열교환기 DUCT 안내(옛 값 재이관 문구 삭제, 12-08 10차) · B.D.D 넣지 않음(사용자 결정)');
ok((src.match(/;padding-left:12px">(?:전열교환기 장비 |FAN |장비 )상세 사양/g)||[]).length===5,'상세 사양 제목을 표 글자와 같은 위치로');
ok(!src.includes('참고 (위생배관 값 우선)')&&!/L\/회 행'/.test(src)&&!src.includes("주방싱크(가정용) 행'"),'부스터 「참고」「행」 문구 삭제');
ok(src.includes('H<sub>1</sub> 마찰손실<span')&&src.includes('PIPE SIZE ← 위생배관 MAIN 관경을 옮겨 적는다'),'H1·H3·H5·펌프 관경 받는 칸 표시');
ok(src.includes('${fW(Math.round(t.w*1000))}×${fW(Math.round(t.l*1000))}'),'물탱크 치수 쉼표');
ok(src.includes('압력 검토는 위생배관 앱 한 곳에서 한다. 밸브 앱은 P_max 만 받는다.'),'안내 탭 새 순서');
// ── 2026-12-04 화면도 출력 견본처럼 (사용자 0~10번) ──────
ok(/:is\(#tab0,#tab1,#tab2,#tab3\) :is\(input[^{]*\{border:0 !important/.test(src),'0 입력칸 테두리 없음');
ok(src.includes('<th>1.1 과 업 명</th>')&&!src.includes('<th>발 주 처</th>')&&src.includes('<th>1.2 위 &nbsp; 치</th>')&&src.includes('<th>1.3 목 &nbsp; 적</th>')&&src.includes('<th>작 성 일</th>'),'1 설계개요 순서 과업명·위치(발주처 없음)·위치·목적·작성일');
ok(src.includes('<th>구 분</th><th>지 역</th><th>건구온도')&&src.includes('<tr><th>단열 지역구분</th><th>외벽 기준값'),'2 외기조건 표 + 단열 기준값 표');
ok(src.includes('<th style="width:24%">건물 이름</th><th style="width:24%">건물 구조</th><th style="width:16%">층</th><th style="width:12%">층고 (m)</th><th>비 고</th>')&&src.includes("'<td rowspan=\"'+n+'\">'"),'3 건물·층 표 (건물 칸 묶음)');
ok(src.includes('function renderStdView(){')&&src.includes("if(i===0) renderStdView();")&&src.includes('<div id="std-view"></div>'),'4·6 ① 탭에 2.1.2~2.1.12');
ok(src.includes('body[print-mode="roomlist"] .print-room-page{zoom:.8}')&&src.includes(':is(button,.btn,.x-del,.nt-i,.rd-aside){display:none !important}'),'5 실 상세 출력 1쪽·버튼·확인목록 숨김');
ok(src.includes('<div class="lsum"><h3>부하 요약표')&&src.includes('<th>냉방 W/㎡</th>')&&src.includes('<th>가습 (kg/h)</th>'),'7·10 부하 요약표 = 웹앱 내용 그대로, 출력 모양');
ok(src.includes('body[print-mode="load"] #lcc .lec{width:1440px;max-width:none;zoom:.49;margin:0}'),'8 부하계산서 세로 실당 1쪽');
ok(src.includes('tidyNotes(cc); }')&&src.includes('function tidyNotes(root){'),'10 안내 글 ⓘ 로 접기');
ok(!src.includes('<th>장비선정</th>')&&!src.includes('선정 장비</th>')&&!src.includes('<th>형식/TYPE</th>')&&(src.match(/<td class="[LC] sel-c">/g)||[]).length===5&&!src.includes('r.capV.note||capTab')&&!src.includes("r.capV.note||'인라인덕트팬'"),'장비선정은 비고 칸으로, 비고 기본 글 지움');
// ── 2026-12-04 계산서 출력 (견본 KL-HV-CA-0001 형식) ──────
ok(src.includes('<button class="tb" onclick="switchTab(5)">⑥ 계산서 출력</button>')&&src.includes('<div class="tp" id="tab5">')&&src.includes('if(i===5) renderReport();'),'계산서 출력 탭');
ok(src.includes('id="p-site"')&&src.includes('id="p-purpose"')&&src.includes("p.site=document.getElementById('p-site').value;")&&src.includes("document.getElementById('p-purpose').value=p.purpose||'';"),'위치·목적 입력칸 저장·불러오기');
{const fn=src.slice(src.indexOf('function rptCore(){'),src.indexOf('// ══════════════════════════════════════════════\n//  CAPACITY CALC'));
 for(const t of ['1.0 설계 개요','1.1 과업명','2.1.1','2.1.2','2.1.5','2.1.11','2.2 냉, 난방 부하 집계','첨부 &nbsp; LOAD SHEET']) ok(fn.includes(t),'계산서 항목 '+t);
 ok(!/AC-\d{3}/.test(fn.replace(/^\s*\/\/.*$/mg,'')),'계산서 문구에 사내 AC 번호 없음');
 ok(!fn.includes('표지')||fn.indexOf('표지')>fn.indexOf('// '),'표지 만들지 않음');}
ok(src.includes('body[print-mode="report"]   #tab5{display:block !important}')&&src.includes('@page land{size:A4 landscape'),'인쇄: 계산서 탭 · 부하집계 가로');
// LOAD SHEET — 냉방·난방 없는 쪽도 표를 그리고 값은 공란 (견본처럼)
ok(!src.includes('냉방 미적용</div>')&&!src.includes('난방 미적용</div>')&&src.includes("const cRow=(label,basis0,vals,basis=cn?'':basis0)=>")&&src.includes("const hRow=(label,basis0,val,basis=hn?'':basis0)=>"),'LOAD SHEET 미적용 쪽 공란 표');
{const r=mkRoom({cdb:null,ce:'없음'}); const le=app.calcLE(r); ok(le.maxRth===0&&le.totalH>0,'냉방 없는 실 계산은 그대로 (출력만 공란)');}
// 2.3 공조설비 · 2.4 위생설비 — 용량계산서 탭이 계산한 값을 받아 견본 형식으로 (계산식 두 벌 금지)
{const fe=src.slice(src.indexOf('function rptEquip(){'),src.indexOf('function renderReport(){'));
 ok(fe.length>0&&src.includes('...EQ.toc,')&&src.includes('+EQ.html'),'2.3·2.4 목차·쪽 연결');
 for(const k of ["capOut('esp',rid,","capOut('인라인덕트팬',rid,","capOut('전기온수기',rid,","capOut('물탱크','p',","capOut('부스터펌프','p',"]) ok(src.includes(k),'용량계산서 값 수집 '+k);
 for(const t of ['항온항습기 선정(C.T.H.U)','패키지 에어컨 선정(P.A.C)','시스템 에어컨 선정(E.H.P)','유니트 히터 선정(U.H)','라디에이터 선정(RADIATOR)','전열교환기 선정(H.V.U)','FAN 선정 (DUCT IN-LINE)','급탕 가열기 선정','물탱크(WATER STORAGE TANK) 선정','부스터 펌프(Booster Pump) 선정']) ok(fe.includes(t),'용량계산서 항목 '+t);
 ok(!/AC-\d{3}/.test(fe.replace(/^\s*\/\/.*$/mg,''))&&!fe.includes('B.D.D'),'2.3·2.4 문구에 AC 번호·B.D.D 없음');
 ok(fe.includes("if(!list.length) return;")&&fe.includes("if(!sec[g].length&&!ln) return;"),'쓰지 않는 장비·절은 목차와 출력에서 빠짐');}
// ── 2026-12-08 사용자 10차 ──────
ok(!src.includes('wsFormula')&&!src.includes("<div>WSFU = ${"),'부스터 WSFU 전개 줄 삭제 (7차 11번 누락분)');
ok(src.includes(`+'<table class="eqw">'+tHead+(heavyUsed`)&&/H\('2\.1\.11'[^\n]*<table class="eqw">/.test(src)&&!src.includes('table.eqw th:first-child{width:16%}'),'2.1.x 표 열 폭 균등');
ok(src.includes("const I=(f,v,u,w,lab)=>")&&!src.includes("'+arguments[4]+'"),'PAC 사양 항목명 undefined 수정');
ok(src.includes('#cc .card:has(+ .card){break-after:page}'),'계산표 뒤 상세 사양 같은 쪽에 이어서');
ok(src.includes('  :is(#tab0,#tab1,#tab2,#tab3) :is(input:not([type=checkbox]):not([type=radio]):not([type=file]),select,textarea){border:0 !important}'),'출력 때 입력칸 테두리 숨김 (화면 규칙과 같은 우선순위)');
ok(src.includes('<div class="lec-g" ')&&src.includes(':is(#lcc,#rpt) .lec-g thead th{text-align:center !important}'),'부하계산서 가운데 선 한 줄 · 머리줄 가운데');
// ── 2026-12-08 사용자 11차 ──────
ok(src.includes(`s+='<tr class="sub"><td colspan="'+(cols+1)+'">'+esc(x.f.name)+'</td></tr>'`),'2.1.8·2.1.10 층 줄 표기');
ok(src.includes(`D.map(d=>'<tr><td>'+lab+' '+d+'</td>'`)&&src.includes(`+'<tr><td>지 붕</td>'+CLTD_ROOF`),'2.1.4 구분 가운데');
ok(src.includes('white-space:nowrap"><input type="checkbox" style="width:auto;margin:0"'),'난방 시 배기 체크 한 줄');
ok(src.includes("const fWz=x=>Math.round(+x||0)===0?'-':fW(x);")&&!/const cRow=[^\n]*\n[^\n]*\n[^\n]*\bfW\(vals/.test(src),'부하계산서 0 → -');
ok(src.includes("${x[1].replace('(','<br>(')}</th>"),'동시사용률 표 일반주택 / (아파트) 두 줄');
// ── 2026-12-15 사용자 12차 ──────
console.log('2026-12-15 12차 체적 = 천장고 · 급수 방식');
// 화면까지 그리는 실행 환경 — id 마다 빈 요소를 주고, 탭·계산서가 만든 HTML 을 그대로 읽는다
const ui=(()=>{const vm=require('vm');
  const code=src.match(/<script>\n\/\/ ═+\n\/\/  CONSTANTS[\s\S]*?\n<\/script>/)[0].replace(/^<script>|<\/script>$/g,'').replace(/\ninit\(\);\s*$/,'\n');
  const els={}, mk=()=>({innerHTML:'',value:'',textContent:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains:()=>false},querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},getAttribute:()=>'',appendChild(){},after(){}});
  const doc={getElementById:id=>els[id]||(els[id]=mk()),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:mk,body:mk(),documentElement:mk()};
  const ctx={console:{log(){},warn(...a){ctx.__warn.push(a.map(String).join(' '));},error(){}},__warn:[],Math,JSON,Date,parseFloat,parseInt,isFinite,isNaN,Number,String,Array,Object,Set,Map,document:doc,
    localStorage:{getItem:()=>null,setItem(){},removeItem(){}},alert(){},confirm:()=>true,navigator:{},location:{},setTimeout(){},clearTimeout(){},addEventListener(){}};
  ctx.window=ctx; vm.createContext(ctx);
  vm.runInContext(code+'\n;globalThis.__x={calcLE,gV,volH,ventCalcCMH,newRoom,migrateRoom,roomDefaults,supplyKey,supplyLine,radCap,humAutoOf,fanTag,rptEquip,loadPtoForm,updP,tab:k=>{capTab=k;_renderCapCalc();return document.getElementById("cc").innerHTML;},get S(){return STATE;},set S(v){STATE=v;}};',ctx);
  return {a:ctx.__x,ctx,els,warn:ctx.__warn};})();
{const A=ui.a, P0=JSON.stringify(A.S.project), base=()=>({project:{...JSON.parse(P0),hwUse:'factory'},buildings:[{id:'B',name:'동',floors:[{id:'F',name:'1층',height:4.8}]}],rooms:[]});
 const mk=o=>A.migrateRoom(Object.assign({id:'R1',name:'화장실',bldgId:'B',floorId:'F',type:'toilet',width:5,depth:4,height:4.8,ia:0,oa:false,ventACH:15,ve:'천정형팬',san:'전기온수기',ce:'없음',he:'라디에이터',cdb:null,hdb:20,wallS:{len:5}},o));
 // 체적
 A.S=base();
 const v=o=>{const r=mk(o);return [A.gV(r),A.ventCalcCMH(r),A.calcLE(r).vol,A.calcLE(r).infCMH].map(x=>Math.round(x*100)/100);};
 const eqA=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ok(eqA(v({ceilH:3}),[60,900,60,30]),'천장고 3 → 체적 60 · 환기 900 · 침기 30: '+v({ceilH:3}));
 ok(eqA(v({ceilH:null}),[96,1440,96,48])&&eqA(v({}),v({ceilH:''})),'천장고 없음(예전 파일) → 층고 4.8: '+v({}));
 ok(eqA(v({ceilH:6}),v({})),'천장고가 층고보다 크면 층고');
 ok(A.calcLE(mk({ceilH:3})).hwS===A.calcLE(mk({})).hwS&&A.calcLE(mk({})).hwS>0,'외벽 전도는 층고 그대로 (천장고와 무관)');
 ok(A.calcLE(mk({ceilH:3})).hinf<A.calcLE(mk({})).hinf,'침기 난방부하는 천장고로 줄어듦');
 A.S=Object.assign(base(),{rooms:[mk({ceilH:3})]});
 const fan=A.tab('천정형팬'); ok(fan.includes('실높이<br>')&&fan.includes('<td class="au">3</td>')&&!fan.includes('<td class="au">4.8</td>'),'팬 표 높이 열 = 체적에 쓴 높이');
 const er=A.rptEquip().html; ok(er.includes('<th>실높이</th><th>체 적</th>')&&/<td>20(\.0)?<\/td><td>3<\/td><td>60(\.0)?<\/td>/.test(er),'계산서 팬 표 높이 × 면적 = 체적: '+(er.match(/화장실<\/td>.{0,90}/)||[''])[0]);
 // 급수 방식
 const WT={f1c:4,f2c:4,wtW:2,wtL:2,wtH:2,tag:'M-WT-001'}, BP={tag:'M-BP-001',selH:30};
 const run=t=>{const S=base(); S.rooms=[mk({ceilH:3})]; S.project.wt={...WT}; S.project.bp={...BP}; if(t)S.project.supplyType=t; A.S=S;
   return {wt:A.tab('물탱크'),bp:A.tab('부스터펌프'),hw:A.tab('전기온수기'),eq:A.tab('장비일람표'),rpt:A.rptEquip(),S};};
 const old=run(), bo=run('booster'), di=run('direct'), el=run('elevated'), na=h=>/ — 해당 없음/.test(h);
 ok(A.S.project&&old.rpt.html===bo.rpt.html&&old.eq===bo.eq&&old.wt===bo.wt&&old.bp===bo.bp,'값이 없는 예전 파일 = 부스터펌프식');
 ok(!na(bo.wt)&&!na(bo.bp)&&bo.eq.includes('M-WT-001')&&bo.eq.includes('M-BP-001')&&bo.rpt.html.includes('물탱크(WATER')&&bo.rpt.html.includes('Booster Pump')&&!bo.rpt.html.includes('급수방식'),'부스터펌프식 — 탭·일람표·계산서 모두 종전대로');
 ok(na(di.wt)&&na(di.bp)&&!/M-WT-001|M-BP-001/.test(di.eq)&&!/물탱크\(WATER|Booster Pump/.test(di.rpt.html)&&!di.rpt.toc.some(x=>/물탱크|부스터/.test(x[1]))&&di.rpt.html.includes('급수방식 : 수도직결식 (저수조·급수펌프 없음)'),'수도직결식 — 물탱크·부스터 제외, 급수방식 한 줄');
 ok(!na(el.wt)&&na(el.bp)&&el.bp.includes('양수펌프는 별도 계산')&&el.wt.includes('양수펌프는 별도 계산')&&el.eq.includes('M-WT-001')&&!el.eq.includes('M-BP-001')&&el.rpt.html.includes('물탱크(WATER')&&!el.rpt.html.includes('Booster Pump')&&el.rpt.html.includes('급수방식 : 저수조 + 양수펌프 + 고가수조식'),'고가수조식 — 물탱크만, 양수펌프 안내');
 ok(old.hw===di.hw&&old.hw===el.hw&&di.rpt.html.includes('급탕 가열기'),'전기온수기는 급수 방식과 무관');
 // 방식 전환·저장 — 입력값 보존
 {const S=bo.S; A.S=S; const b4=JSON.stringify([S.project.wt,S.project.bp]), r0=A.rptEquip().html;
  S.project.supplyType='direct'; A.tab('물탱크'); A.tab('부스터펌프'); A.rptEquip();
  ok(JSON.stringify([S.project.wt,S.project.bp])===b4,'방식 전환 후 입력값 그대로');
  const J=JSON.parse(JSON.stringify(S)); A.S=J; ok(A.supplyKey()==='direct','JSON 저장·불러오기에 포함');
  J.project.supplyType='booster'; ok(A.rptEquip().html===r0,'되돌리면 계산서도 그대로');
  J.project.supplyType='toString'; ok(A.supplyKey()==='booster','모르는 값 → 부스터펌프식');}
 // ① 설계개요 선택 칸
 {A.S=base(); A.S.project.supplyType='elevated'; A.loadPtoForm(); const u=ui.els['p-supply'];
  ok((u.innerHTML.match(/<option/g)||[]).length===3&&/value="elevated" selected/.test(u.innerHTML),'① 선택 3가지, 저장값 선택');
  u.value='direct'; A.updP(); ok(A.S.project.supplyType==='direct','① 에서 바꾸면 저장');}
 // 2.4 에 장비가 하나도 없어도 급수방식 줄은 남는다
 {A.S=base(); A.S.project.supplyType='direct'; const r=A.rptEquip(); ok(r.toc.length===1&&r.toc[0][0]==='2.4'&&r.html.includes('급수방식 : 수도직결식'),'위생 장비 없음 + 수도직결 → 2.4 한 줄');
  A.S.project.supplyType='booster'; ok(A.rptEquip().toc.length===0,'부스터펌프식 + 장비 없음 → 종전대로 2.4 없음');}
 ok(ui.warn.length===0,'탭 계산 중 오류 없음: '+ui.warn.slice(0,2).join(' | '));
}
// ── 2026-12-16 사용자 13차 ──────
console.log('2026-12-16 13차 계산서 정렬 · 라디에이터 · 전열교환기 정압 · 팬 풍량');
{const A=ui.a, C=ui.ctx, w0=ui.warn.length, P0=JSON.stringify({...A.S.project,supplyType:'direct'});
 const mk=o=>A.migrateRoom(Object.assign({id:'R1',name:'실',bldgId:'B',floorId:'F',type:'office',width:5,depth:4,height:3,ia:0,oa:false,ventACH:6,ve:'없음',san:'없음',ce:'없음',he:'없음',cdb:26,crh:50,hdb:20,wallS:{len:5}},o));
 const set=rs=>{A.S={project:JSON.parse(P0),buildings:[{id:'B',name:'동',floors:[{id:'F',name:'1층',height:3}]}],rooms:rs}; return A.S.rooms;};
 const cell=(h,k)=>{const m=h.match(new RegExp('☞ '+k+'(?: \\*)?</td><td class="c">:</td><td class="v">(.*?)</td></tr>'));return m?m[1].replace(/<[^>]+>/g,'|').replace(/\|+/g,'|'):null;};
 // 항온항습기
 C.catRowsOf=t=>t==='CTH_AIR'?[{'실내기 모델':'K-1','배관(mm)_액관':15.9,'배관(mm)_가스관':22.2}]:null;
 {const [r]=set([mk({ce:'CTH',he:'CTH'})]); Object.assign(r.capC,{model:'K-1',selC:21000,selH:24000,iaf:4080,iesp:10}); const h=A.rptEquip().html;
  ok(!h.includes('dl sel')&&(h.match(/class="dl "/g)||[]).length===1,'SELECTION 과 사양이 한 표');
  ok(cell(h,'COOLING CAP.')==='|21,000|W'&&cell(h,'AIR VOLUME')==='|4,080|CMH','숫자 칸 폭 고정 뒤 단위: '+cell(h,'COOLING CAP.'));
  ok(cell(h,'ESP')==='|98|Pa','ESP mmAq → Pa 환산: '+cell(h,'ESP')); ok(cell(h,'PIPING')==='LIQUID 15.9 Ø / GAS 22.2 Ø','예전 파일도 배관경 표시: '+cell(h,'PIPING'));
  ok(cell(h,'HUMIDITY')==='|'+A.humAutoOf(r)+'|kg/h'&&A.tab('장비일람표').includes('가습 '+A.humAutoOf(r)+'kg/h'),'가습량 자동값이 계산서·일람표에');
  r.capC.humidity='5'; ok(cell(A.rptEquip().html,'HUMIDITY')==='|5|kg/h','가습량 입력값 우선');}
 C.catRowsOf=()=>null;
 // 라디에이터
 {const [r]=set([mk({he:'라디에이터'})]); const row=h=>h.match(/M-HX-RAD-001<\/td>.*?<\/tr>/)[0].replace(/<[^>]+>/g,'|').replace(/\|+/g,'|');
  const sug=A.radCap(r); ok(sug>0&&sug%500===0&&row(A.rptEquip().html).includes('|-|'+sug.toLocaleString('ko-KR')+'|'+(sug/1000).toFixed(2)+'|-|전기식|'),'선정 전 — 화면 추천값이 계산서에도: '+row(A.rptEquip().html));
  r.capH.pw=1250; ok(A.radCap(r)===1250&&row(A.rptEquip().html).includes('|1,250|1.25|'),'예전 파일(소비전력만 저장) → 1,250 W');
  r.capH.pw=null; C._catRAD('R1',{'모델명':'PT-1000','소비전력(W)':1000}); ok(r.capH.selCap===1000&&A.tab('장비일람표').includes('PT-1000 / 1,000 W'),'선정하면 제품 용량이 선정용량');
  r.capH.radType='water'; const w=row(A.rptEquip().html); ok(/\|\d+\.\d\d\|1,000\|-\|-\|온수식/.test(w),'온수식은 EDR 표시, 동력 없음: '+w);}
 // 전열교환기
 const H=(m,q,p,w)=>({'모델명':m,'풍량(m³/h)_강':q,'기외정압(Pa)_강':p,'소비전력(W)_강':w});
 {C.catRowsOf=t=>t==='HEX'?[H('A20',200,70,85),H('A25',250,110,115)]:null;
  const [r]=set([mk({ve:'전열교환기',ventACH:3})]); A.tab('전열교환기'); ok(r.capV.model==='A25'&&!r.capV.autoMsg,'자동 선정 — 필요 100 Pa 를 채우는 장비: '+r.capV.model);
  r.capV.ductLen=5; r.capV.model='';r.capV.saf=0; A.tab('전열교환기'); ok(r.capV.model==='A20'&&/150 Pa 이상인 장비가/.test(r.capV.autoMsg),'맞는 정압이 없으면 풍량만 맞추고 알림: '+r.capV.autoMsg);
  const h=A.rptEquip().html.replace(/<[^>]+>/g,'|').replace(/\|+/g,'|'); ok(h.includes('|필 요|:|150|Pa|')&&h.includes('|장 비|:|70|Pa|')&&!h.includes('선 정|:'),'계산서 — 필요·장비 정압을 따로'); ok(!h.includes('EPI')&&A.tab('전열교환기').includes('EPI 6번'),'EPI 줄은 화면에만');}
 // 팬
 {C.catRowsOf=()=>null; const rs=set([mk({id:'a',name:'천정',ve:'천정형팬'}),mk({id:'b',name:'벽',ve:'벽부형팬'}),mk({id:'c',name:'인',ve:'인라인덕트팬'})]);
  Object.assign(rs[1].capV,{saf:1470,cnt:2,fno:'Ø250',pw:49}); const h=A.rptEquip().html, row=n=>h.match(new RegExp('<tr>(?:(?!</tr>).)*>'+n+'</td>.*?</tr>'))[0].replace(/<[^>]+>/g,'|').replace(/\|+/g,'|');
  ok(row('벽').includes('|2,940|2|Ø250|1,470|-|0.049|'),'선정 풍량 = 대당 × 수량, 팬 풍량 = 대당, 정압 없음 「-」: '+row('벽'));
  ok(rs.map(A.fanTag).join()==='M-AH-003,M-AH-002,M-AH-001'&&row('천정').includes('M-AH-003')&&A.tab('천정형팬').includes('M-AH-003')&&['001','002','003'].every(n=>A.tab('장비일람표').split('"M-AH-'+n+'"').length===2),'팬 번호 — 종류가 달라도 겹치지 않음');
  rs[1].capV.sp=107; C._catFAN_WALL('b',{'모델명':'X','최대풍량(m³/h)':642,'최대정압(Pa)':'-'}); ok(rs[1].capV.sp==='','정압이 없는 모델로 바꾸면 앞 모델 정압을 지움');}
 // 조건표 부하 = 실 전체 (대수로 나누지 않음) — 2026-12-16 사용자
 for(const k of ['PAC','CTH']){const [r]=set([mk({ce:k,he:k})]); const load=()=>A.rptEquip().html.match(/냉방 용량<\/th>.*?<\/table>/s)[0].match(/<td class="R">[^<]*/g).join();
  const one=load(); r.capC.cnt=3; r.capH.cnt=3; const h=A.rptEquip().html; ok(/\d W.*\d W/.test(one)&&load()===one&&h.includes('<td>3대 설치</td>')&&!h.includes('대당 ('),k+' 계산서 부하 — 3대여도 실 전체: '+one+' → '+load());}
 ok(ui.warn.length===w0,'오류 없음: '+ui.warn.slice(w0).join(' | '));
}
// 2026-12-24 난방을 항온항습기가 맡는 실
{ok(src.includes("HEAT_EQUIPS.filter(x=>x!=='CTH'||r.ce==='CTH')"),'난방 CTH 는 냉방이 CTH 인 실에서만 고름');
 const r=mkRoom({ce:'CTH',he:'CTH',hdb:24}); r.capC.selH='100'; ok(app.roomChecks(r).some(x=>x.lv==='v'&&x.tgt==='tab:CTH'),'확인 목록: 항온항습기 난방능력 부족 = 위반');
 r.capC.selH='999999'; ok(!app.roomChecks(r).some(x=>x.lv==='v'&&x.tgt==='tab:CTH'),'난방능력 충분 = 위반 없음');
 ok(/RPT_HE=\{[^}]*CTH:/.test(src)&&src.includes("hK=['PAC','CTH','EHP'"),'부하집계 난방 열에 C.T.H.U');
 ok(src.includes("function heFixCTH(r,t)"),'냉방을 CTH 아닌 것으로 바꾸면 난방 CTH 해제');}
// 2026-12-24 장비번호 — 같은 실 여러 대 = 번호 하나 + A~D
{const f=new Function(src.match(/function tagSfx\(i\)[^\n]*\n function tagQ|function tagSfx\(i\)[^\n]*\nfunction tagQ[^\n]*/)[0]+';return tagQ;')();
 ok(f('M-HV-PAC-001',4)==='M-HV-PAC-001-A~D'&&f('M-HV-PAC-001',1)==='M-HV-PAC-001'&&f('M-HV-PAC-001')==='M-HV-PAC-001','4대 = A~D, 1대 = 그대로');
 ok(f('M-HV-103~105',3)==='M-HV-103~105'&&f('',3)==='','직접 묶어 쓴 번호·빈칸은 그대로'); ok(f('X',26)==='X-A~Z'&&f('X',27)==='X-A~AA','26대 넘으면 AA');}
// 2026-12-24 실외기 번호 — OPAC · OCTH · OEHP
{const f=new Function(src.match(/function ouTagOf[^\n]*/)[0]+';return ouTagOf;')();
 ok(f('M-HV-PAC-002')==='M-HV-OPAC-002'&&f('M-HV-CTH-001')==='M-HV-OCTH-001'&&f('PAC-01')==='OPAC-01'&&f('M-HV-OPAC-002')==='M-HV-OPAC-002'&&f('M-HV-103')==='M-HV-103','실외기 번호 = 앞에 O');
 ok(src.includes("'M-HV-OEHP-'")&&!src.includes('EHP-OU-'),'EHP 실외기 = OEHP');}
console.log(`\n${pass} 통과 / ${fail} 실패`);
process.exit(fail?1:0);
