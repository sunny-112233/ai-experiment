import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {PGlite} from '@electric-sql/pglite';import {PostgresDatabase} from '../lib/runtime/postgres.ts';import {env} from '../lib/runtime/vercel.ts';import {POST as materials} from '../app/api/materials/route.ts';import {POST as experiment} from '../app/api/experiment/route.ts';import {GET as adminPage} from '../app/researcher/materials/route.ts';import {editablePackage,validatePackage} from '../lib/material-versions.ts';
const pg=new PGlite();await pg.exec(fs.readFileSync('drizzle-postgres/0000_initial.sql','utf8'));let queue=Promise.resolve();async function connect(){let release;const old=queue;queue=new Promise(r=>release=r);await old;return {query:async(s,a)=>{if(!a&&/;\s*\S/.test(s)){await pg.exec(s);return {rows:[]}}return pg.query(s,a)},release}}const pool={connect,async query(s,a){const c=await connect();try{return await c.query(s,a)}finally{c.release()}}};Object.defineProperty(env,'DB',{value:new PostgresDatabase(pool)});Object.defineProperty(env,'ADMIN_TOKEN',{value:'test-only-token'});Object.defineProperty(env,'BUCKET',{value:undefined});
const call=async(api,b)=>{const r=await api(new Request('https://test.local/api/test',{method:'POST',headers:{Origin:'https://test.local','Content-Type':'application/json'},body:JSON.stringify(b)}));assert.equal(r.status,200,await r.clone().text());return r.json()};const admin={admin_token:'test-only-token'};

const DB=env.DB;
const loaded=await call(materials,{...admin,action:'load'}),draft=editablePackage(loaded.draft);draft.taskScalePoints=6;
const catalog=JSON.parse(fs.readFileSync('lib/training-dialogues.json'));for(const set of [draft.materials,...Object.values(draft.studies)])for(const key of ['basicA','basicB'])set[key].trainingDialogue=catalog[key];
await call(materials,{...admin,action:'save',revision:0,package:draft});await call(materials,{...admin,action:'publish',revision:1});
async function recruit(group){const r=await call(experiment,{...admin,action:'recruitment-load'});await call(experiment,{...admin,action:'recruitment-save',enabled:[group],revision:r.revision})}
async function participant(){const s=await call(experiment,{action:'create'});await call(experiment,{...s,action:'consent'});await call(experiment,{...s,action:'training',duration_ms:10000});return s}
const reject=async(b,status)=>{const r=await experiment(new Request('https://test.local/api/test',{method:'POST',headers:{Origin:'https://test.local','Content-Type':'application/json'},body:JSON.stringify(b)}));assert.equal(r.status,status,await r.text())};
await recruit('s1-basicA');const s=await participant(),other=await participant(),r=await call(experiment,{...s,action:'resume'}),tasks=r.materials[r.participant.material_key].tasks;
const first=tasks[0].task_id,second=tasks[1].task_id;
await reject({...s,action:'begin',task_id:tasks[2].task_id},400);
const started=await call(experiment,{...s,action:'begin',task_id:first});
const b={...s,action:'answer',task_id:first,adoption_score:2,timeout:false,response_time_ms:1234,task_presented_at:new Date().toISOString(),advice_fully_visible_at:null,client_submitted_at:new Date().toISOString()};
const saved=(await call(experiment,b)).answer;
const review=await call(experiment,{...s,action:'begin',task_id:first});assert.equal(review.started_ms,started.started_ms);assert.equal(review.answer.adoption_score,2);
const frontier=await call(experiment,{...s,action:'begin',task_id:second});
const revised=(await call(experiment,{...s,action:'revise',task_id:first,adoption_score:5,expected_saved_at:saved.server_saved_at})).answer;
assert.equal(revised.adoption_score,5);assert.equal(revised.response_time_ms,1234);assert.equal(revised.task_presented_at,saved.task_presented_at);assert.equal(revised.server_elapsed_ms,saved.server_elapsed_ms);
assert.equal((await call(experiment,{...s,action:'revise',task_id:first,adoption_score:5,expected_saved_at:saved.server_saved_at})).answer.adoption_score,5,'retry idempotence');
await reject({...s,action:'revise',task_id:first,adoption_score:3,expected_saved_at:saved.server_saved_at},409);
await reject({...s,action:'revise',task_id:first,adoption_score:7,expected_saved_at:revised.server_saved_at},400);
await reject({...other,action:'revise',task_id:first,adoption_score:1,expected_saved_at:revised.server_saved_at},409);
assert.equal((await call(experiment,{...s,action:'begin',task_id:second})).started_ms,frontier.started_ms);
assert.equal((await call(experiment,{...s,action:'resume'})).answers.length,1);
await DB.prepare("UPDATE participants SET completion_status='quiz' WHERE participant_id=?").bind(s.participant_id).run();
await reject({...s,action:'revise',task_id:first,adoption_score:4,expected_saved_at:revised.server_saved_at},409);
// High-pressure group uses the same immutable start on review; expiry cannot be bypassed.
const rec=await call(experiment,{...admin,action:'recruitment-load'});const high=rec.groups.find(g=>g.pressure==='high');assert(high);await recruit(high.id);
const timed=await participant(),tr=await call(experiment,{...timed,action:'resume'}),tt=tr.materials[tr.participant.material_key].tasks[0].task_id;
const ts=await call(experiment,{...timed,action:'begin',task_id:tt});
const ta=(await call(experiment,{...b,...timed,task_id:tt})).answer;
await DB.prepare('UPDATE task_starts SET started_ms=? WHERE participant_id=? AND task_id=?').bind(Date.now()-120000,timed.participant_id,tt).run();
assert.equal((await call(experiment,{...timed,action:'begin',task_id:tt})).remaining_ms,0);
await reject({...timed,action:'revise',task_id:tt,adoption_score:6,expected_saved_at:ta.server_saved_at},409);
assert.equal((await call(experiment,{...timed,action:'resume'})).answers[0].adoption_score,2);
for(const [stage,name] of [['task','navigation14'],['training','training15']]){const preview=await call(materials,{...admin,action:'preview',package:draft,study:1,version:'A',material:'basicA',stage});new vm.Script(preview.html.match(/<script>([\s\S]*?)<\/script>/)[1]);fs.writeFileSync('../training-preview/dist/'+name+'.html',preview.html);assert(preview.html.includes('id="previousTask"'));assert(preview.html.indexOf('id="trainingPause"')<preview.html.indexOf('id="trainingFeed"'));assert(!preview.html.includes('stepTrainingPlayback,2600'));assert(preview.html.includes('stepTrainingPlayback,4000'))}
await pg.close();console.log('PASS back navigation: saved answers, revision, idempotence, stale-tab conflict, participant isolation, stage/scale bounds, original timing, immutable timed deadline, and real sandbox templates.');
