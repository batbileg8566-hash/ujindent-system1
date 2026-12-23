export const CSS = `
:root{
  --bg:#FAFAF7; --card:#fff; --bg2:#F3F1EB; --ink:#2F3038; --muted:#70707A; --faint:#A6A5AD;
  --peri:#89A7CE; --peri-deep:#4F78AB; --peri-soft:#EDF2F9; --peri-line:#D3DEED;
  --pink:#D9AB9E; --pink-deep:#B5604C; --pink-soft:#FBF0EC;
  --spark:#C9A24B; --spark-deep:#8A6A22; --spark-soft:#FAF3DF;
  --ok:#3F8463; --ok-soft:#E9F4EE; --violet:#8C7BB8; --line:#E8E5DD; --side:236px;
  --sh:0 1px 2px rgba(47,48,56,.04),0 4px 14px rgba(47,48,56,.04);
}
*{box-sizing:border-box}
html,body,#root{margin:0;height:100%}
body{background:var(--bg);color:var(--ink);font-family:"Golos Text",system-ui,sans-serif;font-size:14.5px;line-height:1.45;-webkit-font-smoothing:antialiased}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
:focus-visible{outline:2px solid var(--peri-deep);outline-offset:2px}
h1,h2,h3,h4,p{margin:0}
.serif{font-family:Prata,serif;font-weight:400}
.num{font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.hint{color:var(--muted);font-size:13px}
.flex{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.grow{flex:1;min-width:0}
kbd{font:inherit;font-size:11.5px;border:1px solid var(--line);border-bottom-width:2px;border-radius:5px;padding:0 5px;color:var(--muted);background:#fff}

/* ── хүрээ ── */
.app{display:grid;grid-template-columns:var(--side) minmax(0,1fr);height:100%}
.side{background:var(--card);border-right:1px solid var(--line);display:flex;flex-direction:column;padding:14px 10px 10px;gap:2px;overflow:auto}
.brand{display:flex;align-items:center;gap:10px;padding:2px 8px 14px}
.logo{width:34px;height:34px;border-radius:10px;background:linear-gradient(140deg,var(--peri),var(--peri-deep));color:#fff;display:grid;place-items:center;font-family:Prata,serif;font-size:17px;flex:none}
.brand b{font-family:Prata,serif;font-weight:400;font-size:17px;line-height:1.1}
.brand small{display:block;color:var(--muted);font-size:11.5px}
.navlbl{font-size:11.5px;color:var(--faint);padding:12px 10px 4px;font-weight:500}
.nav{position:relative;display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;border-radius:9px;padding:8px 10px;color:var(--muted);font-weight:500;text-align:left}
.nav:hover{background:var(--bg2);color:var(--ink)}
.nav.on{background:var(--peri-soft);color:var(--peri-deep)}
.nav svg{width:18px;height:18px;flex:none}
.nav span.l{flex:1}
.badge{min-width:20px;height:20px;border-radius:10px;background:var(--spark);color:#fff;font-size:11.5px;font-weight:600;display:grid;place-items:center;padding:0 6px}
.sidefoot{margin-top:auto;display:grid;gap:8px;padding-top:12px}
.me{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px 10px;position:relative}
.me select{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}
.me small{display:block;color:var(--muted);font-size:12px}
.av{width:32px;height:32px;border-radius:50%;background:var(--peri-soft);color:var(--peri-deep);display:grid;place-items:center;font-weight:600;font-size:12.5px;flex:none}
.av.lg{width:52px;height:52px;font-size:18px}
.main{display:grid;grid-template-rows:auto minmax(0,1fr);min-width:0;height:100%}
.top{display:flex;align-items:center;gap:10px;padding:10px 24px;border-bottom:1px solid var(--line);background:rgba(255,255,255,.86);backdrop-filter:blur(8px)}
.cmd{display:flex;align-items:center;gap:9px;height:38px;flex:1;max-width:440px;border:1px solid var(--line);border-radius:10px;background:var(--bg);padding:0 10px 0 12px;color:var(--muted);text-align:left}
.cmd:hover{border-color:var(--peri)}
.cmd svg{width:16px;height:16px}
.cmd span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.content{overflow:auto;padding:22px 24px 72px}
.head{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:18px}
.head h1{font-family:Prata,serif;font-weight:400;font-size:26px;line-height:1.15}
.head p{color:var(--muted);margin-top:3px}

/* ── товч, талбар ── */
.btn{height:38px;padding:0 14px;border-radius:10px;border:1px solid var(--line);background:#fff;font-weight:500;white-space:nowrap;display:inline-flex;align-items:center;gap:7px;transition:border-color .12s,background .12s}
.btn:hover{border-color:var(--peri)}
.btn.pri{background:var(--peri-deep);border-color:var(--peri-deep);color:#fff}
.btn.pri:hover{background:#456C9C}
.btn.sm{height:32px;padding:0 11px;font-size:13.5px;border-radius:9px}
.btn.ghost{border-color:transparent;background:none;color:var(--peri-deep)}
.btn.ghost:hover{background:var(--peri-soft)}
.btn.warn{color:var(--pink-deep)}
.btn:disabled{opacity:.45;cursor:not-allowed}
.btn svg{width:16px;height:16px}
select.btn{padding-right:8px}
.fld{display:grid;gap:5px;font-size:13px;color:var(--muted);font-weight:500}
.fld input,.fld select,.fld textarea{height:38px;border:1px solid var(--line);border-radius:10px;padding:0 11px;background:#fff;color:var(--ink);font-weight:400;font-size:14.5px;width:100%}
.fld textarea{height:auto;padding:9px 11px;resize:vertical}
.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
.err{background:var(--pink-soft);color:var(--pink-deep);border-radius:10px;padding:9px 12px;font-size:13.5px}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}
.seg button{height:34px;padding:0 13px;border:0;background:none;border-left:1px solid var(--line);font-weight:500;white-space:nowrap}
.seg button:first-child{border-left:0}
.seg button.on{background:var(--peri-soft);color:var(--peri-deep)}
.seg.full{display:flex}.seg.full button{flex:1}
.sw{width:42px;height:24px;border-radius:12px;border:0;background:#D8D5CC;position:relative;flex:none;transition:background .15s}
.sw::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .15s}
.sw[aria-checked="true"]{background:var(--peri-deep)}
.sw[aria-checked="true"]::after{transform:translateX(18px)}

/* ── шошго ── */
.chip{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 9px;border-radius:11px;font-size:12px;font-weight:500;background:var(--bg2);color:var(--muted);white-space:nowrap}
.chip.peri{background:var(--peri-soft);color:var(--peri-deep)}
.chip.ok{background:var(--ok-soft);color:var(--ok)}
.chip.gold{background:var(--spark-soft);color:var(--spark-deep)}
.chip.pink{background:var(--pink-soft);color:var(--pink-deep)}
.chip i{width:6px;height:6px;border-radius:50%;background:currentColor}
.alert{display:flex;gap:10px;align-items:center;background:var(--pink-soft);color:var(--pink-deep);border:1px solid #F0D5CC;border-radius:12px;padding:10px 14px;font-weight:500}
.alert svg{width:18px;height:18px;flex:none}

/* ── самбар ── */
.panel{background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:var(--sh)}
.panel > h3{font-size:14px;font-weight:600;padding:14px 16px 0}
.pad{padding:14px 16px}
.cols{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;align-items:start}
.list{display:grid}
.item{display:flex;align-items:center;gap:10px;padding:10px 16px;border-top:1px solid var(--line);min-width:0}
.item:first-child{border-top:0}
.item b{font-weight:600}
.item small{display:block;color:var(--muted);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.link{border:0;background:none;padding:0;color:var(--ink);font-weight:600;text-align:left}
.link:hover{color:var(--peri-deep);text-decoration:underline}
.empty{padding:26px 16px;color:var(--muted);text-align:center;font-size:13.5px}
.lock{display:flex;gap:8px;align-items:center;color:var(--muted);font-size:13px;background:var(--bg2);border-radius:10px;padding:10px 12px}
.lock svg{width:15px;height:15px;flex:none}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;box-shadow:var(--sh)}
.kpi span{color:var(--muted);font-size:12.5px}
.kpi b{display:block;font-family:Prata,serif;font-weight:400;font-size:25px;line-height:1.2;margin-top:2px}
.kpi small{font-size:12px;color:var(--muted)}
.meter{height:6px;border-radius:3px;background:var(--bg2);overflow:hidden;margin-top:6px}
.meter i{display:block;height:100%;border-radius:3px;background:var(--peri)}

/* ── хуваарь ── */
.sched{display:grid;position:relative}
.sched .hd{position:sticky;top:0;background:#fff;z-index:3;padding:10px 12px 9px;border-bottom:1px solid var(--line);display:flex;gap:10px;align-items:center}
.sched .hd b{font-weight:600;font-size:13.5px;display:block}
.sched .hd small{display:block;color:var(--muted);font-size:12px}
.sched .tcol{border-right:1px solid var(--line)}
.sched .t{height:46px;font-size:11.5px;color:var(--faint);text-align:right;padding:2px 8px 0 0}
.sched .col{position:relative;border-right:1px solid var(--line)}
.sched .col:last-child{border-right:0}
.slot{display:block;width:100%;height:46px;border:0;border-top:1px solid var(--line);background:none;text-align:left;padding:0 10px;font-size:12px;color:var(--peri-deep)}
.slot:nth-child(odd){border-top-style:dashed;border-top-color:#F0EEE7}
.slot.can:hover{background:var(--peri-soft)}
.slot.can:hover::after{content:"+ цаг нэмэх"}
.slot.over{background:var(--peri-soft);box-shadow:inset 0 0 0 2px var(--peri)}
.ap{position:absolute;left:5px;right:5px;border:1px solid var(--peri-line);border-left:3px solid var(--peri-deep);background:var(--peri-soft);border-radius:9px;padding:4px 8px;text-align:left;overflow:hidden;display:grid;align-content:start;gap:1px;line-height:1.25;z-index:1;transition:box-shadow .12s,transform .12s}
.ap:hover{box-shadow:0 6px 18px rgba(79,120,171,.22);transform:translateY(-1px);z-index:2}
.ap[draggable="true"]{cursor:grab}
.ap.drag{opacity:.4}
.ap b{font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ap span{font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ap em{font-style:normal;font-size:11.5px;font-weight:500}
.ap.arrived{background:var(--spark-soft);border-color:#EBDDB4;border-left-color:var(--spark)}
.ap.arrived em{color:var(--spark-deep)}
.ap.completed{background:var(--ok-soft);border-color:#CFE5D8;border-left-color:var(--ok)}
.ap.cancelled,.ap.no_show{background:var(--bg2);border-color:var(--line);border-left-color:var(--faint);opacity:.65}
.now{position:absolute;left:0;right:0;height:0;border-top:1.5px solid var(--pink-deep);z-index:2;pointer-events:none}
.now::before{content:"";position:absolute;left:-4px;top:-4.5px;width:8px;height:8px;border-radius:50%;background:var(--pink-deep)}

/* ── хүснэгт ── */
.tbl{width:100%;border-collapse:collapse}
.tbl th{font-size:12.5px;font-weight:500;color:var(--muted);text-align:left;padding:10px 16px;border-bottom:1px solid var(--line);white-space:nowrap}
.tbl td{padding:11px 16px;border-top:1px solid var(--line);vertical-align:middle}
.tbl tr:first-child td{border-top:0}
.tbl tbody tr.click:hover{background:var(--peri-soft);cursor:pointer}

/* ── алхам, таб, цагийн шугам ── */
.steps{display:flex;gap:4px;margin:10px 0 12px}
.steps div{flex:1;font-size:11.5px;color:var(--faint);padding-top:7px;border-top:3px solid var(--line)}
.steps .done{border-top-color:var(--ok);color:var(--ok)}
.steps .cur{border-top-color:var(--spark);color:var(--ink);font-weight:600}
.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:16px 0;overflow-x:auto;scrollbar-width:none}
.tabs button{border:0;background:none;padding:9px 14px;font-weight:500;color:var(--muted);border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap}
.tabs button.on{color:var(--peri-deep);border-bottom-color:var(--peri-deep)}
.tl{display:grid;gap:0;padding:6px 16px 12px}
.tl > div{display:grid;grid-template-columns:18px minmax(0,1fr);gap:10px;padding:8px 0;position:relative}
.tl i{width:10px;height:10px;border-radius:50%;background:var(--peri);margin:5px 0 0 4px;z-index:1}
.tl > div::before{content:"";position:absolute;left:8.5px;top:0;bottom:0;width:1px;background:var(--line)}
.tl > div:first-child::before{top:12px}.tl > div:last-child::before{bottom:calc(100% - 12px)}
.tl small{display:block;color:var(--muted);font-size:12.5px}

/* ── хажуугийн самбар, цонх ── */
.scrim{position:fixed;inset:0;background:rgba(47,48,56,.3);z-index:40}
.drawer{position:fixed;top:0;right:0;bottom:0;width:min(420px,100%);background:#fff;z-index:41;display:grid;grid-template-rows:auto minmax(0,1fr) auto;box-shadow:-16px 0 48px rgba(47,48,56,.14);animation:slide .2s ease}
@keyframes slide{from{transform:translateX(20px);opacity:0}}
@keyframes pop{from{transform:translate(-50%,-48%) scale(.98);opacity:0}}
.dhead{padding:18px 20px 14px;border-bottom:1px solid var(--line)}
.dhead h2{font-family:Prata,serif;font-weight:400;font-size:21px}
.dbody{overflow:auto;padding:16px 20px;display:grid;gap:16px;align-content:start}
.dfoot{padding:12px 20px;border-top:1px solid var(--line);display:flex;gap:8px;flex-wrap:wrap}
.x{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:#fff;font-size:17px;line-height:1}
.visit{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.kv{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:13.5px}
.kv dt{color:var(--muted)}.kv dd{margin:0;text-align:right;font-weight:500}
.modal{position:fixed;z-index:51;left:50%;top:50%;transform:translate(-50%,-50%);width:min(480px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;background:#fff;border-radius:16px;box-shadow:0 24px 64px rgba(47,48,56,.24);padding:20px;display:grid;gap:14px;animation:pop .16s ease}
.modal h2{font-family:Prata,serif;font-weight:400;font-size:21px;padding-right:36px}
.scrim.top{z-index:50}
.acts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
.pal{position:fixed;z-index:61;left:50%;top:14vh;transform:translateX(-50%);width:min(560px,calc(100% - 24px));background:#fff;border-radius:16px;box-shadow:0 24px 64px rgba(47,48,56,.28);overflow:hidden}
.pal input{width:100%;height:54px;border:0;border-bottom:1px solid var(--line);padding:0 18px;font-size:16.5px;outline:none}
.pal .res{max-height:340px;overflow:auto;padding:6px}
.pal .grp{font-size:11.5px;color:var(--faint);padding:8px 12px 4px;font-weight:500}
.pal .opt{display:flex;gap:10px;align-items:center;width:100%;border:0;background:none;text-align:left;padding:9px 12px;border-radius:9px}
.pal .opt.on{background:var(--peri-soft);color:var(--peri-deep)}
.pal .opt svg{width:16px;height:16px;color:var(--muted);flex:none}
.pal .foot{display:flex;gap:14px;padding:8px 14px;border-top:1px solid var(--line);font-size:12px;color:var(--muted)}
.scrim.pal-s{z-index:60}
.toast{position:fixed;z-index:70;left:50%;bottom:22px;transform:translateX(-50%);background:var(--ink);color:#fff;border-radius:12px;padding:10px 12px 10px 16px;display:flex;gap:12px;align-items:center;max-width:calc(100% - 24px);box-shadow:0 12px 32px rgba(47,48,56,.3);font-size:14px}
.toast button{border:0;background:rgba(255,255,255,.16);color:#fff;border-radius:8px;height:30px;padding:0 11px;font-weight:500;white-space:nowrap}

/* ── шүдний зураглал ── */
.odo{display:grid;gap:10px;justify-content:center;overflow-x:auto;padding:4px 2px}
.orow{display:flex;gap:3px;justify-content:center}
.tb{border:0;background:none;padding:3px 2px;border-radius:9px;display:grid;justify-items:center;gap:2px;font-size:10.5px;color:var(--muted);font-weight:500}
.tb:hover{background:var(--bg2)}
.tb.sel{background:var(--peri-soft);color:var(--peri-deep);box-shadow:inset 0 0 0 1.5px var(--peri-deep)}
.tb svg{width:30px;height:30px;display:block}
.ogap{width:12px}
.surf{stroke:#C9C6BE;stroke-width:1;fill:#fff}
.bigt{display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center}
.bigt svg{width:132px;height:132px}
.bigt .surf{cursor:pointer;stroke-width:.6}
.bigt .surf:hover{fill:var(--peri-soft)}
.conds{display:flex;gap:6px;flex-wrap:wrap}
.cond{height:32px;border-radius:16px;border:1px solid var(--line);background:#fff;padding:0 12px 0 9px;display:inline-flex;gap:7px;align-items:center;font-weight:500;font-size:13.5px}
.cond i{width:10px;height:10px;border-radius:50%}
.cond.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.rec{border-left:3px solid var(--line);padding:2px 0 2px 12px}
.rec b{font-weight:600}.rec small{display:block;color:var(--muted);font-size:12.5px}
.xr{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff}
.xr svg{display:block;width:100%;background:#2B3038}
.xr div{padding:8px 11px;font-size:13px}
.xgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
.qr{width:168px;height:168px;margin:0 auto;border:1px solid var(--line);border-radius:12px;padding:10px;background:#fff}
.bars{display:grid;gap:9px}
.bar{display:grid;grid-template-columns:120px minmax(0,1fr) auto;gap:10px;align-items:center;font-size:13.5px}
.bar i{display:block;height:10px;border-radius:5px;background:var(--peri)}
.bar div{background:var(--bg2);border-radius:5px}
.spark{display:flex;align-items:flex-end;gap:8px;height:120px;padding-top:8px}
.spark div{flex:1;display:grid;gap:5px;justify-items:center;align-content:end;height:100%;font-size:11.5px;color:var(--muted)}
.spark i{display:block;width:100%;max-width:44px;border-radius:6px 6px 2px 2px;background:var(--peri-line)}
.spark .now i{background:var(--peri-deep)}
.demo{position:fixed;right:14px;bottom:8px;font-size:11.5px;color:var(--faint);pointer-events:none}

@media (max-width:1080px){ .cols{grid-template-columns:minmax(0,1fr)} }
@media (max-width:860px){
  .app{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}
  .side{order:2;flex-direction:row;border-right:0;border-top:1px solid var(--line);padding:4px 6px;gap:2px;align-items:stretch}
  .brand,.navlbl,.sidefoot .hint{display:none}
  .nav{flex:none;width:66px;flex-direction:column;gap:3px;padding:7px 0 5px;font-size:10.5px;text-align:center;line-height:1.15}
  .nav span.l{flex:none}
  .nav .badge{position:absolute;top:2px;right:8px;min-width:16px;height:16px;font-size:10px;padding:0 4px}
  .sidefoot{margin:0 0 0 auto;padding:0;display:flex;align-items:center}
  .me{border:0;padding:4px}.me div{display:none}
  .top{padding:8px 12px}
  .content{padding:16px 12px 40px}
  .head h1{font-size:22px}
  .drawer{width:100%}
  .tbl th:nth-child(n+3),.tbl td:nth-child(n+3):not(.keep){display:none}
  .demo{display:none}
  .toast{bottom:76px}
  .bigt{grid-template-columns:1fr;justify-items:center}
  .cmd kbd{display:none}
}
@media (prefers-reduced-motion:reduce){ .drawer,.modal{animation:none} .ap,.btn,.sw,.sw::after{transition:none} }
`;
