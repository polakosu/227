"use strict";
/* ============ saves window ============ */
const curPlan = { // id of the plan you last loaded or saved
  get id() { try { return localStorage.getItem('fp-cur-save'); } catch (_) { return null; } },
  set id(v) { try { v ? localStorage.setItem('fp-cur-save', v) : localStorage.removeItem('fp-cur-save'); } catch (_) {} }
};

(function () {
  const bg = $('#sv-bg'), L = $('#sv-list'), nameIn = $('#sv-name'), addBtn = $('#sv-add');
  const when = t => new Date(t * 1000).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  const GROUPS = [
    { title: 'GitHub (synced across devices)', store: githubStore, edit: () => ghAuth.connected, empty: 'No synced plans yet.' },
    { title: 'This browser only', store: localStore, edit: () => true, empty: 'No local saves.' }
  ];

  async function copyLink(url) {
    try { await navigator.clipboard.writeText(url); toast('Link copied'); }
    catch (_) { prompt('Copy this link', url); }
  }

  const ACTIONS = {
    async load(g, s) {
      const p = await g.store.get(s.id);
      if (!p) throw new Error('This plan no longer exists');
      applyLayout(p.data); curPlan.id = s.id; toast('Loaded "' + s.name + '"');
    },
    async link(g, s) {
      if (g.store === githubStore) return copyLink(builtinLink(s.id));
      const p = await g.store.get(s.id);
      if (!p) throw new Error('This plan no longer exists');
      return copyLink(await packedLink(p.name, p.data));
    },
    async over(g, s) {
      const msg = g.store === githubStore
        ? 'Overwrite "' + s.name + '" on GitHub with the current layout?'
        : 'Overwrite "' + s.name + '" with the current layout? Links you already sent keep the old version.';
      if (!confirm(msg)) return;
      await g.store.update(s.id, { data: layoutState() });
      curPlan.id = s.id; toast('Saved');
    },
    async ren(g, s) {
      const n = (prompt('New name', s.name) || '').trim().slice(0, 80);
      if (n) await g.store.update(s.id, { name: n });
    },
    async del(g, s) {
      if (!confirm('Delete "' + s.name + '"? This can\'t be undone.')) return;
      await g.store.remove(s.id);
      if (curPlan.id === s.id) curPlan.id = null;
    }
  };

  function row(g, s) {
    const canEdit = typeof g.edit === 'function' ? g.edit() : g.edit;
    const d = document.createElement('div'); d.className = 'sv-row' + (s.id === curPlan.id ? ' cur' : '');
    const b = [['load', 'Load', 'on'], ['link', 'Copy link', '']];
    if (canEdit) b.push(['over', 'Overwrite', ''], ['ren', 'Rename', ''], ['del', 'Delete', 'danger']);
    d.innerHTML = '<div class="nm">' + esc(s.name) + (s.updated ? '<small>Updated ' + esc(when(s.updated)) + '</small>' : '') + '</div>'
      + b.map(([a, t, c]) => `<button data-a="${a}" class="${c}">${t}</button>`).join('');
    d.onclick = async e => {
      const btn = e.target.closest('button[data-a]');
      if (!btn) return;
      const a = btn.dataset.a;
      btn.disabled = true;
      try { await ACTIONS[a](g, s); } catch (err) { alert('Could not do that: ' + err.message); }
      finally { btn.disabled = false; }
      refresh();
    };
    return d;
  }

  function authBar() {
    const bar = document.createElement('div');
    bar.className = 'sv-row';
    if (ghAuth.connected) {
      bar.innerHTML = '<div class="nm">GitHub sync connected<small>Saves go directly to ' + esc(GH_CFG.owner + '/' + GH_CFG.repo) + '</small></div>'
        + '<button id="gh-disc">Disconnect</button>';
      bar.querySelector('#gh-disc').onclick = () => {
        if (!confirm('Disconnect GitHub token from this browser?')) return;
        ghAuth.token = ''; toast('Disconnected'); refresh();
      };
    } else {
      bar.innerHTML = '<div class="nm">GitHub sync not connected<small>Paste a fine-grained PAT for ' + esc(GH_CFG.owner + '/' + GH_CFG.repo) + ' to save across devices.</small></div>'
        + '<button id="gh-conn" class="on">Connect GitHub</button>';
      bar.querySelector('#gh-conn').onclick = async () => {
        const tok = (prompt('Paste your GitHub fine-grained token (Contents: Read & write on ' + GH_CFG.repo + ')') || '').trim();
        if (!tok) return;
        try {
          await githubStore.verifyToken(tok);
          ghAuth.token = tok; toast('GitHub connected'); refresh();
        } catch (err) { alert('Could not connect: ' + err.message); }
      };
    }
    return bar;
  }

  let run = 0;
  async function refresh() {
    addBtn.textContent = ghAuth.connected ? 'Save to GitHub' : 'Save locally';
    const me = ++run, lists = await Promise.all(GROUPS.map(g => g.store.list().catch(err => err)));
    if (me !== run) return; // a newer refresh is on its way
    L.innerHTML = '';
    L.appendChild(authBar());
    let cur = '';
    GROUPS.forEach((g, k) => {
      const l = lists[k];
      L.insertAdjacentHTML('beforeend', '<h3>' + g.title + '</h3>');
      if (l instanceof Error) L.insertAdjacentHTML('beforeend', '<div class="msg bad">Can\'t load these: ' + esc(l.message) + '</div>');
      else if (!l.length) L.insertAdjacentHTML('beforeend', '<div class="sv-none">' + g.empty + '</div>');
      else l.forEach(s => { if (s.id === curPlan.id) cur = s.name; L.appendChild(row(g, s)); });
    });
    $('#sv-cur').textContent = cur ? '— current: ' + cur : '';
  }

  $('#b-saves').onclick = () => { bg.classList.add('show'); refresh(); };
  $('#sv-x').onclick = () => bg.classList.remove('show');
  bg.onclick = e => { if (e.target === bg) bg.classList.remove('show'); };
  addBtn.onclick = async () => {
    const n = nameIn.value.trim() || ('Plan ' + new Date().toLocaleString());
    const store = ghAuth.connected ? githubStore : localStore;
    addBtn.disabled = true; addBtn.textContent = 'Saving…';
    try {
      const s = await store.create(n, layoutState());
      curPlan.id = s.id; nameIn.value = '';
      toast(ghAuth.connected ? 'Saved "' + n + '" to GitHub' : 'Saved "' + n + '" locally');
    } catch (err) { alert('Not saved: ' + err.message); }
    finally { addBtn.disabled = false; }
    refresh();
  };
  nameIn.onkeydown = e => { if (e.key === 'Enter') addBtn.click(); };
})();
