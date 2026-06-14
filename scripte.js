// ── DATA — images from Picsum (stable, no key needed) ──
const IMAGES = [
  // nature
  { id:10,  title:'Vue aérienne forêt & lac', cat:'nature',  w:800, h:600 },
  { id:15,  title:'Rivière en forêt',         cat:'nature',  w:800, h:1000 },
  { id:29,  title:'Montagne enneigée',        cat:'nature',  w:800, h:600 },
  { id:37,  title:'Arbres au bord du rivage', cat:'nature',  w:800, h:700 },
  { id:628, title:'Lac au coucher du soleil', cat:'nature',  w:800, h:550 },
  // architecture
  { id:164, title:'Canal de Venise',        cat:'architecture', w:800, h:600 },
  { id:318, title:'Tour en verre moderne',  cat:'architecture', w:800, h:1000 },
  { id:342, title:'Ruelle historique',      cat:'architecture', w:800, h:600 },
  { id:197, title:'Voies ferrées en forêt', cat:'architecture', w:800, h:700 },
  // animaux
  { id:237, title:'Chiot adorable',    cat:'animaux',      w:800, h:600 },
  { id:200, title:'Veau près du lac',  cat:'animaux',      w:800, h:600 },
  { id:219, title:'Léopard sur piste', cat:'animaux',      w:800, h:800 },
  // voyage
  { id:396, title:'Couloir de métro',    cat:'voyage',       w:800, h:550 },
  { id:400, title:'Marché coloré',       cat:'voyage',       w:800, h:700 },
  { id:338, title:'Silhouette sur plage',cat:'voyage',       w:800, h:600 },
  { id:350, title:'Côte sauvage',        cat:'voyage',       w:800, h:500 },
];

function imgSrc(id, w=800, h=600) {
  return `https://picsum.photos/id/${id}/${w}/${h}`;
}

// ── FAVORITES ──
let favorites = JSON.parse(localStorage.getItem('task1_favorites') || '[]');

function toggleFavorite(id) {
  const index = favorites.indexOf(id);
  if (index > -1) favorites.splice(index, 1);
  else favorites.push(id);
  localStorage.setItem('task1_favorites', JSON.stringify(favorites));
  renderFavorites();
  if (currentCat === 'favoris') filterGallery();
}

// ── BUILD CARDS ──
const gallery = document.getElementById('gallery');
const emptyEl = document.getElementById('empty');

IMAGES.forEach((img, i) => {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.cat = img.cat;
  card.dataset.index = i;
  card.innerHTML = `
    <button class="card-fav-icon" title="Favoris" aria-label="Ajouter aux favoris">♡</button>
    <img src="${imgSrc(img.id, img.w, img.h)}" alt="${img.title}" loading="lazy"/>
    <div class="card-overlay">
      <div>
        <div class="card-cat">${img.cat}</div>
        <div class="card-label">${img.title}</div>
      </div>
    </div>
  `;
  card.querySelector('.card-fav-icon').addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFavorite(img.id);
  });
  card.addEventListener('click', () => openLightbox(i));
  
  // 3D Tilt Effect
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const rotateX = ((e.clientY - rect.top - rect.height/2) / (rect.height/2)) * -8;
    const rotateY = ((e.clientX - rect.left - rect.width/2) / (rect.width/2)) * 8;
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
  });

  gallery.appendChild(card);
});

// ── FILTER & SEARCH ──
let currentCat = 'all';
let searchTerm = '';

const searchBar = document.getElementById('search-bar');
if (searchBar) {
  searchBar.addEventListener('input', (e) => {
    searchTerm = e.target.value.toLowerCase();
    filterGallery();
  });
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelector('.filter-btn.active').classList.remove('active');
    btn.classList.add('active');
    currentCat = btn.dataset.cat;
    filterGallery();
  });
});

function filterGallery() {
  let visible = 0;
  document.querySelectorAll('.card').forEach(card => {
    const i = parseInt(card.dataset.index);
    const imgId = IMAGES[i].id;
    let isCat = false;
    if (currentCat === 'all') isCat = true;
    else if (currentCat === 'favoris') isCat = favorites.includes(imgId);
    else isCat = card.dataset.cat === currentCat;
    
    const title = card.querySelector('.card-label').textContent.toLowerCase();
    const isSearch = title.includes(searchTerm);
    const show = isCat && isSearch;
    
    if (show) {
      card.classList.remove('hidden', 'animate-in');
      void card.offsetWidth; // trigger reflow
      card.style.animationDelay = `${visible * 0.05}s`;
      card.classList.add('animate-in');
      visible++;
    } else {
      card.classList.add('hidden');
      card.classList.remove('animate-in');
    }
  });
  emptyEl.style.display = visible === 0 ? 'block' : 'none';
}

