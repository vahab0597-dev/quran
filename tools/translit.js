// Arabic (Tanzil Uthmani) -> Indo-Pak style Roman transliteration
// Style follows common Indo-Pak printed Qurans: z for ذ/ز/ظ/ض, s for ث/س/ص,
// long vowels aa/ii/uu, madd (ٓ) = aaa/iii/uuu, ' for hamza and ain,
// hyphen where words join (al-, idgham).
"use strict";
const CONS = {
  "ب":"b","ت":"t","ث":"s","ج":"j","ح":"h","خ":"kh","د":"d","ذ":"z","ر":"r","ز":"z",
  "س":"s","ش":"sh","ص":"s","ض":"z","ط":"t","ظ":"z","ع":"'","غ":"g","ف":"f","ق":"q",
  "ك":"k","ل":"l","م":"m","ن":"n","ه":"h","و":"w","ي":"y","ة":"t",
  "ء":"'","أ":"'","إ":"'","ؤ":"'","ئ":"'","ٔ":"'","ٕ":"'"
};
const SHAMSI = new Set(["ت","ث","د","ذ","ر","ز","س","ش","ص","ض","ط","ظ","ل","ن"]);
const FATHA="\u064E",KASRA="\u0650",DAMMA="\u064F",SHADDA="\u0651",SUK1="\u0652",SUK2="\u06E1";
const FATHATAN=new Set(["\u064B","\u0657","\u08F0"]),DAMMATAN=new Set(["\u064C","\u065E","\u08F1"]),KASRATAN=new Set(["\u064D","\u0656","\u08F2"]);
const DAGGER="\u0670",MADDA="\u0653",SWAW="\u06E5",SYA="\u06E6",SHYA="\u06E7",SILENT=new Set(["\u06DF","\u06E0"]),IQLAB=new Set(["\u06E2","\u06ED"]);
const WAQF=/[\u06D6-\u06DC\u06DE\u06E9\u06DD]/g;
const isBase=c=>/[\u0621-\u064A\u0671\u0640]/.test(c);

// split a word into units {b: base letter, m: Set(marks)}
function units(w){
  const u=[];
  for(const c of w){
    if(c==="\u0640"){u.push({b:"\u0640",m:new Set()});continue;}       // tatweel (hamza carrier)
    if(isBase(c)){u.push({b:c,m:new Set()});}
    else if(u.length){u[u.length-1].m.add(c);}
  }
  // hamza above tatweel -> hamza letter
  u.forEach(x=>{if(x.b==="\u0640"&&(x.m.has("\u0654")||x.m.has("\u0655"))){x.b="ء";x.m.delete("\u0654");x.m.delete("\u0655");}
    else if((x.m.has("\u0654")||x.m.has("\u0655"))&&!/[اوىي]/.test(x.b)){x.ham=true;}});
  // plain tatweel carrying dagger alif / madda: marks belong to the previous letter
  const res=[];
  for(const x of u){if(x.b==="\u0640"){if(res.length)x.m.forEach(c=>res[res.length-1].m.add(c));}else res.push(x);}
  return res;
}
const vowelOf=x=>x.m.has(FATHA)?"a":x.m.has(KASRA)?"i":x.m.has(DAMMA)?"u":
  [...x.m].some(c=>FATHATAN.has(c))?"an":[...x.m].some(c=>KASRATAN.has(c))?"in":[...x.m].some(c=>DAMMATAN.has(c))?"un":"";
const hasSuk=x=>x.m.has(SUK1)||x.m.has(SUK2);
const silent=x=>[...x.m].some(c=>SILENT.has(c));

