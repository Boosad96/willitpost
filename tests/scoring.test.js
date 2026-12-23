const test=require('node:test');
const assert=require('node:assert/strict');
const {networks,analyze,rewrites,chars}=require('../public/engine');
test('empty input produces no score or rewrites',()=>{
  assert.equal(analyze('   ','x').score,null);
  assert.deepEqual(rewrites('','x'),[]);
});
test('visible emoji, line breaks and character count',()=>{
  const {size,emojis,breaks}=analyze('👨‍👩‍👧‍👦🇮🇳\n\n👍🏽','threads');
  assert.deepEqual([size,emojis,breaks],[5,3,2]);
});
test('individual signals respond to edits',()=>{
  const scores=(s,id='threads')=>analyze(s,id).factors.map(f=>f[1]);
  const a=scores('Hello'),b=scores('How did I save 2 hours in Photoshop?\nI almost gave up but I tried again.\nPlease follow me.');
  for(const i of [0,1,2,3,4,6]) assert.ok(a[i]<b[i]);
  assert.ok(scores('word '.repeat(45))[5]<a[5]);
  assert.equal(scores('a'.repeat(281),'x')[4],0);
  assert.equal(scores('Follow me','youtube')[3],20);
  assert.equal(scores('A guide to roses','youtube')[3],100);
});
for(const [id,cfg] of Object.entries(networks)) {
  test(id+' has bounded scores, fixes, and three distinct rewrites',()=>{
    for(const draft of ['A tiny post.','Please follow me!','My 3 favorite books.\nPlease share this.','🪐'.repeat(890),'This is an example! '.repeat(210)]) {
      const {score,factors}=analyze(draft,id);
      assert.equal(factors.length,7);
      assert.equal(score,Math.round(factors.reduce((total,[,s])=>total+s,0)/7));
      assert.ok(factors.every(([name,value,fix])=>name&&value>=0&&value<=100&&fix));
      const copies=rewrites(draft,id).map(([,text])=>text);
      assert.equal(new Set(copies).size,3);
      for(const text of copies) assert.ok(!cfg.max||chars(text).length<=cfg.max);
    }
  });
}
