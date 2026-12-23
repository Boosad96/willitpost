// Character targets and posting windows are editorial starting points.
const networks = {
  threads: {name:'Threads', min:65, ideal:320, max:500, time:'Tuesday, 8–10 AM', tip:'Try a short question during the morning scroll. Stay around to reply.'},
  facebook: {name:'Facebook', min:60, ideal:450, max:63206, time:'Wednesday, 9–11 AM', tip:'Compare a midweek story with a weekend post on the same topic.'},
  x: {name:'X', min:40, ideal:240, max:280, time:'Monday, 8–9 AM', tip:'Test a concise observation at the start of the workday.'},
  substack: {name:'Substack', min:80, ideal:650, max:null, time:'Thursday, 7–9 AM', tip:'Try a Note before readers open their morning newsletters.'},
  instagram: {name:'Instagram', min:60, ideal:500, max:2200, time:'Wednesday, 6–8 PM', tip:'Pair a short caption with a strong visual during evening downtime.'},
  youtube: {name:'YouTube title', min:28, ideal:65, max:100, time:'Friday, 3–5 PM', tip:'Publish ahead of evening viewing and check when returning viewers arrive.'},
  pinterest: {name:'Pinterest', min:70, ideal:350, max:500, time:'Sunday, 7–9 PM', tip:'Try a practical idea while readers plan the coming week.'}
};
const segmenter = globalThis.Intl?.Segmenter && new Intl.Segmenter(undefined,{granularity:'grapheme'});
function chars(text) {
  return segmenter ? Array.from(segmenter.segment(text), part=>part.segment) : Array.from(text);
}
const direct = /(?:^|[.!?,:\n—-]\s*|\b(?:please|do|and|to|can you|would you|kindly)\s+)(?:follow|subscribe|share|repost|retweet)\b|\b(?:follow me|share this|subscribe now|hit subscribe|give me a follow)\b/im;
const emotion = /\b(mistakes?|hard|scared|nervous|afraid|fear|love|hate|proud|joy|angry|risk|lost|fail\w*|frustrat\w*|regret\w*|embarrass\w*|pain\w*|surpris\w*|excited|strugg\w*|worr\w*|stuck|terrified|stress\w*|honest\w*)\b/i;
const tension = /\b(but|yet|until|instead|despite|although|except|almost|never|without|vs|wrong|quit|stop\w*|before|after)\b/i;
const openLoop = /\b(why|how|what|secret|unexpected|turns out|here['’]s|nobody|the catch|changed|one thing|wish i knew)\b/i;
const stop = new Set(("spent biggest like took most just every top get popular minutes stopped started talk surprise post posted the and who with this that now for you your here there which these but from have has been are was were will would could please follow subscribe share repost retweet about when what how why where into out not then than them their they some can just get got all had did like want thanks one any only next time trying instead being biggest more new every here's i'd i'll it's i'm really day days first after before much need thing make made don't does our his her its she let know think very help too").split(' '));
function keywords(text) {
  const freq = new Map();
  for(const word of text.replace(/https?:\/\/\S+/g,'').toLowerCase().replaceAll('’',"'").match(/\p{L}[\p{L}\p{N}']*/gu)||[]) {
    if((word.length<3 && !["ai","ux","ui","vr","ar"].includes(word)) || stop.has(word)) continue;
    const key=word.replace(/'s$/,'').replaceAll("'",'');
    freq.set(key, (freq.get(key)||0)+1);
  }
  return [...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a)).slice(0,6);
}
function analyze(raw, id) {
  const cfg=networks[id], title=id==='youtube', text=raw.trim();
  const units=chars(raw), size=units.length;
  const emojis=units.filter(c=>/\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(c)).length;
  const breaks=raw.split('\n').length-1;
  const result={size, emojis, breaks, factors:[], score:null, words:keywords(text)};
  if(!text) return result;
  const opening=text.split('\n')[0].trim();
  const n=chars(opening).length;
  const number=/\d/.test(text);
  const name=/(?:@\w+|\b[A-Z]{2,}\b|\b[A-Z][a-z]+[A-Z]\w*|\b[A-Z][a-z]+ [A-Z][a-z]+\b)/.test(text) ||
    text.split(/[.!?\n]+/).some(s=>/\s[A-Z][a-z]{2,}\b/.test(s.trim()));
  const hasAsk=direct.test(text);
  const paragraphs=text.split(/\n+/);
  const sentences=text.split(/[.!?\n]+/).filter(s=>s.trim());
  const longest=sentences.reduce((max,s)=>Math.max(max,s.trim().split(/\s+/).length),0);
  const dense=paragraphs.some(p=>p.length>220);
  const over=cfg.max && size>cfg.max;
  const fit=over?0:size<cfg.min?Math.round(100*size/cfg.min):size<=cfg.ideal?100:Math.max(30,Math.round(100*cfg.ideal/size));
  const factors=[
    ['First-line hook', (n>=12&&n<=85?45:n<12?10:20)+(/\d|\?|\byou\b/i.test(opening)?30:0)+(openLoop.test(opening)||tension.test(opening)||emotion.test(opening)?25:0),
      n>85?'Move the background to a second line. Keep the first thought under 85 characters.':'Lead with the outcome or a question like “What changed after the first week?”'],
    ['Specificity', 10+(number?50:0)+(name?40:0),
      !number?'Add a real number, such as the days spent or hours saved.':!name?'Name the project, person or tool behind that number.':'Keep the name next to the number and explain what you measured.'],
    ['Emotion & tension', 15+(emotion.test(text)?45:0)+(tension.test(text)?40:0),
      !emotion.test(text)?'Name an honest feeling, such as relief, fear or pride.':'Show the contrast in one sentence: “I expected ___, but ___ happened.”'],
    ['Direct ask', title?(hasAsk?20:100):hasAsk?100:/\?|\b(save|reply|comment)\b/i.test(text)?25:0,
      title?'Keep the title focused on the payoff. Put “Please subscribe” in the video.':hasAsk?'Keep just one ask and give a reason to say yes.':'Finish with “Please share this with someone facing the same problem.”'],
    ['Length fit', fit, over?'Cut '+(size-cfg.max)+' characters to meet the '+cfg.max+' character target.':
      'Aim for '+cfg.min+'–'+cfg.ideal+' characters. '+(size<cfg.min?'Add one example.':size>cfg.ideal?'Cut the setup before the main point.':'Keep the main point and trim filler words.')],
    ['Readability',Math.max(0,100-(!/\p{L}/u.test(text)?100:0)-(longest>30?45:longest>20?25:0)-(dense?25:0)-(emojis>3?15:0)-(/\n{3,}/.test(text)||title&&breaks?15:0)-(/^[^a-z]*[A-Z]{6}/.test(text)?20:0)),
      longest>20?'Split the longest sentence into two thoughts of 20 words or fewer.':dense?'Add a paragraph break after the first example.':emojis>3?'Keep up to three emoji and remove repeats.':title?'Keep the title on one line in sentence case.':'Use sentence case and a single blank line between ideas.'],
    ['Curiosity gap',10+(openLoop.test(text)?45:0)+(/\?|…|\.\.\./.test(text)?30:0)+(tension.test(text)?15:0),
      openLoop.test(text)?'Deliver the answer to your opening question before the final ask.':'Tease one detail with “Here’s what surprised me” and then reveal it.']
  ];
  result.factors=factors;
  result.score=Math.round(factors.reduce((total,item)=>total+item[1],0)/factors.length);
  return result;
}
// Extract a concrete detail instead of inventing a number or a personal story.
function rewrites(raw,id) {
  const cfg=networks[id], title=id==='youtube';
  const text=raw.trim();
  if(!text) return [];
  const sentences=text.split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
  const content=sentences.filter(s=>! /^(?:(?:please|kindly|can you|would you|could you)\s+)?(?:follow|subscribe|share|repost|retweet)\b/i.test(s));
  const parts=content.length?content:sentences;
  const detail=s=>(/\d/.test(s)?3:0)+(emotion.test(s)||tension.test(s)?2:0)+(s.length>22?1:0)-(/\?$/.test(s)?2:0);
  const best=parts.reduce((pick,s)=>detail(s)>detail(pick)?s:pick,parts[0]);
  const core=parts.join(' ').replace(/\s*👇\s*$/,'')||text;
  const main=core.replace(/^[a-z]/,c=>c.toUpperCase());
  const onlyAsk=!content.length;
  const support=id==='substack'?'subscribe':'follow me';
  const lines=title?[
    ['The honest request','',' — Please hear me out',main],
    ['The second opinion','Help me decide: ','',best],
    ['The open question','',' — What am I missing?',main]
  ]:[
    ['The honest ask','Can I ask a small favor?',onlyAsk?'':'Please '+support+' if this helped. I’d love to keep sharing what I learn.',main],
    ['The second opinion','What would you do differently?',onlyAsk?'':'Please share this with someone who sees it differently. I’d love to hear their take.',main],
    ['The short version',onlyAsk?'Here’s my honest request.':'',onlyAsk?'':'Can you help me out? Please share this if it struck a chord. It means a lot to me.',best]
  ];
  return lines.map(([label,start,end,body])=>{
    const join=title?'':'\n\n';
    const room=(cfg.max||Infinity)-chars(start+end+join+join).length;
    const pieces=chars(body);
    let copy=body;
    if(pieces.length>room) {
      // Prefer complete sentences. Mark any remaining fragment as truncated.
      const short=pieces.slice(0,room-1).join('');
      const boundary=short.match(/^(.+[.!?])\s/u);
      copy=boundary?boundary[1]:short.replace(/\s+\S*$/,'')+'…';
    }
    if(!title && copy.length>180) {
      const spaced=copy.replace(/([.!?]) +/g,'$1\n\n');
      if(chars(spaced).length<=room) copy=spaced;
    }
    return [label,[start,copy,end].filter(Boolean).join(join)];
  });
}
if(typeof module!=='undefined') module.exports={networks,analyze,rewrites,chars};
