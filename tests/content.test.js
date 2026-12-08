import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {profile,projects,zones,experience,metrics,evaluationSteps} from '../src/content.js';
import {landing,resume,projectPage,credits,handbook} from '../src/render.js';

test('published build dependencies use the public npm registry',()=>{
  const lock=JSON.parse(readFileSync('package-lock.json','utf8'));
  for(const pkg of Object.values(lock.packages))if(pkg.resolved)assert.equal(new URL(pkg.resolved).hostname,'registry.npmjs.org');
});

test('one shared public content model covers the world, resume and project archive',()=>{
  assert.equal(zones.length,7);
  assert.equal(experience.length,2);
  assert.equal(projects.length,8);
  assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
  for(const p of projects){assert.ok(p.summary&&p.responsibility&&p.outcome);assert.ok(projectPage(p.id).includes(p.title));assert.ok(resume().includes(p.title));}
  assert.equal(projects.filter(p=>p.category==='SIDE QUEST').length,3);
});
test('evaluation sequence is explicit and does not invent a custom platform',()=>{
  assert.deepEqual(evaluationSteps.map(s=>s[0]),['Dataset','Agent Run','DeepEval','Badcase','Regression Gate','Gray Release']);
  const all=[landing(),resume(),credits(),...projects.map(p=>projectPage(p.id))].join('');
  assert.doesNotMatch(all,/nodesk-trace|Ragas|Langfuse|tel:|\b1[3-9]\d{9}\b/i);
  assert.match(projectPage('v5-ai-native'),/试点/);
  assert.match(projectPage('automatic-audit'),/已落地/);
});
test('resume is complete HTML without relying on client-side rendering',()=>{
  const html=resume();
  for(const id of ['about','desktop','projects','capabilities','evidence','experience','contact'])assert.ok(html.includes(`id="${id}"`));
  for(const company of ['字节跳动','NodeskAI'])assert.ok(html.includes(company));
  for(const m of metrics)assert.ok(html.includes(m.value));
  assert.ok(html.includes(profile.email)&&html.includes(profile.pdf));
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
});
test('evidence exists and personal side projects link to their verified public repositories',()=>{
  for(const p of projects){for(const [url,alt] of p.images){assert.ok(existsSync(resolve('.'+url)),url);assert.ok(alt.length>3);}}
  assert.ok(projects.find(p=>p.id==='fitme').repo.endsWith('/fitme'));
  assert.ok(projects.find(p=>p.id==='jianghu').repo.endsWith('/jianghu-verdict'));
  assert.ok(projects.find(p=>p.id==='future-home').repo.endsWith('/future-home-villa'));
});
test('landing keeps independent 2D entry, world controls and fallback',()=>{
  const html=landing();
  for(const id of ['enter-world','world-canvas','world-fallback','garage-open','map-toggle','reset-car','sound-toggle','quality','interact'])assert.ok(html.includes(`id="${id}"`));
  assert.match(html,/<noscript>/);
  assert.match(html,/30 秒看懂我/);
  assert.match(html,/data-control="ArrowUp"/);
  assert.match(html,/音乐 关/);
  assert.match(html,/SHIFT 加速/);
  assert.match(html,/小车当前位置/);
});
test('handbook publishes every board and stays readable without client-side rendering',()=>{
  const html=handbook();
  assert.equal((html.match(/id="ch-\d"/g)||[]).length,5);
  const boards=[...html.matchAll(/assets\/handbook\/([\w-]+)\.svg/g)].map(m=>m[1]);
  assert.equal(boards.length,16);
  assert.equal(new Set(boards).size,16);
  for(const id of boards)assert.ok(existsSync(resolve(`assets/handbook/${id}.svg`)),id);
  for(const n of ['ch-1','ch-2','ch-3','ch-4','ch-5'])assert.ok(html.includes(`id="${n}"`),n);
  assert.match(html,/assets\/handbook\/cover\.jpg/);
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.ok(!/wvixbzgc0u7|feishu\.cn/.test(html));
});
test('handbook is reachable from the landing page, nav and resume',()=>{
  for(const html of [landing(),resume(),projectPage('agent-evaluation')])assert.match(html,/href="\/handbook\/"/);
});

test('built routes are static and the /resume alias is identical',()=>{
  const direct=readFileSync('dist/resume.html','utf8');
  assert.equal(direct,readFileSync('dist/resume/index.html','utf8'));
  assert.equal(readFileSync('dist/handbook.html','utf8'),readFileSync('dist/handbook/index.html','utf8'));
  assert.ok(!readFileSync('dist/handbook.html','utf8').includes('<!--PAGE-->'));
  for(const p of projects){const html=readFileSync(`dist/projects/${p.id}.html`,'utf8');assert.ok(html.includes(p.title));assert.ok(!html.includes('<!--PAGE-->'));}
  assert.ok(!readFileSync('dist/index.html','utf8').includes('<!--PAGE-->'));
});