// Initial animation on load
filterGallery();

function renderFavorites() {
  document.querySelectorAll('.card').forEach(card => {
    const id = IMAGES[card.dataset.index].id;
    const icon = card.querySelector('.card-fav-icon');
    if (icon) {
      if (favorites.includes(id)) {
        icon.classList.add('is-fav');
        icon.textContent = '♥';
      } else {
        icon.classList.remove('is-fav');
        icon.textContent = '♡';
      }
    }
  });
  updateLbFavIcon();
}

// ── LIGHTBOX ──
const lb       = document.getElementById('lightbox');
const lbImg    = document.getElementById('lb-img');
const lbTitle  = document.getElementById('lb-title');
const lbCat    = document.getElementById('lb-cat');
const lbCounter= document.getElementById('lb-counter');

let currentIndex = 0;
let filteredIndexes = [];

function getFiltered() {
  return IMAGES
    .map((img, i) => ({ img, i }))
    .filter(({ img }) => {
      let isCat = false;
      if (currentCat === 'all') isCat = true;
      else if (currentCat === 'favoris') isCat = favorites.includes(img.id);
      else isCat = img.cat === currentCat;
      const isSearch = img.title.toLowerCase().includes(searchTerm);
      return isCat && isSearch;
    });
}

function openLightbox(globalIndex) {
  filteredIndexes = getFiltered();
  currentIndex = filteredIndexes.findIndex(({ i }) => i === globalIndex);
  if (currentIndex === -1) currentIndex = 0;
  showSlide(currentIndex);
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lb.classList.remove('open');
  document.body.style.overflow = '';
}

const lbDownload = document.getElementById('lb-download');

function showSlide(pos) {
  const filtered = getFiltered();
  if (filtered.length === 0) return;
  const { img } = filtered[pos];
  lbImg.style.opacity = 0;
  setTimeout(() => {
    const src = imgSrc(img.id, img.w, img.h);
    lbImg.src = src;
    lbImg.alt = img.title;
    lbTitle.textContent = img.title;
    lbCat.textContent   = img.cat;
    lbCounter.textContent = `${pos + 1} / ${filtered.length}`;
    if (lbDownload) lbDownload.href = src;
    updateLbFavIcon();
    lbImg.style.opacity = 1;
  }, 150);
  currentIndex = pos;
}

const lbFav = document.getElementById('lb-fav');
const lbPlay = document.getElementById('lb-play');
let slideshowInterval = null;

function updateLbFavIcon() {
  if (!lbFav) return;
  const filtered = getFiltered();
  if (filtered.length === 0) return;
  const id = filtered[currentIndex].img.id;
  if (favorites.includes(id)) {
    lbFav.classList.add('is-fav');
    lbFav.textContent = '♥';
  } else {
    lbFav.classList.remove('is-fav');
    lbFav.textContent = '♡';
  }
}

if (lbFav) {
  lbFav.addEventListener('click', () => {
    const filtered = getFiltered();
    if (filtered.length > 0) {
      toggleFavorite(filtered[currentIndex].img.id);
    }
  });
}

function stopSlideshow() {
  clearInterval(slideshowInterval);
  slideshowInterval = null;
  if (lbPlay) {
    lbPlay.classList.remove('playing');
    lbPlay.textContent = '▶';
  }
}

function toggleSlideshow() {
  if (slideshowInterval) {
    stopSlideshow();
  } else {
    if (lbPlay) {
      lbPlay.classList.add('playing');
      lbPlay.textContent = '⏸';
    }
    slideshowInterval = setInterval(() => {
      const len = getFiltered().length;
      showSlide((currentIndex + 1) % len);
    }, 3000);
  }
}

if (lbPlay) lbPlay.addEventListener('click', toggleSlideshow);

document.getElementById('lb-close').addEventListener('click', () => { stopSlideshow(); closeLightbox(); });
document.getElementById('lb-prev').addEventListener('click', () => {
  stopSlideshow();
  const len = getFiltered().length;
  showSlide((currentIndex - 1 + len) % len);
});
document.getElementById('lb-next').addEventListener('click', () => {
  stopSlideshow();
  const len = getFiltered().length;
  showSlide((currentIndex + 1) % len);
});

lb.addEventListener('click', e => { if (e.target === lb) { stopSlideshow(); closeLightbox(); } });

// Keyboard
document.addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  const len = getFiltered().length;
  if (e.key === 'ArrowRight') { stopSlideshow(); showSlide((currentIndex + 1) % len); }
  if (e.key === 'ArrowLeft')  { stopSlideshow(); showSlide((currentIndex - 1 + len) % len); }
  if (e.key === 'Escape')     { stopSlideshow(); closeLightbox(); }
});

renderFavorites();
