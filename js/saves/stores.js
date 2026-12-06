"use strict";
/* ============ where plans live. Every store has list() and get(id); writable ones also create / update / remove ============ */

const GH_CFG = { owner: 'polakosu', repo: '227', branch: 'main', dir: 'plans' };

const ghAuth = {
  KEY: 'fp-gh-token',
  get token() { try { return localStorage.getItem(this.KEY) || ''; } catch (_) { return ''; } },
  set token(v) { try { v ? localStorage.setItem(this.KEY, v.trim()) : localStorage.removeItem(this.KEY); } catch (_) {} },
  get connected() { return !!this.token; }
};

function b64Enc(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(bin);
}

function b64Dec(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}

async function ghReq(path, opt = {}) {
  const headers = { Accept: 'application/vnd.github+json', ...(opt.headers || {}) };
  if (ghAuth.token) headers.Authorization = 'Bearer ' + ghAuth.token;
  if (opt.body) headers['Content-Type'] = 'application/json';
  const r = await fetch(`https://api.github.com/repos/${GH_CFG.owner}/${GH_CFG.repo}/contents/${path}`, {
    ...opt, headers, cache: 'no-store'
  });
  if (r.status === 404) return null;
  if (!r.ok) {
    let msg = 'HTTP ' + r.status;
    try { const j = await r.json(); if (j && j.message) msg = j.message; } catch (_) {}
    throw new Error(msg);
  }
  return r.status === 204 ? {} : r.json();
}

async function ghReadJson(path) {
  const f = await ghReq(`${path}?ref=${encodeURIComponent(GH_CFG.branch)}`);
  if (!f) return null;
  const text = f.content ? b64Dec(f.content) : await (await fetch(f.download_url, { cache: 'no-store' })).text();
  return { sha: f.sha, data: JSON.parse(text) };
}

async function ghWriteJson(path, obj, message, sha) {
  if (!ghAuth.connected) throw new Error('Connect a GitHub token first');
  const body = { message, content: b64Enc(JSON.stringify(obj, null, 2) + '\n'), branch: GH_CFG.branch };
  if (sha) body.sha = sha;
  return ghReq(path, { method: 'PUT', body: JSON.stringify(body) });
}

async function ghDelete(path, message, sha) {
  if (!ghAuth.connected) throw new Error('Connect a GitHub token first');
  return ghReq(path, { method: 'DELETE', body: JSON.stringify({ message, sha, branch: GH_CFG.branch }) });
}

function slugId(name, existingIds) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'plan';
  let id = base, n = 2;
  while (existingIds.has(id)) id = `${base}-${n++}`;
  return id;
}

/* plans/*.json in polakosu/227: instant read/write via GitHub API, with Pages fallback if unauthenticated */
const githubStore = {
  indexPath: `${GH_CFG.dir}/index.json`,
  planPath: id => `${GH_CFG.dir}/${encodeURIComponent(id)}.json`,

  async verifyToken(token) {
    const r = await fetch(`https://api.github.com/repos/${GH_CFG.owner}/${GH_CFG.repo}`, {
      headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token.trim() },
      cache: 'no-store'
    });
    if (!r.ok) throw new Error('Token rejected (HTTP ' + r.status + ')');
    const repo = await r.json();
    if (!repo.permissions || !repo.permissions.push) {
      throw new Error('Token needs Contents: Read and write permission on ' + GH_CFG.repo);
    }
  },

  async list() {
    try {
      const f = await ghReadJson(this.indexPath);
      const list = f ? f.data : [];
      return list.slice().sort((a, b) => (b.updated || 0) - (a.updated || 0));
    } catch (err) {
      if (ghAuth.connected) throw err;
      // Fallback to GitHub Pages static file if unauthenticated API hits rate limit
      const r = await fetch(`${GH_CFG.dir}/index.json`, { cache: 'no-cache' });
      if (!r.ok) throw err;
      return r.json();
    }
  },

  async get(id) {
    const list = await this.list();
    const p = list.find(q => q.id === id);
    if (!p) return null;
    try {
      const f = await ghReadJson(this.planPath(id));
      if (!f) return null;
      return { ...p, data: f.data };
    } catch (err) {
      if (ghAuth.connected) throw err;
      const r = await fetch(`${GH_CFG.dir}/${encodeURIComponent(id)}.json`, { cache: 'no-cache' });
      if (!r.ok) throw err;
      return { ...p, data: await r.json() };
    }
  },

  async create(name, data) {
    const idx = await ghReadJson(this.indexPath);
    const list = idx ? idx.data : [];
    const id = slugId(name, new Set(list.map(x => x.id)));
    const entry = { id, name, updated: Math.floor(Date.now() / 1000) };
    await ghWriteJson(this.planPath(id), data, `Add plan: ${name}`);
    await ghWriteJson(this.indexPath, [entry, ...list], `Update index: add ${name}`, idx && idx.sha);
    return { ...entry, data };
  },

  async update(id, patch) {
    if (patch.data !== undefined) {
      const cur = await ghReadJson(this.planPath(id));
      await ghWriteJson(this.planPath(id), patch.data, `Update plan: ${id}`, cur && cur.sha);
    }
    const idx = await ghReadJson(this.indexPath);
    if (!idx) throw new Error('plans/index.json not found');
    const item = idx.data.find(x => x.id === id);
    if (!item) throw new Error('This save no longer exists');
    if (patch.name) item.name = patch.name;
    item.updated = Math.floor(Date.now() / 1000);
    await ghWriteJson(this.indexPath, idx.data, `Update index: ${item.name}`, idx.sha);
  },

  async remove(id) {
    const cur = await ghReadJson(this.planPath(id));
    if (cur) await ghDelete(this.planPath(id), `Delete plan: ${id}`, cur.sha);
    const idx = await ghReadJson(this.indexPath);
    if (!idx) return;
    const next = idx.data.filter(x => x.id !== id);
    await ghWriteJson(this.indexPath, next, `Update index: remove ${id}`, idx.sha);
  }
};

// Keep alias so js/saves/links.js (?plan=<id>) continues working unchanged
const builtinStore = githubStore;

/* this browser only (same storage key as before, so older saves still show up) */
const localStore = {
  KEY: 'fp-pages-saves',
  read() { let v = null; try { v = JSON.parse(localStorage.getItem(this.KEY)); } catch (_) {} return v && v.saves ? v : { saves: {}, gone: [] }; },
  write(v) { localStorage.setItem(this.KEY, JSON.stringify(v)); },
  async list() { return Object.values(this.read().saves).map(({ data, ...s }) => s).sort((a, b) => b.updated - a.updated); },
  async get(id) { return this.read().saves[id] || null; },
  async create(name, data) {
    const v = this.read(), id = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join(''), now = Math.floor(Date.now() / 1000);
    v.saves[id] = { id, name, created: now, updated: now, data }; this.write(v); return v.saves[id];
  },
  async update(id, patch) { const v = this.read(); if (!v.saves[id]) throw new Error('This save no longer exists'); Object.assign(v.saves[id], patch, { updated: Math.floor(Date.now() / 1000) }); this.write(v); },
  async remove(id) { const v = this.read(); delete v.saves[id]; this.write(v); }
};
