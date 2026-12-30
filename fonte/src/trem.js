/* Trem de força do modo Realista: motor, embreagem, câmbio e pneus. Usado na reta e no circuito */
import {DIANT,DIESEL} from './dados.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,PI=Math.PI,R=Math.random;
export const muT=T=>T<70?.86+.14*cl((T-25)/45,0,1):T<108?1:1-.22*cl((T-108)/34,0,1);
export function criaTrem(q){const k=q.k,D=q.dados,T0=D.torqueMax.kgfm*9.81*(k.tq||1),LQ=q.liq,lim=D.rpmMax,le=()=>q.eng.est.lenta,I=D.inercia*1.15,W=30/PI,RX=q.rx,dia=DIANT(q.c.t),NOTA={sinc:0};
 /* caminhão vazio e trator saem numa marcha que não patina */
 const dz=DIESEL(q.c.t),saiDa=()=>dz?Math.min(Math.ceil(k.g.length/2),1+Math.max(0,k.g.findIndex(g=>T0*LQ*g*k.f*.9/k.r<k.m*9.81*.46))):1,sai=saiDa();
 const t={sai,peso(){t.sai=saiDa()},mar:0,emb:0,auto:0,preso:0,wt:0,slip:0,F:0,pat:0,Tp:q.car.userData.frio||32,cheiro:0,gastoE:0,morto:0,alvoEmb:0,wE:0,giroMax:0,
  /* passar marcha: sem embreagem arranha e não entra */
  marcha(d,v){const n=t.mar+d;if(n<0||n>k.g.length)return 0;const rr=n?v/k.r*60/(2*PI)*k.g[n-1]*k.f:0;if(!t.auto){if(n==0){if(t.emb<.5&&Math.abs(t.Tc||0)>T0*.6){q.ef('pancada',{g:.4})}t.mar=0;q.ef('encaixa');return 1}
    const dif=Math.abs(rr-q.eng.rpm);if(t.emb<.6&&!(dif<220&&v>2)&&q.eng.ligado){q.ef('arranha',{g:.9});RX.sinc[n-1]=Math.min(1,RX.sinc[n-1]+.01);q.gasta&&q.gasta('sinc'+n,.02);if(!t.av){t.av=1;q.diz('Arranhou: pise na embreagem antes de trocar.',3)}return 0}}
   const g=RX.sinc[n-1]||0;if(g>.3&&R()<g*1.1&&!t.insiste){t.insiste=1;q.ef('arranha',{g:.8});if(!NOTA[n]){NOTA[n]=1;q.diz(`A ${n}ª arranhou com a embreagem no fundo.`,3)}return 0}t.insiste=0;
   if(rr>lim*1.02&&d<0){if(q.c.dono!='meu'||rr>lim*1.45){q.ef('erro');q.diz(`Rápido demais para a ${n}ª.`,2);return 0}}t.mar=n;q.ef('encaixa');if(t.auto)t.troca=.26;return 1},
  /* devolve a força na roda (N) */
  passo(h,v,ped,fre,emb){const e=q.eng,on=e.ligado&&e.rpm>120;if(t.troca>0){t.troca-=h;ped=0}let em=emb;if(t.auto){em=t.troca>0?1:0}t.emb=em;const tr=t.mar?k.g[t.mar-1]*k.f:0,wt=v/k.r*W*tr;t.wt=wt;let F=0;
   /* no fim da vida ainda passa metade da força: patina no pé embaixo, mas o carro anda */const cap0=T0*(.5+1.6*Math.pow(cl(q.mc.emb*1.05,0,1),1.5));let en=cl((.82-em)/.62,0,1);en=en*en*(3-2*en);
   if(t.auto&&t.mar&&on){/* o pé automático solta conforme o giro */const m=cl((e.rpm-le()*.85)/(le()*1.1),0,1);en=wt>le()*1.1?1:ped>.05?m*.62:wt>le()*.8?1:0}
   const cap=cap0*en;t.en=en;
   if(!t.mar||en<.01||!on){/* motor solto */t.preso=0;t.Tc=0;e.rpmImposta=null;e.engrenado=0;e.carga=0;t.wE=e.rpm;t.slip=0;e.acel=ped;
     if(!on&&t.mar&&en>.3&&v>.3){F-=Math.sign(v)*T0*.35*tr/k.r*en*.5;if(v>3&&e.chave&&wt>350&&!t.tranco){/* pega no tranco */t.tranco=1;e.partida(true);t.soltaP=.7}}
     if(t.soltaP>0&&(t.soltaP-=h)<=0){e.partida(false);t.tranco=0}}
   else{let r=t.wE||e.rpm,x=ped;let T=e.torqueEm(Math.max(r,250),x)*LQ;if(x<.05&&r<le())T+=T0*.42*cl((le()-r)/le(),0,.7);if(r>lim+150)T=Math.min(T,-T0*.2);if(r<420&&!t.auto)T*=.4;
    const dw=r-wt;/* pé automático: se patina em movimento, alivia em vez de deixar o motor gritar */if(t.auto&&dw>900&&v>1.5&&T>cap)T=cap-(dw>1800?T0*.12:0);if(t.preso&&Math.abs(T)<cap&&Math.abs(dw)<60){t.wE=wt;t.Tc=T;F=T*tr*.9/k.r;t.slip=0}
    else{t.preso=0;const Tc=Math.sign(dw||1)*cap;t.Tc=Tc;const r1=r+(T-Tc)/I*W*h;if((r1-wt)*dw<=0){t.preso=1;t.wE=wt}else t.wE=Math.max(0,r1);t.slip=Math.abs(dw);F=Tc*tr*.9/k.r;const E=Math.abs(Tc*dw/W)*h;t.gastoE+=t.auto?E*.35:E;t.cheiro=Math.min(4,t.cheiro+E/60000)}
    if(t.auto&&t.wE<le()*.72&&wt<le())t.wE=le()*.72;
    e.rpmImposta=Math.max(0,t.wE);e.engrenado=1;e.acel=x;e.carga=x?cl(Math.abs(F)/(dz?k.m*2.6:3500)+.3,0,1):.1;t.giroMax=t.wE;
    if(t.wE<le()*.42&&!t.auto){e.desliga();e.rpmImposta=null;t.wE=0;t.morto=1;q.ef('pancada',{g:.8});q.morreu&&q.morreu()}
    /* garfo gasto: a marcha escapa */
    if(RX.escapa>.3&&ped>.6&&t.mar>1&&R()<h*RX.escapa*.35){t.mar=0;q.ef('pancada',{g:.5});q.diz('A marcha escapou sozinha.',3)}}
   t.cheiro=Math.max(0,t.cheiro-h*.12);if(t.cheiro>2.4&&!t.avC){t.avC=1;q.diz(q.mc.emb<.7?'Embreagem gasta, patinando. Troque em Motor, Peças, Embreagem.':'Cheiro de queimado: a embreagem está patinando.',5)}
   /* aderência: pneu frio escorrega, quente gruda, fervendo solta */
   const mu=.86*(q.grip||1)*RX.pneu*muT(t.Tp);t.mu=mu;const ad=k.m*9.81*(q.c.t=='boxer'?.62:q.c.mod=='valmet'?.66:dia?.54:.5)*mu;const lat=t.lat||0,lv=Math.sqrt(Math.max(.08,1-lat*lat));t.pat=0;if(Math.abs(F)>ad*lv){t.pat=1;const ex=Math.abs(F)-ad*lv;F=Math.sign(F)*ad*lv*.93;t.Tp+=ex*h*.0042*(dz?1200/k.m:1)}
   t.Tp+=(Math.abs(F)*v*1.1e-6+fre*v*.10+lat*lat*v*.13)*h*2.2-(t.Tp-26)*h*(.012+v*.0009);t.Tp=cl(t.Tp,20,150);
   return F},
  /* barulhos de câmbio, diferencial e roda */
  sons(dt,v,ped,vira){t.tz=(t.tz||0)-dt;if(t.tz<0){t.tz=.17;const s=v*3.6;if(RX.zune>.2&&s>18){const c=ped>.1?1:.45;q.ef('zuni',{f:180+s*9*(ped>.1?1:1.06),g:RX.zune*cl(s/60,.2,1)*c*1.6})}if(RX.ronca>.2&&(s>3||q.eng.rpm>400&&t.emb<.5))q.ef('ronca',{f:50+(t.mar?q.eng.rpm/28:q.eng.rpm/40),g:RX.ronca*.8});if(RX.roncaR>.2&&s>14)q.ef('ronca',{f:40+s*1.3,g:RX.roncaR*cl(s/70,.2,1)})}
   if(RX.estala>.25&&Math.abs(vira||0)>.35&&v>1&&dia){t.es=(t.es||0)-dt*v*1.6;if(t.es<0){t.es=1;q.ef('tec',{g:RX.estala})}}const pp=ped>.1?1:0;if(pp!=t.pp){if(t.pp!=null&&t.mar&&v>1){const g=RX.tranco+(!dia?RX.estala*.8:0);if(g>.25)q.ef('pancada',{g:cl(g,.3,1)})}t.pp=pp}
   if(t.pat&&((t.tpn=(t.tpn||0)-dt)<0)){t.tpn=.18;q.ef('pneu',{dur:.24})}}};
 t.mu=.8*(q.grip||1)*RX.pneu;return t}