// transliterate one word; returns {txt, wasl, startsAl, alC, endTanween, endsLongV, endsSukun}
function word(w){
  const u=units(w);
  let out="",i=0;
  const info={wasl:false,al:false};
  if(u.length&&u[0].b==="ٱ"){info.wasl=true;u[0].wasl=true;}
  for(i=0;i<u.length;i++){
    const x=u[i],nx=u[i+1],b=x.b;
    if(x.wasl){                                    // hamzat al-wasl: vowel decided by caller
      if(nx&&nx.b==="ل"){info.al=true;}
      out+="\u0001";continue;                       // placeholder
    }
    if(silent(x))continue;
    // alif
    if(b==="ا"||b==="ى"&&!vowelOf(x)&&!x.m.has(DAGGER)&&/a$/.test(out)){
      if(b==="ا"&&(x.m.has(SUK1)))continue;          // silent alif after waw al-jama' etc.
      if(b==="ى"&&/a$/.test(out)){out+= x.m.has(MADDA)?"aa":"a";continue;}
      if(/a$/.test(out)&&!/aa$/.test(out)&&!vowelOf(x)){out+=x.m.has(MADDA)?"aa":"a";continue;}
      if(!vowelOf(x)&&!x.m.has(DAGGER))continue;   // bare alif (e.g. after tanween fath, or in الٓمٓ handled elsewhere)
    }
    if(b==="آ"){out+="'aa"+(x.m.has(MADDA)?"a":"");continue;}
    if((b==="ى"||b==="و"||b==="ي")&&x.m.has(DAGGER)&&!vowelOf(x)){out+=(/a$/.test(out)?"a":"aa")+(x.m.has(MADDA)?"a":"");continue;}
    if((b==="و"||b==="ي")&&x.m.has(SUK1)&&!vowelOf(x))continue;   // silent waw/ya (أُوْلَٰٓئِكَ, أَفَإِيْن)
    if(b==="ا"&&x.m.has("\u065C"))continue;
    if(b==="أ"&&x.m.has(MADDA)&&!vowelOf(x)){out+="'aa";continue;}
    if(b==="ى"){
      if(!vowelOf(x)&&!hasSuk(x)){
        if(/i$/.test(out)){out+="i"+(x.m.has(MADDA)?"i":"");continue;}
        if(/a$/.test(out)){out+="a";continue;}
        continue;
      }
    }
    // long vowels: waw after damma, ya after kasra (no own vowel)
    if(b==="و"&&!vowelOf(x)&&!hasSuk(x)&&!x.m.has(SHADDA)&&/u$/.test(out)){out+="u"+(x.m.has(MADDA)?"u":"");continue;}
    if(b==="ي"&&!vowelOf(x)&&!hasSuk(x)&&!x.m.has(SHADDA)&&/i$/.test(out)){out+="i"+(x.m.has(MADDA)?"i":"");continue;}
    // lam of al- before sun letter is silent (no sukun, next has shadda)
    if(b==="ل"&&i===1&&u[0].wasl&&!vowelOf(x)&&!hasSuk(x)&&nx&&nx.m.has(SHADDA)&&SHAMSI.has(nx.b)){out+="\u0002";continue;}
    if(i>0&&nx&&!vowelOf(x)&&!hasSuk(x)&&!x.m.has(SHADDA)&&nx.m.has(SHADDA)&&b!=="ن"&&b!=="و"&&b!=="ي"){continue;}
    let c=CONS[b];
    if(c===undefined){continue;}
    if(b==="ة")c="\u0004t";
    if(b==="ن"&&[...x.m].some(m=>IQLAB.has(m)))c="m";
    if(x.m.has(SHADDA))c=c+c;
    // al- with qamari letter: "l-" join
    if(b==="ل"&&i===1&&u[0].wasl&&hasSuk(x)){out+="l\u0003";continue;}
    let v=vowelOf(x);
    if((v==="an"||v==="in"||v==="un")&&[...x.m].some(m=>IQLAB.has(m)))v=v[0]+"m";
    out+=c+v;
    // dagger alif / small waw / small ya extend
    if(x.m.has(DAGGER)){out+=(v==="a"?"a":"aa")+(x.m.has(MADDA)?"a":"");}
    if(x.m.has(SWAW)){out+="u"+(x.m.has(MADDA)?"u":"");}
    if(x.m.has(SYA)||x.m.has(SHYA)){out+="i"+(x.m.has(MADDA)?"i":"");}
    if(x.ham)out+="'";
  }
  // shamsi: placeholder \u0002 then doubled consonant: put hyphen between the two copies
  out=out.replace(/\u0002([a-z']{1,2}?)\1/,(m,c)=>c+"\u0003"+c);
  // lafz-e-Jalaalah: (ٱ)للَّه -> llaah
  const bases=u.map(x=>x.b).join("");
  if(/^[وفبل]?ٱ?لله/.test(bases)||bases==="لله"||/^[وف]?لله/.test(bases)){
    out=out.replace(/\u0002?l?\u0003?llah/,"llaah").replace(/^(\u0001)?l\u0003lah/,"$1llaah");
  }
  return {txt:out,...info};
}

// first vowel of a wasl word when it starts a verse
function waslStart(txt){
  // txt starts with \u0001
  const rest=txt.slice(1);
  if(/^(l|[a-z']{1,2}\u0003)/.test(rest))return "a";       // al-
  const m=rest.match(/^[^aiu]*[aiu]?[^aiu]*([aiu])/);      // vowel of the 3rd letter decides
  return m&&m[1]==="u"?"u":"i";
}

function ayah(ar,{waqf=true}={}){
  const words=ar.replace(WAQF,"").replace(/[\u2009\u200A\u200B\u00A0]/g,"").trim().split(/\s+/).filter(Boolean);
  // special: huroof muqatta'at written without vowels (الٓمٓ etc.)
  const MUQ={"الٓمٓ":"Alif-Laaam-Miiim","الٓمٓصٓ":"Alif-Laaam-Miiim-Saaad","الٓر":"Alif-Laaam-Raa","الٓمٓر":"Alif-Laaam-Miiim-Raa","كٓهيعٓصٓ":"Kaaaf-Haa-Yaa-'Aiiin-Saaad","طه":"Taa-Haa","طسٓمٓ":"Taa-Siiin-Miiim","طسٓ":"Taa-Siiin","يسٓ":"Yaa-Siiin","صٓ":"Saaad","حمٓ":"Haa-Miiim","عٓسٓقٓ":"'Aiiin-Siiin-Qaaaf","قٓ":"Qaaaf","نٓ":"Nuuun","طه":"Taa-Haa"};
  const out=[];
  for(let k=0;k<words.length;k++){
    const w=words[k];
    if(MUQ[w]){out.push({txt:MUQ[w],raw:true});continue;}
    if(!/[\u064B-\u0652\u06E1\u0656\u0657\u065E\u0670]/.test(w)&&words.length<=2&&k===0){
      const NM={"ا":"Alif","ل":"Laam","م":"Miim","ص":"Saad","ر":"Raa","ك":"Kaaf","ه":"Haa","ي":"Yaa","ع":"'Ayn","ط":"Taa","س":"Siin","ح":"Haa","ق":"Qaaf","ن":"Nuun"};
      const L=[...w].filter(c=>NM[c]);
      if(L.length&&L.length===[...w].filter(c=>/[\u0621-\u064A]/.test(c)).length){
        out.push({txt:L.map(c=>{let n=NM[c];return n.length===4&&n!=="Alif"?n.replace(/(aa|ii|uu|Ay)/,m=>m==="Ay"?"Ayy":m+m[0]):n;}).join("-"),raw:true});continue;}
    }
    out.push(word(w));
  }
  // join rules
  let s="";
  for(let k=0;k<out.length;k++){
    const o=out[k];let t=o.txt;
    if(o.raw){s+=(s?" ":"")+t;continue;}
    if(t.startsWith("\u0001")){
      if(!s){t=waslStart(t)+t.slice(1);}
      else{
        // connect to previous word: shorten final long vowel, add helping vowel after sukun/tanween
        if(/(aa|ii|uu)$/.test(s)&&!/(aaa|iii|uuu)$/.test(s))s=s.slice(0,-1);
        else if(/(aaa|iii|uuu)$/.test(s))s=s.slice(0,-2);
        else if(/(an|un|in)$/.test(s))s=s+"i";
        else if(/(hum|kum|tum)$/.test(s))s=s+"u";
        else if(/\bmin$/.test(s))s=s+"a";
        else if(/[^aiu]$/.test(s))s=s+"i";
        t=t.slice(1);
        if(t.startsWith("l")||/^[a-z']{1,2}\u0003/.test(t)){s+=t;}
        else{const m2=t.match(/^(kh|sh|[a-z'])(?=[^aiu])/);s+=m2?m2[1]+"-"+t.slice(m2[1].length):"-"+t;}
        continue;
      }
    }
    // idgham across words: n / tanween + next word starting with shadda on y,w,m,n,l,r
    const m=t.match(/^([a-z'])\1/);
    if(s&&m&&/[ywmnlr]/.test(m[1])&&/(n)$/.test(s)&&!/(aan|iin|uun)$/.test(s)){
      const c=m[1];
      if(c==="l"||c==="r"||c==="m"||c==="n"){s=s.slice(0,-1)+c;s+="-"+t.slice(1);}  // rahmatum-mir-...
      else{s+=c+"-"+t.slice(1);}                                          // 'any-yattakhizuu
      continue;
    }
    if(s&&m&&s.endsWith(m[1])&&!/[aiu]$/.test(s)){s+="-"+t.slice(1);continue;}
    s+=(s?" ":"")+t;
  }
  s=s.replace(/\u0003/g,"-").replace(/[\u0001\u0002]/g,"");
  if(waqf&&!(out.length&&out[out.length-1].raw)){
    // stop at verse end: tanween fath -> aa, other tanween/short vowel dropped, ta marbuta -> h
    s=s.replace(/\u0004t(an|un|in|a|i|u)$/,"h");           // ta marbuta at stop
    s=s.replace(/an$/,"aa").replace(/(un|in)$/,"");
    s=s.replace(/([^aiu])([aiu])$/,(m,c,v)=>c);            // drop final short vowel
  }
  s=s.replace(/^([b-df-hj-np-tv-z])\1/,"$1");
  s=s.replace(/\u0004/g,"").replace(/([b-df-hj-np-tv-z])\1\1/g,"$1$1");
  // capitalise first letter and the names of Allah / Rabb
  s=s.replace(/(^|[\s-])(all(?:aa)?h)/g,(m,p,w)=>p+"Allaah".slice(0,1)+w.slice(1))
     .replace(/(^|[\s-])(rabb)/g,(m,p,w)=>p+"R"+w.slice(1));
  s=s.replace(/^(')?([a-z])/,(m,a,c)=>(a||"")+c.toUpperCase());
  return s;
}
module.exports={ayah,word};
