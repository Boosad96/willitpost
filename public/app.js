const $=selector=>document.querySelector(selector);
const draft=$('#draft');
let platform=document.body.dataset.start;
let result, timer, toastTimer, check, previous;
let sample=document.body.classList.contains('home');
// Pasting into the untouched example replaces it, even on touch screens.
draft.addEventListener('paste',()=>{if(sample) draft.select()});
const examples={
  threads:'I posted on Threads every day for 30 days.\n\nThe biggest surprise? My most popular post took just 5 minutes to write.\n\nI stopped overthinking and started writing like I talk. ✍️',
  facebook:'Our neighborhood garden just hit a milestone! 🌱\n\nOn Saturday, 14 volunteers planted enough tomatoes for the whole block. What should we grow next?',
  x:'I replaced 3 weekly meetings with a single shared doc.\n\nThe hardest part wasn’t writing the updates. It was trusting people to read them.',
  substack:'Why do we keep saving articles we never read?\n\nI opened my reading list and found 83 essays. This week I’m revisiting just one, with a pencil in hand.',
  instagram:'This photo took 12 tries. 📸\n\nI almost packed up my camera before the light hit the water. Here’s your reminder to wait a little longer.',
  youtube:'What I learned from 30 days of street photography',
  pinterest:'5 small kitchen storage ideas for renters\n\nUse removable hooks and rolling shelves to organize a tiny space without drilling. Save this for moving day!'
};
const hooks=[
  ['The experiment','I tried [habit] for [number] days. Here’s what changed.'],
  ['The confession','I was wrong about [topic]. Here’s why.'],
  ['The trade-off','I gave up [one thing] to get [result]. Was it worth it?'],
  ['The shortcut','How to [achieve a goal] without [common frustration]'],
  ['The lesson','[Number] mistakes I made when I started [activity]'],
  ['The direct ask','Can you help me solve [specific problem]?'],
  ['The surprise','The hardest part of [project] wasn’t [expected challenge].'],
  ['The audience','If you’re struggling with [problem], try this first.']
];
function node(tag,text,parent) {
  const el=document.createElement(tag);
  el.textContent=text;
  parent.append(el);
  return el;
}
function toast(message) {
  clearTimeout(toastTimer);
  ($('#modal').open?$('#modal'):document.body).append($('#toast'));
  $('#toast').textContent=message;
  toastTimer=setTimeout(()=>$('#toast').textContent='',2600);
}
function setDraft(text,isExample=false) {
  if(!sample && draft.value && draft.value!==text) {
    previous=draft.value;
    $('#undo').hidden=false;
  }
  sample=isExample;
  draft.value=text;
  render();
  draft.focus();
  draft.setSelectionRange(0,0);
  draft.scrollTop=0;
}
const assetBase=(document.querySelector('script[src*="app.js"]')?.getAttribute('src')||'app.js').split('app.js')[0];for(const [key,cfg] of Object.entries(networks)) {
  const btn=node('button','',$('#networks'));
  btn.dataset.key=key;
  btn.title=cfg.name;
  btn.setAttribute('aria-label',cfg.name);
  const img=node('img','',btn);
  img.src=assetBase+'icons/'+key+'.svg';
  img.alt='';
  node('span',cfg.name,btn);
  btn.onclick=()=>{
    platform=key;
    if(sample) draft.value=examples[platform];
    render();
  };
}
function snippet(parent,label,content,hook=false) {
  const article=$('#snippet').content.firstElementChild.cloneNode(true);
  article.querySelector('h3').textContent=label;
  article.querySelector('p').textContent=content;
  article.querySelector('.copy').onclick=async()=>{
    try {
      await navigator.clipboard.writeText(content);
      toast('Copied to clipboard');
    } catch {
      const range=document.createRange();
      range.selectNodeContents(article.querySelector('p'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      toast('Text selected. Use your device’s copy command.');
    }
  };
  const use=article.querySelector('.use');
  if(hook) use.firstChild.textContent='Insert hook ';
  use.onclick=()=>{
    $('#modal').close();
    const old=sample?'':draft.value.trim();
    setDraft(hook&&old?content+'\n\n'+old:content);
    if(hook) draft.setSelectionRange(content.indexOf('['),content.indexOf(']')+1);
    draft.scrollIntoView({block:'center'});
  };
  parent.append(article);
}
hooks.forEach(pair=>snippet($('#hooks'),...pair,true));
function showModal(section,title) {
  $('#heading').textContent=title;
  document.querySelectorAll('dialog section').forEach(el=>el.hidden=el.id!==section);
  $('#modal').showModal();
  $('#modal').scrollTop=0;
}
$('#library').onclick=()=>showModal('hooks','Hook library');
$('#premium').onclick=()=>showModal('plan','WillItPost Premium');
$('#info').onclick=()=>showModal('about','How scoring works');
$('#close').onclick=()=>$('#modal').close();
$('#modal').onclick=e=>{
  const {left,right,top,bottom}=$('#modal').getBoundingClientRect();
  if(e.target===$('#modal')&&(e.clientX<left || e.clientX>right || e.clientY<top || e.clientY>bottom)) $('#modal').close();
};
$('#example').onclick=()=>{setDraft(examples[platform],true);draft.select()};
$('#undo').onclick=()=>{
  draft.value=previous;
  sample=false;
  previous=null;
  $('#undo').hidden=true;
  render();
  draft.focus();
};
$('#clear').onclick=()=>setDraft('');
function renderCheck() {
  const {emojis,breaks}=result;
  $('#check').hidden=!check;
  $('#check').textContent=check==='emoji'?
    emojis>3?'Try keeping only the 1–3 emoji that add meaning.':emojis?'Emoji count looks light. Keep essential words in text.':'No emoji. Add one only if it helps the tone.':
    platform==='youtube'?(breaks?'Remove line breaks for a single-line title.':'Good single-line title format.'):
    /\n{3,}/.test(draft.value)?'Remove extra blank lines between paragraphs.':
    draft.value.split('\n').some(p=>p.length>220)?'Break up the longest paragraph so it’s easier to scan.':
    'Spacing looks clear. Keep one idea per paragraph.';
}
for(const id of ['emoji','lines']) $('#'+id).onclick=()=>{check=check===id?null:id;renderCheck()};
function toggleLabel(){
  $('#all').firstChild.textContent=$('#factors details:not([open])')?'Show fixes ':'Hide fixes ';
  $('#all').classList.toggle('expanded',!$('#factors details:not([open])'));
}
$('#all').onclick=()=>{
  const open=!!$('#factors details:not([open])');
  document.querySelectorAll('details').forEach(row=>row.open=open);
  toggleLabel();
};
function render() {
  clearTimeout(timer);
  const cfg=networks[platform];
  for(const btn of $('#networks').children) btn.setAttribute('aria-pressed',btn.dataset.key===platform);
  draft.placeholder=platform==='youtube'?'Paste your YouTube title here…':'Write or paste your '+cfg.name+' post here…';
  result=analyze(draft.value,platform);
  const {score,factors,size,emojis,breaks,words}=result;
  const empty=score===null;
  $('#count').textContent=size.toLocaleString('en-US')+(cfg.max?' / '+cfg.max.toLocaleString('en-US'):' characters');
  $('#count').classList.toggle('warning',!!cfg.max&&size>cfg.max);
  $('#emoji span').textContent=emojis+' emoji';
  $('#lines span').textContent=breaks+' line break'+(breaks===1?'':'s');
  $('#emoji').classList.toggle('warning',emojis>3);
  $('#lines').classList.toggle('warning',/\n{3,}/.test(draft.value)||platform==='youtube'&&breaks>0||draft.value.split('\n').some(p=>p.length>220));
  renderCheck();
  $('#score').textContent=score??'–';
  $('#ring').style.setProperty('--value',(score||0)+'%');
  $('#report').dataset.level=empty?'empty':score>=75?'good':score>=50?'fair':'low';
  $('#rating').textContent=empty?'Waiting for draft':score>=90?'Excellent potential':score>=75?'Strong potential':score>=50?'Good start':'Needs work';
  $('#summary').textContent=empty?'Start typing to see your score.':score>=90?'One last check for accuracy and tone.':score>=75?'A few tweaks could boost your reach.':'Try the fixes below to sharpen your draft.';
  const opened=Array.from($('#factors').children,d=>d.open);
  $('#factors').replaceChildren();
  $('#all').disabled=empty;
  const rows=empty?['First-line hook','Specificity','Emotion & tension','Direct ask','Length fit','Readability','Curiosity gap'].map(name=>[name,0,'Add a draft to see a specific suggestion.']):factors;
  rows.forEach(([name,value,fix],i)=>{
    const row=$('#factor').content.firstElementChild.cloneNode(true);
    row.open=opened[i]&&!empty;
    row.ontoggle=toggleLabel;
    row.querySelector('summary').prepend($('#symbols').children[i].cloneNode(true));
    row.querySelector('span').textContent=name;
    const bar=row.querySelector('.track div');
    bar.style.width=value+'%';
    bar.style.background=value>=75?'var(--green)':value>=50?'#f5b632':'#ff7963';
    row.querySelector('b').textContent=empty?'–':value;
    row.querySelector('p').textContent=fix;
    $('#factors').append(row);
  });
  toggleLabel();
  const writes=$('#rewrites'), tags=$('#tags'), time=$('#timing');
  [writes,tags,time].forEach(el=>el.replaceChildren());
  node('p',empty?'Add a draft to get three rewrites.':'Three honest ways to ask for support. Review any shortened text before posting.',writes);
  rewrites(draft.value,platform).forEach(pair=>snippet(writes,...pair));
  node('h3',cfg.name+' · '+cfg.time,time);
  node('p',cfg.tip,time);
  node('p','Use your audience’s local time. This is a suggested test window. Compare it with your own analytics over several weeks.',time);
  if(words.length) {
    node('h3','Keywords',tags);
    node('p',words.join(' · '),tags);
    const extra=[];
    const topics=[
      [/\b(write|writing|writer|writers)\b/i,'WritingTips'],
      [/\b(threads|creator|creators|posting)\b/i,'ContentCreation'],
      [/\b(recipe|recipes|cook|cooking)\b/i,'HomeCooking'],
      [/\b(freelance|freelancing|freelancer)\b/i,'FreelanceLife'],
      [/\b(garden|gardening|tomatoes)\b/i,'GardenTips'],
      [/\b(photography|photos|camera)\b/i,'Photography'],
      [/\b(storage|organize|organizing)\b/i,'HomeOrganization'],
      [/\b(read|reading|books)\b/i,'ReadingList'],
      [/\b(meetings|productivity|workflow)\b/i,'Productivity']
    ];
    for(const [pattern,tag] of topics) {
      if(pattern.test(draft.value)&&!words.includes(tag.toLowerCase())) extra.push(tag);
    }
    snippet(tags,'Hashtag ideas',[...words,...extra].map(w=>'#'+w).join(' '));
    tags.querySelector('.use').remove();
    node('p',platform==='youtube'?'Use relevant keywords in the title and reserve hashtags for the description.':'Pick the most relevant terms. These suggestions come from your draft, without live trend data.',tags);
  } else node('p','Add a topic to your draft to get keyword ideas.',tags);
}
document.querySelectorAll('[data-panel]').forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll('[data-panel]').forEach(el=>{
    el.setAttribute('aria-pressed',el===btn);
    $('#'+el.dataset.panel).hidden=el!==btn;
  });
});
draft.oninput=()=>{sample=false;clearTimeout(timer);timer=setTimeout(render,100)};
$('#analyze').onclick=()=>{
  render();
  if(result.score===null) {draft.focus();toast('Add a draft first');return}
  const weakest=result.factors.map(f=>f[1]);
  $('#factors').children[weakest.indexOf(Math.min(...weakest))].open=true;
  $('#report').focus({preventScroll:true});
  $('#report').scrollIntoView({block:'nearest'});
  toast('Score: '+result.score+'/100 · Top fix opened');
};
if(sample) draft.value=examples[platform];
render();
