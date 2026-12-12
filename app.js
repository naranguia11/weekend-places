const regionsEl = document.getElementById('regions');
const contentEl = document.getElementById('content');
const indoorBtn = document.getElementById('indoor-toggle');

let data = null;
let selected = null;
let indoorOnly = false;

// 고른 지역의 장소. '실내만'이 켜져 있으면 indoor 가 true 인 곳만.
function visiblePlaces(region) {
  return data.places.filter(p => p.region === region && (!indoorOnly || p.indoor === true));
}

function showNotice(text) {
  const div = document.createElement('div');
  div.className = 'notice';
  div.textContent = text;
  contentEl.replaceChildren(div);
}

function renderRegions() {
  regionsEl.replaceChildren(...data.regions.map(name => {
    const count = visiblePlaces(name).length;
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
  if (!data.places.some(p => p.region === selected)) {
    showNotice(selected + '의 갈 만한 곳은 아직 정리 중이에요.');
    return;
  }
  const places = visiblePlaces(selected);
  if (places.length === 0) {
    showNotice(selected + '에는 비 오는 날 갈 만한 실내 장소가 아직 없어요.');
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

    if (p.image) {
      const fig = document.createElement('figure');
      fig.className = 'photo';

      const img = document.createElement('img');
      img.src = p.image;
      img.alt = p.name + ' 임시 그림';
      img.loading = 'lazy';
      // 이미지를 못 불러오면 사진 영역만 없애서 카드가 깨지지 않게 한다.
      img.addEventListener('error', () => fig.remove());

      const cap = document.createElement('figcaption');
      cap.textContent = '출처: 직접 그린 임시 그림';

      fig.append(img, cap);
      li.prepend(fig);
    }

    list.append(li);
  }
  contentEl.replaceChildren(list);
}

function select(name) {
  selected = name;
  renderRegions();
  renderCards();
}

indoorBtn.addEventListener('click', () => {
  if (!data) return;
  indoorOnly = !indoorOnly;
  indoorBtn.setAttribute('aria-pressed', String(indoorOnly));
  renderRegions();
  renderCards();
});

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
