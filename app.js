const regionsEl = document.getElementById('regions');
const contentEl = document.getElementById('content');

let data = null;
let selected = null;

function showNotice(text) {
  const div = document.createElement('div');
  div.className = 'notice';
  div.textContent = text;
  contentEl.replaceChildren(div);
}

function renderRegions() {
  regionsEl.replaceChildren(...data.regions.map(name => {
    const count = data.places.filter(p => p.region === name).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'region';
    btn.setAttribute('aria-pressed', String(name === selected));
    btn.append(name);
    const badge = document.createElement('span');
    badge.className = 'count';
    badge.textContent = count;
    btn.append(badge);
    btn.addEventListener('click', () => select(name));
    return btn;
  }));
}

function renderCards() {
  const places = data.places.filter(p => p.region === selected);
  if (places.length === 0) {
    showNotice(selected + '의 갈 만한 곳은 아직 정리 중이에요.');
    return;
  }
  const list = document.createElement('ul');
  list.className = 'cards';
  for (const p of places) {
    const li = document.createElement('li');
    li.className = 'card';

    const kind = document.createElement('span');
    kind.className = 'kind';
    kind.textContent = p.kind;

    const name = document.createElement('h2');
    name.className = 'name';
    name.textContent = p.name;

    const desc = document.createElement('p');
    desc.className = 'desc';
    desc.textContent = p.desc;

    const src = document.createElement('a');
    src.className = 'source';
    src.href = p.source;
    src.target = '_blank';
    src.rel = 'noopener noreferrer';
    src.textContent = '참고한 곳 보기';

    li.append(kind, name, desc, src);
    list.append(li);
  }
  contentEl.replaceChildren(list);
}

function select(name) {
  selected = name;
  renderRegions();
  renderCards();
}

async function init() {
  try {
    const res = await fetch('data/places.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    data = await res.json();
  } catch (err) {
    showNotice('여행지 데이터를 불러오지 못했어요. 파일을 더블클릭하지 말고, 이 폴더에서 "python -m http.server" 로 연 주소(http://localhost:8000)로 들어와 주세요.');
    return;
  }
  select(data.regions[0]);
}

init();
