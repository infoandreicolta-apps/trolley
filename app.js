(() => {
  'use strict';

  const DEFAULT_CATEGORIES = [
    { name: 'Fruit & Veg', color: '#2FA84F' },
    { name: 'Bakery', color: '#A0703C' },
    { name: 'Dairy & Eggs', color: '#2E7BE0' },
    { name: 'Tins & Jars', color: '#C4682F' },
    { name: 'Pasta', color: '#E0A21B' },
    { name: 'Condiments & Oils', color: '#B08A14' },
    { name: 'Tea & Coffee', color: '#7A4E2D' },
    { name: 'Chilled & Deli', color: '#D0509A' },
    { name: 'Meat & Fish', color: '#DF5650' },
    { name: 'Snacks', color: '#8B58D4' },
    { name: 'Household', color: '#1E9FAE' },
  ];
  const EXTRA_COLORS = ['#E07A3D', '#3D8B7A', '#C44B4B', '#5B6BC7', '#7A8B3D', '#C45B8A', '#3A7CA5', '#8A6A3D'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const app = document.getElementById('app');
  const state = {
    ready: false,
    view: 'list',
    returnView: 'list',
    detailId: null,
    hideCrossed: false,
    items: [],
    categories: DEFAULT_CATEGORIES.slice(),
    store: 'Lidl',
    place: 'Cricklewood',
    search: '',
    itemsFilter: 'recent',
    sheet: null,
    addingCategory: false,
    formError: '',
    focus: '',
    toast: null,
    catalogueView: 'list',
    viewMenu: false,
    updateReady: false,
  };

  let draft = null;
  let dialog = null;
  let toastTimer = 0;
  let suppressClick = false;
  let gesture = null;
  let undoFn = null;
  const urlCache = new Map();

  const IC = {
    eye: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 12S5.5 4.8 12 4.8 22.5 12 22.5 12 18.5 19.2 12 19.2 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3.3"/></svg>',
    eyeoff: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.9 5.1A10 10 0 0 1 12 4.8c6.5 0 10.5 7.2 10.5 7.2a17 17 0 0 1-3.2 4M6.1 6.9C3.2 8.7 1.5 12 1.5 12s4 7.2 10.5 7.2c1.8 0 3.4-.5 4.8-1.3"/><path d="M9.9 9.9a3.3 3.3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>',
    plus(size, width) {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (width || 2.8) + '" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    },
    minus(size, width) {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (width || 2.8) + '" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
    },
    check(size, width) {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (width || 3) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    },
    list: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.6" cy="6" r="1" fill="currentColor"/><circle cx="3.6" cy="12" r="1" fill="currentColor"/><circle cx="3.6" cy="18" r="1" fill="currentColor"/></svg>',
    grid: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2"/><rect x="13" y="13" width="7.5" height="7.5" rx="2"/></svg>',
    cam(size) {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6H8l1.5-2h5L16 6h2.5A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.8"/></svg>';
    },
    img: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5L5 20"/></svg>',
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    heart(on) {
      const fill = on ? '#E15BB5' : 'none';
      const stroke = on ? '#E15BB5' : 'currentColor';
      return '<svg width="22" height="22" viewBox="0 0 24 24" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.2s-6.6-4.1-9-8.1C1.2 9.2 1.6 5.8 4.4 4.3 6.5 3.1 8.9 3.6 12 6.4c3.1-2.8 5.5-3.3 7.6-2.1 2.8 1.5 3.2 4.9 1.4 7.8-2.4 4-9 8.1-9 8.1z"/></svg>';
    },
    bag: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 8.5h11l-.8 11.2a1.5 1.5 0 0 1-1.5 1.3H8.8a1.5 1.5 0 0 1-1.5-1.3L6.5 8.5z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>',
    cart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.2" fill="currentColor"/><circle cx="17" cy="20" r="1.2" fill="currentColor"/><path d="M3 4h2.2l2.1 11.2a1.5 1.5 0 0 0 1.5 1.2H17.5a1.5 1.5 0 0 0 1.5-1.2L20.5 8H7"/></svg>',
    compact: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 7h12M8 12h12M8 17h12"/><path d="M4 7h.01M4 12h.01M4 17h.01"/></svg>',
  };

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  function money(pence) {
    const negative = pence < 0;
    const abs = Math.abs(pence);
    return (negative ? '-£' : '£') + Math.trunc(abs / 100) + '.' + String(abs % 100).padStart(2, '0');
  }

  function poundsInput(pence) {
    const abs = Math.abs(pence);
    return Math.trunc(abs / 100) + '.' + String(abs % 100).padStart(2, '0');
  }

  function parsePounds(value) {
    const text = String(value ?? '').trim().replace(/^£/, '').replace(/\s/g, '');
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(text)) return null;
    const parts = text.split('.');
    const whole = Number(parts[0]);
    const fraction = Number(((parts[1] || '') + '00').slice(0, 2));
    if (whole > 999) return null;
    return whole * 100 + fraction;
  }

  function formatDay(ts) {
    const date = new Date(ts);
    return date.getDate() + ' ' + MONTHS[date.getMonth()];
  }

  function formatFull(ts) {
    return formatDay(ts) + ' ' + new Date(ts).getFullYear();
  }

  function basePath() {
    let path = location.pathname;
    if (path.endsWith('/index.html')) path = path.slice(0, -'index.html'.length);
    if (!path.endsWith('/')) path += '/';
    return location.origin + path;
  }

  function asset(path) {
    return new URL(path, basePath()).href;
  }

  function setUrl(key, blob) {
    if (urlCache.has(key)) URL.revokeObjectURL(urlCache.get(key));
    const url = URL.createObjectURL(blob);
    urlCache.set(key, url);
    return url;
  }

  function thumbUrl(item) {
    return item && item.thumbKey ? (urlCache.get(item.thumbKey) || '') : '';
  }

  function imageUrl(item) {
    return item && item.imageKey ? (urlCache.get(item.imageKey) || thumbUrl(item)) : thumbUrl(item);
  }

  function findItem(id) {
    return state.items.find((item) => item.id === id) || null;
  }

  function serializeItem(item) {
    return {
      id: item.id,
      name: item.name,
      brand: item.brand || '',
      size: item.size || '',
      category: item.category,
      pricePence: item.pricePence,
      qty: item.qty,
      onList: !!item.onList,
      crossed: false,
      order: item.order || 0,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      lastBoughtAt: item.lastBoughtAt || null,
      priceHistory: item.priceHistory || [],
      sourceName: item.sourceName || '',
      sourceSize: item.sourceSize || '',
      imageKey: item.imageKey || null,
      thumbKey: item.thumbKey || null,
      imageCustom: !!item.imageCustom,
      imageSeedVersion: item.imageSeedVersion || 0,
      inBasket: !!item.inBasket,
      favourite: !!item.favourite,
      unitPricePence: Number.isInteger(item.unitPricePence) ? item.unitPricePence : null,
      unitPriceSuffix: item.unitPriceSuffix || '',
    };
  }

  function unitFrom(raw) {
    if (!raw || !Number.isInteger(raw.unitPricePence) || !raw.unitPriceSuffix) {
      return { unitPricePence: null, unitPriceSuffix: '' };
    }
    return { unitPricePence: raw.unitPricePence, unitPriceSuffix: String(raw.unitPriceSuffix) };
  }

  function hasUnitPrice(item) {
    return !!(item && Number.isInteger(item.unitPricePence) && item.unitPriceSuffix);
  }

  function cataloguePrice(item) {
    if (hasUnitPrice(item)) return money(item.unitPricePence) + '/' + item.unitPriceSuffix;
    return money(item.pricePence);
  }

  function catalogueSize(item) {
    const size = (item && item.size) || '';
    if (!hasUnitPrice(item)) return size;
    return size.replace(/\s*\([^)]*\)\s*$/, '').trim();
  }

  const SEED_IMAGE_VERSION = 2;
  const SEED_ITEMS_VERSION = 3;
  // Ids introduced by seedItemsVersion 1. Deleted starter items are not in this list, so they stay deleted.
  const SEED_ITEMS_V1_IDS = [
    'whole-british-milk-1-pint',
    'deluxe-linguine-bronze-die',
    'baresa-penne-rigate',
    'garlic',
    'dulano-fennel-italian-salsiccia',
    'deluxe-stonebaked-baguettes-sourdough',
    'milbona-full-fat-soft-cheese',
    'bananas-loose',
    'deluxe-italian-guanciale',
    'red-chillies',
    'wild-rocket',
    'deluxe-marvellous-tomatoes',
    'fresh-flat-leaf-parsley',
    'baresa-chopped-tomatoes-peppers-chilli',
  ];
  // Ids introduced by seedItemsVersion 2 (22 Dec 2026 shop).
  const SEED_ITEMS_V2_IDS = [
    'ribeye-steak-grass-fed',
    'floralys-quilted-toilet-tissue-4-rolls',
  ];
  // Ids introduced by seedItemsVersion 3 (29 Dec 2026 shop).
  const SEED_ITEMS_V3_IDS = [
    'bellarom-caffe-rosso-ground-coffee',
    'freshona-gherkin-selection',
    'semi-skimmed-british-milk-1-pint',
    'cherry-tomatoes',
    'alesto-salt-pepper-roasted-cashews-150g',
    'carrots-1kg',
  ];
  const SEED_ITEMS_MIGRATED_IDS = SEED_ITEMS_V1_IDS.concat(SEED_ITEMS_V2_IDS, SEED_ITEMS_V3_IDS);
  const SEED_CATEGORY_INSERTS = [
    { category: { name: 'Bakery', color: '#A0703C' }, after: 'Fruit & Veg' },
    { category: { name: 'Pasta', color: '#E0A21B' }, after: 'Tins & Jars' },
    { category: { name: 'Tea & Coffee', color: '#7A4E2D' }, after: 'Condiments & Oils' },
  ];
  // SHA-256 of the original cut-out WebP for each starter item. Used once to swap in studio photos.
  const PREVIOUS_SEED_IMAGE_HASHES = {
    'alesto-walnuts': 'd2007fc034fbe095740c447bcabe2e19f52140648c0eb059f8ac594d8c5bc3c2',
    'bananas-5-pack': 'ca6ad194e44c9e0896e60121b3f7e34da5750d471fe23ed1ea76897085e709d3',
    'baresa-chopped-tomatoes': 'af4b0889c87e757efa1697f97ab5d00c3d1434a26e019da32459cc69b0c7a8ef',
    'braeburn-apples': 'e13ad8e73a41ef9cbc3e20894fff7418f588f3882ed5d34e2b3c1caaf0dafa89',
    'carrots-500g': 'd04841b7606bf1d8bbb8711aca9d5e90dfa84cf3523bb8ee0b897505a79626c9',
    'dairy-manor-whole-british-milk': 'd4ec4b31cbc62e9aab0d6d7fd08fc338f79217de079c7623d8f64b3d982aacb0',
    'deluxe-parmigiano-reggiano': '1bf384ed9c1b2d02e34db5c7ccb111da3ace392cbc3f57e25fdf8d3660706feb',
    'lighthouse-bay-smoked-salmon': '21ecb69b1e7e32bb7e8fee9482929e6759746d7b39268db1df12c6f95bde4972',
    'lurpak-spreadable': '00df917eef1e9646c5fbd96c859f3ba35c928028e57f856f6b2bc356fcc75f03',
    'meadow-fresh-reduced-fat-houmous': 'd87d32e4333e3579941818404c96aab442a2339ec5518928750a8fcdc7d0e753',
    'milbona-cholesterlow-original': '89c6f8dbbe24baa54800334460da14270571ee037ddb97806804bab9387693dd',
    'nixe-tuna-chunks-in-brine': '282dbdab77b1102ee1432a0da44769f17a8b5c8b74872da7f106aa857d2e0f17',
    'pomegranate': '8cfa246866606d0656cb78a476db69c788954b0a7fc690f925998964d5317910',
    'primadonna-extra-virgin-olive-oil': '94320f88c671624ca839207bbb55e78cd3b93688490c733c495a33ce6e6383d4',
    'w5-toilet-blocks': 'e78bd2ad84301cd6728016557c8224547e580ccdc83bfabb0cfaa6ebd68a0fb1',
    'woodcote-6-large-free-range-eggs': 'b103c490b0bcd634ad711beb70dbd1833f598e04a11df8af08180a3dd0483bf3',
    'xl-orange': 'a7fc93099900818176e1b18fabec81c4516333b15a6c3b9b3979944e7372d8f9',
  };

  async function sha256Hex(buffer) {
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  function txDone(tx) {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('aborted'));
    });
  }

  let databasePromise = null;
  function openDb() {
    if (!databasePromise) {
      databasePromise = new Promise((resolve, reject) => {
        const request = indexedDB.open('trolley', 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains('items')) db.createObjectStore('items', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('images')) db.createObjectStore('images', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
    return databasePromise;
  }

  const db = {
    // Clear only the retired Skipped flag, preserving every other stored field.
    async clearSkipped() {
      const conn = await openDb();
      const tx = conn.transaction('items', 'readwrite');
      const request = tx.objectStore('items').openCursor();
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return;
        if (cursor.value.crossed) cursor.update({ ...cursor.value, crossed: false });
        cursor.continue();
      };
      await txDone(tx);
    },
    async putItem(item) {
      const conn = await openDb();
      const tx = conn.transaction('items', 'readwrite');
      tx.objectStore('items').put(serializeItem(item));
      await txDone(tx);
    },
    async putItems(items) {
      if (!items.length) return;
      const conn = await openDb();
      const tx = conn.transaction('items', 'readwrite');
      const store = tx.objectStore('items');
      items.forEach((item) => store.put(serializeItem(item)));
      await txDone(tx);
    },
    async allItems() {
      const conn = await openDb();
      return new Promise((resolve, reject) => {
        const request = conn.transaction('items', 'readonly').objectStore('items').getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    },
    async getImage(id) {
      if (!id) return null;
      const conn = await openDb();
      return new Promise((resolve, reject) => {
        const request = conn.transaction('images', 'readonly').objectStore('images').get(id);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      });
    },
    async deleteItem(id) {
      const conn = await openDb();
      const tx = conn.transaction('items', 'readwrite');
      tx.objectStore('items').delete(id);
      await txDone(tx);
    },
    async putImage(id, blob) {
      const buffer = await blob.arrayBuffer();
      const type = blob.type || 'image/webp';
      const conn = await openDb();
      await new Promise((resolve, reject) => {
        const tx = conn.transaction('images', 'readwrite');
        tx.oncomplete = () => resolve();
        tx.onerror = (event) => {
          if (event.preventDefault) event.preventDefault();
          reject(tx.error || new Error('Could not store a photo'));
        };
        tx.onabort = () => reject(tx.error || new Error('Could not store a photo'));
        tx.objectStore('images').put({ id, buffer, type });
      });
    },
    async allImages() {
      const conn = await openDb();
      return new Promise((resolve, reject) => {
        const request = conn.transaction('images', 'readonly').objectStore('images').getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    },
    async deleteImage(id) {
      if (!id) return;
      const conn = await openDb();
      const tx = conn.transaction('images', 'readwrite');
      tx.objectStore('images').delete(id);
      await txDone(tx);
    },
    async setMeta(key, value) {
      const conn = await openDb();
      const tx = conn.transaction('meta', 'readwrite');
      tx.objectStore('meta').put({ key, value });
      await txDone(tx);
    },
    async getMeta(key) {
      const conn = await openDb();
      return new Promise((resolve, reject) => {
        const request = conn.transaction('meta', 'readonly').objectStore('meta').get(key);
        request.onsuccess = () => resolve(request.result ? request.result.value : undefined);
        request.onerror = () => reject(request.error);
      });
    },
    async clearItemsAndImages() {
      const conn = await openDb();
      const tx = conn.transaction(['items', 'images'], 'readwrite');
      tx.objectStore('items').clear();
      tx.objectStore('images').clear();
      await txDone(tx);
    },
  };

  function colorFor(name) {
    const used = new Set(state.categories.map((category) => category.color.toLowerCase()));
    const free = EXTRA_COLORS.find((color) => !used.has(color.toLowerCase()));
    if (free) return free;
    let hash = 0;
    for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return 'hsl(' + (hash % 360) + ' 55% 48%)';
  }

  function ensureCategory(name) {
    if (!name) return;
    if (!state.categories.some((category) => category.name === name)) {
      state.categories.push({ name, color: colorFor(name) });
    }
  }

  function categoryColor(name) {
    const category = state.categories.find((entry) => entry.name === name);
    return category ? category.color : '#5A6988';
  }

  function imageRecordToBlob(row) {
    if (!row) return null;
    if (row.blob instanceof Blob) return row.blob;
    if (row.buffer) return new Blob([row.buffer], { type: row.type || 'image/webp' });
    return null;
  }

  async function hydrateImages(items) {
    const images = await db.allImages();
    const blobs = new Map();
    images.forEach((row) => {
      const blob = imageRecordToBlob(row);
      if (blob) blobs.set(row.id, blob);
    });
    items.forEach((item) => {
      if (item.imageKey && blobs.has(item.imageKey)) setUrl(item.imageKey, blobs.get(item.imageKey));
      if (item.thumbKey && blobs.has(item.thumbKey)) setUrl(item.thumbKey, blobs.get(item.thumbKey));
    });
  }

  async function loadState() {
    state.items = await db.allItems();
    if (state.items.some((item) => item.crossed)) {
      try {
        await db.clearSkipped();
        state.items = await db.allItems();
      } catch (error) {
        console.error(error);
      }
      state.items.forEach((item) => { item.crossed = false; });
    }
    state.categories = (await db.getMeta('categories')) || DEFAULT_CATEGORIES.map((category) => ({ ...category }));
    state.hideCrossed = !!(await db.getMeta('hideCrossed'));
    try {
      const localEye = localStorage.getItem('trolley-hide');
      if (localEye === '1' || localEye === '0') state.hideCrossed = localEye === '1';
      // v3 shows the compact list once, even if an older visit stored grid. After that, the toggle sticks.
      if (localStorage.getItem('trolley-catalogue-migrated') !== 'v3') {
        localStorage.setItem('trolley-catalogue-view', 'list');
        localStorage.setItem('trolley-catalogue-migrated', 'v3');
        state.catalogueView = 'list';
      } else {
        const storedView = localStorage.getItem('trolley-catalogue-view');
        state.catalogueView = storedView === 'grid' || storedView === 'compact' ? storedView : 'list';
      }
    } catch (error) { /* storage off */ }
    state.store = (await db.getMeta('store')) || 'Lidl';
    state.place = (await db.getMeta('place')) || 'Cricklewood';
    state.items.forEach((item) => ensureCategory(item.category));
    urlCache.forEach((url) => URL.revokeObjectURL(url));
    urlCache.clear();
    await hydrateImages(state.items);
  }

  async function fetchBlob(url) {
    let lastError = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Missing ' + url + ' (' + response.status + ')');
        return await response.blob();
      } catch (error) {
        lastError = error;
        await new Promise((resolve) => setTimeout(resolve, 150 * (attempt + 1)));
      }
    }
    throw lastError;
  }

  async function seedAll(onProgress) {
    const response = await fetch(asset('seed/items.json'));
    if (!response.ok) throw new Error('starter list missing');
    const data = await response.json();
    state.store = data.store || 'Lidl';
    state.place = data.place || 'Cricklewood';
    state.categories = (data.categories || DEFAULT_CATEGORIES).map((category) => ({ ...category }));
    let count = 0;
    for (const raw of data.items) {
      const imageBlob = await fetchBlob(asset('seed/' + raw.image));
      const thumbBlob = await fetchBlob(asset('seed/' + raw.thumb));
      const imageKey = raw.id + ':image';
      const thumbKey = raw.id + ':thumb';
      await db.putImage(imageKey, imageBlob);
      await db.putImage(thumbKey, thumbBlob);
      const at = Date.parse(raw.lastBoughtAt) || Date.now();
      await db.putItem({
        id: raw.id,
        name: raw.name,
        brand: raw.brand || '',
        size: raw.size || '',
        category: raw.category,
        pricePence: raw.pricePence,
        qty: raw.qty,
        onList: !!raw.onList,
        crossed: false,
        order: raw.order,
        createdAt: at,
        updatedAt: at,
        lastBoughtAt: at,
        priceHistory: [{ pence: raw.pricePence, at }],
        sourceName: raw.sourceName || '',
        sourceSize: raw.sourceSize || '',
        imageKey,
        thumbKey,
        imageCustom: false,
        imageSeedVersion: SEED_IMAGE_VERSION,
        inBasket: false,
        ...unitFrom(raw),
      });
      count += 1;
      onProgress(count, data.items.length);
    }
    await db.setMeta('categories', state.categories);
    await db.setMeta('store', state.store);
    await db.setMeta('place', state.place);
    await db.setMeta('hideCrossed', false);
    await db.setMeta('seeded', 1);
    await db.setMeta('seedImageVersion', SEED_IMAGE_VERSION);
    await db.setMeta('lurpakSizeVersion', 1);
    await db.setMeta('seedItemsVersion', SEED_ITEMS_VERSION);
    await db.setMeta('seedItemsAdded', SEED_ITEMS_MIGRATED_IDS.slice());
    await db.setMeta('unitPriceVersion', 1);
    rememberEye(false);
  }

  async function migrateSeedImages() {
    const response = await fetch(asset('seed/items.json'));
    if (!response.ok) throw new Error('starter photos missing');
    const data = await response.json();
    let done = 0;
    const total = data.items.length;
    for (const raw of data.items) {
      done += 1;
      renderBoot('Updating photos… ' + done + ' / ' + total);
      const item = findItem(raw.id);
      if (!item || item.imageCustom || item.imageSeedVersion === SEED_IMAGE_VERSION) continue;
      const stored = await db.getImage(item.imageKey);
      const bytes = stored && stored.buffer;
      const buffer = bytes instanceof ArrayBuffer
        ? bytes
        : (ArrayBuffer.isView(bytes) ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : null);
      let untouched = !buffer;
      if (buffer) {
        const hash = await sha256Hex(buffer);
        untouched = hash === PREVIOUS_SEED_IMAGE_HASHES[raw.id];
      }
      if (!untouched) continue;
      const imageBlob = await fetchBlob(asset('seed/' + raw.image));
      const thumbBlob = await fetchBlob(asset('seed/' + raw.thumb));
      const imageKey = item.imageKey || (raw.id + ':image');
      const thumbKey = item.thumbKey || (raw.id + ':thumb');
      await db.putImage(imageKey, imageBlob);
      await db.putImage(thumbKey, thumbBlob);
      item.imageKey = imageKey;
      item.thumbKey = thumbKey;
      item.imageCustom = false;
      item.imageSeedVersion = SEED_IMAGE_VERSION;
      setUrl(imageKey, imageBlob);
      setUrl(thumbKey, thumbBlob);
      await db.putItem(item);
    }
    await db.setMeta('seedImageVersion', SEED_IMAGE_VERSION);
  }

  async function migrateLurpakSize() {
    if ((await db.getMeta('lurpakSizeVersion')) === 1) return;
    const item = findItem('lurpak-spreadable');
    if (item) {
      const size = (item.size || '').trim().toLowerCase();
      if (size === '' || size === 'slightly salted') {
        item.size = '500g';
        if ((item.name || '').trim() === 'Lurpak Spreadable') {
          item.name = 'Lurpak Spreadable, slightly salted';
        }
        await db.putItem(item);
      }
    }
    await db.setMeta('lurpakSizeVersion', 1);
  }

  async function migrateUnitPrices() {
    if ((await db.getMeta('unitPriceVersion')) === 1) return;
    const item = findItem('bananas-loose');
    if (item && !hasUnitPrice(item)) {
      item.unitPricePence = 90;
      item.unitPriceSuffix = 'kg';
      await db.putItem(item);
    }
    await db.setMeta('unitPriceVersion', 1);
  }

  function insertSeedCategories() {
    let changed = false;
    SEED_CATEGORY_INSERTS.forEach(({ category, after }) => {
      if (state.categories.some((entry) => entry.name === category.name)) return;
      const next = { name: category.name, color: category.color };
      const index = state.categories.findIndex((entry) => entry.name === after);
      if (index < 0) state.categories.push(next);
      else state.categories.splice(index + 1, 0, next);
      changed = true;
    });
    return changed;
  }

  async function insertMissingSeedItem(raw) {
    const imageBlob = await fetchBlob(asset('seed/' + raw.image));
    const thumbBlob = await fetchBlob(asset('seed/' + raw.thumb));
    const imageKey = raw.id + ':image';
    const thumbKey = raw.id + ':thumb';
    await db.putImage(imageKey, imageBlob);
    await db.putImage(thumbKey, thumbBlob);
    const at = Date.parse(raw.lastBoughtAt) || Date.now();
    const item = {
      id: raw.id,
      name: raw.name,
      brand: raw.brand || '',
      size: raw.size || '',
      category: raw.category,
      pricePence: raw.pricePence,
      qty: 1,
      onList: false,
      crossed: false,
      order: Number.isInteger(raw.order) ? raw.order : Date.now(),
      createdAt: at,
      updatedAt: at,
      lastBoughtAt: at,
      priceHistory: [{ pence: raw.pricePence, at }],
      sourceName: raw.sourceName || '',
      sourceSize: raw.sourceSize || '',
      imageKey,
      thumbKey,
      imageCustom: false,
      imageSeedVersion: SEED_IMAGE_VERSION,
      inBasket: false,
      ...unitFrom(raw),
    };
    await db.putItem(item);
    setUrl(imageKey, imageBlob);
    setUrl(thumbKey, thumbBlob);
    state.items.push(item);
  }

  async function migrateSeedItems() {
    const version = await db.getMeta('seedItemsVersion') || 0;
    if (version >= SEED_ITEMS_VERSION) return;
    let data;
    try {
      const response = await fetch(asset('seed/items.json'));
      if (!response.ok) throw new Error('starter list missing');
      data = await response.json();
    } catch (error) {
      console.error(error);
      return;
    }
    const wanted = new Set(SEED_ITEMS_MIGRATED_IDS);
    const added = new Set(await db.getMeta('seedItemsAdded') || []);
    const existing = new Set(state.items.map((item) => item.id));
    const batch = data.items.filter((raw) => wanted.has(raw.id));
    const pending = batch.filter((raw) => !added.has(raw.id) && !existing.has(raw.id)).length;
    if (pending) renderBoot('Adding new items…');
    if (insertSeedCategories()) await db.setMeta('categories', state.categories);
    let done = 0;
    for (const raw of batch) {
      if (added.has(raw.id)) continue;
      if (existing.has(raw.id)) {
        added.add(raw.id);
        continue;
      }
      done += 1;
      renderBoot('Adding new items… ' + done + ' / ' + pending);
      try {
        await insertMissingSeedItem(raw);
      } catch (error) {
        console.error(error);
        await db.setMeta('seedItemsAdded', Array.from(added));
        return;
      }
      added.add(raw.id);
      existing.add(raw.id);
    }
    await db.setMeta('seedItemsAdded', Array.from(added));
    await db.setMeta('seedItemsVersion', SEED_ITEMS_VERSION);
  }

  function renderBoot(message) {
    app.className = 'mode-boot';
    app.innerHTML = '<div class="boot"><div class="word">Trolley</div><p>' + esc(message) + '</p></div>';
  }

  function renderBootError(detail) {
    app.className = 'mode-boot';
    const useful = detail && detail !== 'null' && detail !== 'undefined';
    const extra = useful ? '<p>' + esc(detail) + '</p>' : '';
    app.innerHTML = '<div class="boot"><div class="word">Trolley</div><p>Couldn’t set up Trolley. Open this page once while you’re online, then it works with no connection.</p>' + extra + '<button class="cta" data-action="reload">Try again</button></div>';
  }

  function totals() {
    let buy = 0;
    let count = 0;
    state.items.forEach((item) => {
      if (!item.onList) return;
      buy += item.pricePence * item.qty;
      count += 1;
    });
    return { buy, count };
  }

  function listGroups() {
    const visible = state.items
      .filter((item) => item.onList)
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
    const buckets = new Map();
    visible.forEach((item) => {
      if (!buckets.has(item.category)) buckets.set(item.category, []);
      buckets.get(item.category).push(item);
    });
    const order = state.categories.map((category) => category.name);
    return [...buckets.keys()].sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    }).map((name) => {
      const items = buckets.get(name);
      const subtotal = items.reduce((sum, item) => sum + item.pricePence * item.qty, 0);
      return { name, items, subtotal };
    });
  }

  function catalogueItems() {
    let items = state.items.slice();
    const query = state.search.trim().toLowerCase();
    if (query) {
      items = items.filter((item) => (
        item.name + ' ' + (item.brand || '') + ' ' + (item.size || '') + ' ' + item.category
      ).toLowerCase().includes(query));
    }
    items.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
    return items;
  }

  function sectionsFor(items) {
    const query = state.search.trim();
    const sum = (rows) => rows.reduce((total, item) => total + item.pricePence * item.qty, 0);
    if (query) return [{ title: 'Results', total: sum(items), items }];
    const groups = new Map();
    items.forEach((item) => {
      const ts = item.lastBoughtAt || item.createdAt || Date.now();
      const key = new Date(ts).toDateString();
      if (!groups.has(key)) groups.set(key, { ts, bought: !!item.lastBoughtAt, items: [] });
      groups.get(key).items.push(item);
    });
    return [...groups.values()].sort((a, b) => b.ts - a.ts).map((group) => ({
      title: (group.bought ? 'Bought ' : 'Added ') + formatDay(group.ts) + ' · ' + state.store,
      total: sum(group.items),
      items: group.items,
    }));
  }

  function toastName(item) {
    if (item.brand && item.name.toLowerCase().startsWith(item.brand.toLowerCase())) {
      const rest = item.name.slice(item.brand.length).trim();
      if (rest) return rest;
    }
    return item.name;
  }

  function metaLine(item) {
    const parts = [];
    if (item.size) parts.push(item.size);
    const brandInName = item.brand && item.name.toLowerCase().includes(item.brand.toLowerCase());
    parts.push(!item.brand || brandInName ? state.store : item.brand);
    return parts.join(' · ');
  }

  function hapticTickHtml() {
    return '<label class="htick" aria-hidden="true"><input type="checkbox" switch tabindex="-1"></label>';
  }

  function hapticPulse(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (error) { /* vibration unavailable */ }
  }

  const afterTickJobs = [];
  let afterTickTimer = 0;
  function afterTick(run) {
    afterTickJobs.push(run);
    if (afterTickTimer) return;
    afterTickTimer = setTimeout(() => {
      afterTickTimer = 0;
      const jobs = afterTickJobs.splice(0);
      jobs.forEach((job) => job());
    }, 0);
  }

  function stepperHtml(item, large) {
    const cls = large ? 'bigstep' : 'stepper sq';
    const size = large ? 18 : 15;
    return '<div class="' + cls + '">' +
      '<button type="button" class="b m" data-action="step" data-id="' + esc(item.id) + '" data-dir="-1" aria-label="Decrease quantity">' + IC.minus(size) + hapticTickHtml() + '</button>' +
      '<span class="q">' + item.qty + '</span>' +
      '<button type="button" class="b p" data-action="step" data-id="' + esc(item.id) + '" data-dir="1" aria-label="Increase quantity">' + IC.plus(size) + hapticTickHtml() + '</button>' +
      '</div>';
  }

  function draftStepper() {
    return '<div class="stepper">' +
      '<button type="button" class="b m" data-action="draft-step" data-dir="-1" aria-label="Decrease quantity">' + IC.minus(16) + hapticTickHtml() + '</button>' +
      '<b class="q">' + draft.qty + '</b>' +
      '<button type="button" class="b p" data-action="draft-step" data-dir="1" aria-label="Increase quantity">' + IC.plus(16) + hapticTickHtml() + '</button>' +
      '</div>';
  }

  function heartHtml(item) {
    const on = !!item.favourite;
    const label = (on ? 'Favourited ' : 'Favourite ') + item.name;
    return '<button type="button" class="heart' + (on ? ' on' : '') + '" data-action="fav" data-id="' + esc(item.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(label) + '">' + IC.heart(on) + '</button>';
  }

  function rowPrice(item) {
    if (hasUnitPrice(item)) return cataloguePrice(item);
    return money(item.pricePence * item.qty);
  }

  function basketCounts() {
    let inBasket = 0;
    let buying = 0;
    state.items.forEach((item) => {
      if (!item.onList) return;
      buying += 1;
      if (item.inBasket) inBasket += 1;
    });
    return { inBasket, buying };
  }

  function rowHtml(item) {
    const size = catalogueSize(item);
    const name = esc(item.name) + (size ? ' <span class="br">(' + esc(size) + ')</span>' : '');
    const src = thumbUrl(item);
    const photo = src
      ? '<img src="' + esc(src) + '" alt="">'
      : '<span class="ph">' + esc(item.name.slice(0, 1)) + '</span>';
    const inBasket = !!item.inBasket;
    const right = inBasket ? '<span class="tag">In basket</span>' : stepperHtml(item, false);
    const tone = inBasket ? ' basket' : '';
    return '<div class="trolley-item" data-id="' + esc(item.id) + '">' +
      '<div class="row' + tone + '" data-trolley-row data-id="' + esc(item.id) + '">' +
      '<div class="photocol"><button type="button" class="tile" data-action="open" data-id="' + esc(item.id) + '" aria-label="' + esc(item.name) + ', open details">' + photo + '</button>' +
      heartHtml(item) + '</div>' +
      '<div class="mid"><button type="button" class="info" data-action="open" data-id="' + esc(item.id) + '"><div class="name">' + name + '</div></button>' +
      '<div class="price">' + rowPrice(item) + '</div></div>' +
      '<div class="right">' + right + '</div></div></div>';
  }

  function headHtml() {
    const hasItems = state.items.some((item) => item.onList);
    const emptyBtn = hasItems
      ? '<button type="button" class="empty-btn" data-action="empty-ask" aria-label="Empty Trolley">Empty</button>'
      : '';
    const progress = basketCounts();
    const progressLine = progress.buying
      ? '<p class="progress" data-basket-progress>' + progress.inBasket + ' of ' + progress.buying + ' in basket</p>'
      : '';
    return '<header class="head trolley"><h1>Trolley</h1>' + progressLine + emptyBtn + '</header>';
  }

  function totalBarHtml() {
    const figures = totals();
    const allCount = figures.count;
    const noun = allCount === 1 ? 'item' : 'items';
    return '<div class="tbar" aria-live="polite">' +
      '<div class="items-line" data-total="items">' + allCount + ' ' + noun + '</div>' +
      '<div class="total-line">Total <span class="big" data-total="buy">' + money(figures.buy) + '</span></div></div>';
  }

  function navHtml(active) {
    const count = state.items.filter((item) => item.onList).length;
    const badge = count ? '<b class="badge" aria-hidden="true">' + count + '</b>' : '';
    const tab = (id, icon, label) => '<button type="button" class="t' + (active === id ? ' on' : '') + '" data-action="nav" data-nav="' + id + '"' +
      (active === id ? ' aria-current="page"' : '') + '><span class="ico">' + icon + '</span><span class="lab">' + label + '</span></button>';
    const trolley = '<button type="button" class="t' + (active === 'list' ? ' on' : '') + '" data-action="nav" data-nav="list"' +
      (active === 'list' ? ' aria-current="page"' : '') + '><span class="ico">' + IC.cart + badge + '</span><span class="lab">Trolley</span></button>';
    return '<nav class="nav">' + tab('add', IC.plus(22, 2.2), 'Add item') + tab('items', IC.bag, 'Shop') + tab('favs', IC.heart(false), 'Favourites') + trolley + '</nav>';
  }

  function toolsHtml() {
    return '<div class="tools"><button type="button" data-action="menu">Reset, backup, restore</button></div>';
  }

  function listHtml() {
    const groups = listGroups();
    let body = '';
    if (!groups.length) {
      body = '<div class="empty-state"><div class="empty-icon" aria-hidden="true">' + IC.cart + '</div><h2>Your Trolley is empty</h2><p>Anything you take off stays in Shop.</p></div>';
    } else {
      body = groups.map((group) => (
        '<div class="catwrap"><div class="cat" data-cat="' + esc(group.name) + '"><span>' + esc(group.name) + '</span><span class="sub">' + money(group.subtotal) + '</span></div><div class="rows">' +
        group.items.map(rowHtml).join('') + '</div></div>'
      )).join('');
    }
    return headHtml() + '<div class="scroll" data-scroll="main"><div style="padding-top:4px">' + body + '</div>' + toolsHtml() + '</div>' +
      '<div class="bottom">' + totalBarHtml() + navHtml('list') + '</div>';
  }

  function trolleyControl(item) {
    if (!item.onList) {
      return '<button type="button" class="add-pill" data-action="list-add" data-id="' + esc(item.id) + '" aria-label="Add ' + esc(item.name) + ' to Trolley">Add' + hapticTickHtml() + '</button>';
    }
    return '<div class="stepper cat-step">' +
      '<button type="button" class="b m" data-action="cat-step" data-id="' + esc(item.id) + '" data-dir="-1" aria-label="Decrease quantity">' + IC.minus(14) + hapticTickHtml() + '</button>' +
      '<span class="q">' + item.qty + '</span>' +
      '<button type="button" class="b p" data-action="cat-step" data-id="' + esc(item.id) + '" data-dir="1" aria-label="Increase quantity">' + IC.plus(14) + hapticTickHtml() + '</button>' +
      '</div>';
  }

  function cardHtml(item) {
    const src = thumbUrl(item);
    const photo = src ? '<img src="' + esc(src) + '" alt="">' : '<span class="ph">' + esc(item.name.slice(0, 1)) + '</span>';
    const size = catalogueSize(item);
    return '<article class="card"><div class="card-top"><button type="button" class="im" data-action="open" data-id="' + esc(item.id) + '" aria-label="' + esc(item.name) + ', open details">' + photo + '</button>' +
      heartHtml(item) + '</div>' +
      '<button type="button" class="nwrap" data-action="open" data-id="' + esc(item.id) + '"><div class="n">' + esc(item.name) + '</div></button>' +
      '<div class="s">' + (size ? esc(size) : '') + '</div>' +
      '<div class="pr"><span class="v">' + cataloguePrice(item) + '</span>' + trolleyControl(item) + '</div></article>';
  }

  function miniHtml(item) {
    const src = thumbUrl(item);
    const photo = src ? '<img src="' + esc(src) + '" alt="">' : '<span class="ph">' + esc(item.name.slice(0, 1)) + '</span>';
    const size = catalogueSize(item);
    return '<div class="mini"><div class="photocol"><button type="button" class="tile" data-action="open" data-id="' + esc(item.id) + '" aria-label="' + esc(item.name) + ', open details">' + photo + '</button>' +
      heartHtml(item) + '</div>' +
      '<div class="copy"><button type="button" class="info" data-action="open" data-id="' + esc(item.id) + '"><div class="name">' + esc(item.name) + '</div>' +
      (size ? '<div class="unit">' + esc(size) + '</div>' : '') +
      '<div class="price">' + cataloguePrice(item) + '</div></button></div>' +
      '<div class="act">' + trolleyControl(item) + '</div></div>';
  }

  function viewIcon(view) {
    if (view === 'grid') return IC.grid;
    if (view === 'compact') return IC.compact;
    return IC.list;
  }

  function viewMenuHtml() {
    const current = state.catalogueView === 'grid' || state.catalogueView === 'compact' ? state.catalogueView : 'list';
    const options = [
      ['list', 'Large list', IC.list],
      ['compact', 'Compact list', IC.compact],
      ['grid', 'Grid', IC.grid],
    ];
    const rows = options.map((option) => {
      const on = current === option[0];
      return '<button type="button" role="menuitem" data-action="layout" data-layout="' + option[0] + '"' +
        (on ? ' aria-current="true"' : '') + '>' + option[2] + '<span>' + option[1] + '</span>' +
        (on ? '<i class="tick" aria-hidden="true">' + IC.check(16, 2.6) + '</i>' : '<i class="tick"></i>') + '</button>';
    }).join('');
    const open = state.viewMenu;
    return '<div class="viewmenu">' +
      '<button type="button" class="hbtn sm" data-action="layout-menu" aria-expanded="' + (open ? 'true' : 'false') + '" aria-haspopup="menu" aria-label="Item layout">' + viewIcon(current) + '</button>' +
      (open ? '<div class="viewpop" role="menu">' + rows + '</div><button type="button" class="viewcatch" data-action="close-layout" aria-label="Close layout menu"></button>' : '') +
      '</div>';
  }

  function itemsHtml() {
    const items = catalogueItems();
    const view = state.catalogueView === 'grid' || state.catalogueView === 'compact' ? state.catalogueView : 'list';
    const body = items.length
      ? (view === 'grid'
        ? '<div class="grid" style="margin-top:14px">' + items.map(cardHtml).join('') + '</div>'
        : '<div class="ilist' + (view === 'compact' ? ' compact' : '') + '" style="margin-top:12px">' + items.map(miniHtml).join('') + '</div>')
      : '<div class="empty"><p>' + (state.search.trim() ? 'No items match.' : 'No items yet.') + '</p></div>';
    const toBuy = totals().buy;
    return '<header class="head"><div><h1>Shop</h1></div>' +
      '<div class="head-actions">' + viewMenuHtml() +
      '<span class="buy-pill" data-total="header" aria-label="To buy ' + money(toBuy) + '">' + money(toBuy) + '</span></div></header>' +
      '<div class="scroll" data-scroll="main"><div class="search">' + IC.search +
      '<input id="search" type="search" placeholder="Search" value="' + esc(state.search) + '" autocomplete="off" enterkeyhint="search" aria-label="Search"></div>' +
      body + toolsHtml() + '</div>' +
      '<div class="bottom">' + navHtml('items') + '</div>';
  }

  function favsHtml() {
    const items = state.items.filter((item) => item.favourite)
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
    const body = items.length
      ? '<div class="ilist" style="margin-top:12px">' + items.map(miniHtml).join('') + '</div>'
      : '<div class="empty-state"><div class="empty-icon" aria-hidden="true">' + IC.heart(true) + '</div><h2>No favourites yet</h2><p>Tap the heart on any item to keep it here.</p></div>';
    const toBuy = totals().buy;
    return '<header class="head"><div><h1>Favourites</h1></div>' +
      '<div class="head-actions"><span class="buy-pill" data-total="header" aria-label="To buy ' + money(toBuy) + '">' + money(toBuy) + '</span></div></header>' +
      '<div class="scroll" data-scroll="main">' + body + toolsHtml() + '</div>' +
      '<div class="bottom">' + navHtml('favs') + '</div>';
  }

  function sparkline(history) {
    const values = history.map((point) => point.pence);
    const min = Math.min.apply(null, values);
    const max = Math.max.apply(null, values);
    const width = 120;
    const height = 28;
    const points = values.map((value, index) => {
      const x = values.length === 1 ? 0 : (index / (values.length - 1)) * width;
      const y = max === min ? height / 2 : height - ((value - min) / (max - min)) * (height - 4) - 2;
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    return '<svg class="spark" viewBox="0 0 ' + width + ' ' + height + '" width="' + width + '" height="' + height + '" aria-hidden="true"><polyline points="' + points + '" fill="none" stroke="#FFC93C" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }

  function detailHtml() {
    const item = findItem(state.detailId);
    if (!item) {
      return '<div class="detail"><div class="detail-head"><button type="button" class="back" data-action="back" aria-label="Back">' + IC.back + '</button></div>' +
        '<div class="detail-scroll"><div class="empty"><p>That item is gone.</p></div></div></div>';
    }
    const src = imageUrl(item);
    const line = item.pricePence * item.qty;
    const history = item.priceHistory || [];
    const tracker = history.length > 1
      ? '<div class="dot"><i></i>' + money(item.pricePence) + '</div>' + sparkline(history) + '<div class="v muted">Was ' + money(history[0].pence) + '</div>'
      : '<div class="dot"><i></i>' + money(item.pricePence) + '</div><div class="v muted">Charted as you shop again</div>';
    const buttons = item.onList
      ? '<div class="btns"><button type="button" class="btn o" data-action="basket" data-id="' + esc(item.id) + '">' + (item.inBasket ? 'Not in basket' : 'Mark in basket') + hapticTickHtml() + '</button>' +
        '<div class="btn y">' + (item.inBasket ? 'In basket' : 'In trolley') + '</div></div>'
      : '<div class="btns one"><button type="button" class="btn y" data-action="list-add" data-id="' + esc(item.id) + '">Add to Trolley' + hapticTickHtml() + '</button></div>';
    return '<div class="detail"><div class="detail-head">' +
      '<button type="button" class="back" data-action="back" aria-label="Back">' + IC.back + '</button>' +
      '<button type="button" class="editb" data-action="edit" data-id="' + esc(item.id) + '">Edit</button></div>' +
      '<div class="detail-scroll" data-scroll="detail"><div class="detail-photo">' + (src ? '<img src="' + esc(src) + '" alt="">' : '') + '</div>' +
      '<h2>' + esc(item.name) + '</h2><div class="meta">' + esc(metaLine(item)) + '</div>' +
      '<span class="catpill" style="background:' + esc(categoryColor(item.category)) + '">' + esc(item.category) + '</span>' +
      '<div class="prow"><div><div class="l">Price each</div><div class="v">' + money(item.pricePence) + '</div></div>' +
      stepperHtml(item, true) +
      '<div style="text-align:right"><div class="l">Line total</div><div class="v" data-total="line">' + money(line) + '</div></div></div>' +
      buttons +
      '<div class="info2"><div class="ibox"><div class="l">Price tracker</div>' + tracker + '</div>' +
      '<div class="ibox"><div class="l">Healthiness</div><div class="v muted">Nutrition score coming soon</div></div></div></div></div>';
  }

  function editSheetHtml() {
    const isNew = !draft.id;
    const pence = parsePounds(draft.price);
    const line = pence == null ? null : pence * draft.qty;
    const cta = isNew ? ('Add to Trolley' + (line == null ? '' : ' · ' + money(line))) : 'Save';
    const preview = draft.previewUrl
      ? '<div class="pbox has"><img src="' + esc(draft.previewUrl) + '" alt=""></div>'
      : '<div class="pbox">' + IC.cam(34) + '<span>Add photo</span></div>';
    const cats = state.categories.map((category) => {
      const on = category.name === draft.category ? ' on' : '';
      return '<button type="button" class="cc' + on + '" data-action="cat" data-cat="' + esc(category.name) + '"><i style="background:' + esc(category.color) + '"></i>' + esc(category.name) + '</button>';
    }).join('');
    const adder = state.addingCategory
      ? '<div class="newcat"><input id="f-newcat" class="inp" placeholder="New category" maxlength="24" aria-label="New category name"><button type="button" class="cc on" data-action="commit-cat">Add</button></div>'
      : '<button type="button" class="cc add" data-action="add-cat">+ Category</button>';
    const error = state.formError ? '<p class="err" role="alert">' + esc(state.formError) + '</p>' : '';
    return '<form class="sheet" id="edit-form" role="dialog" aria-label="' + (isNew ? 'New item' : 'Edit item') + '" autocomplete="off">' +
      '<div class="grab"></div><div class="sh"><button type="button" class="c" data-action="close-sheet">Cancel</button>' +
      '<span class="t">' + (isNew ? 'New item' : 'Edit item') + '</span><button type="submit" class="a">' + (isNew ? 'Add' : 'Save') + '</button></div>' +
      '<div class="sheet-body" data-scroll="sheet"><div class="photo">' + preview +
      '<div class="pbtns"><label class="pbtn">' + IC.cam(20) + ' Take photo<input id="photo-camera" type="file" accept="image/*" capture="environment" hidden></label>' +
      '<label class="pbtn">' + IC.img + ' Choose from library<input id="photo-library" type="file" accept="image/*" hidden></label>' +
      '<p class="pnote">Centred and cropped to a square on this phone. Nothing is uploaded.</p></div></div>' +
      '<label class="field"><span>Name</span><input id="f-name" class="inp" maxlength="80" value="' + esc(draft.name) + '" placeholder="Greek style yoghurt"></label>' +
      '<label class="field"><span>Size</span><input id="f-size" class="inp" maxlength="40" value="' + esc(draft.size) + '" placeholder="500g"></label>' +
      '<div class="two"><label class="field"><span>Price each</span><div class="inp money"><span class="gbp">£</span><input id="f-price" inputmode="decimal" value="' + esc(draft.price) + '" placeholder="1.35" aria-label="Price each"></div></label>' +
      '<div class="field"><span>Quantity</span><div class="inp qtybox">' + draftStepper() + '</div></div></div>' +
      error +
      '<div class="field"><span>Category</span><div class="cats">' + cats + adder + '</div></div>' +
      '<button type="submit" class="cta">' + esc(cta) + '</button>' +
      (isNew ? '' : '<button type="button" class="delete" data-action="delete-ask" data-id="' + esc(draft.id) + '">Delete item</button>') +
      '</div></form>';
  }

  function menuHtml() {
    return '<div class="sheet menu" role="dialog" aria-label="Trip"><div class="grab"></div>' +
      '<div class="sh"><span class="t">Trip</span><button type="button" class="c" data-action="close-sheet">Close</button></div>' +
      '<button type="button" class="menuitem danger" data-action="empty-ask">Empty Trolley</button>' +
      '<p class="menunote">Takes everything off the trolley. Items stay in Shop.</p>' +
      '<button type="button" class="menuitem" data-action="reset-ask">Reset trip</button>' +
      '<p class="menunote">Un-cross everything. Quantities stay as they are.</p>' +
      '<button type="button" class="menuitem" data-action="export">Export backup</button>' +
      '<button type="button" class="menuitem" data-action="import">Import backup</button>' +
      '<p class="menunote">One JSON file with your items and photos. Nothing is uploaded.</p>' +
      '<button type="button" class="menuitem danger" data-action="starter-ask">Restore starter trolley</button>' +
      '<p class="menunote">Replaces this phone with the original Lidl trolley.</p>' +
      '<input id="import-file" type="file" accept="application/json,.json" hidden></div>';
  }

  function dialogHtml() {
    if (dialog.centred) {
      return '<div class="alert" role="alertdialog" aria-modal="true" aria-label="' + esc(dialog.title) + '">' +
        '<p class="alert-title">' + esc(dialog.title) + '</p>' +
        (dialog.body ? '<p class="alert-body">' + esc(dialog.body) + '</p>' : '') +
        '<div class="alert-actions"><button type="button" data-action="dialog-cancel">Cancel</button>' +
        '<button type="button" class="' + (dialog.danger ? 'danger' : '') + '" data-action="dialog-ok">' + esc(dialog.confirm) + (dialog.haptic ? hapticTickHtml() : '') + '</button></div></div>';
    }
    if (dialog.actionSheet) {
      return '<div class="actionsheet" role="alertdialog" aria-modal="true" aria-label="' + esc(dialog.title) + '">' +
        '<div class="as-group"><p class="as-title">' + esc(dialog.title) + '</p>' +
        (dialog.body ? '<p class="as-sub">' + esc(dialog.body) + '</p>' : '') +
        '<button type="button" class="as-btn danger" data-action="dialog-ok">' + esc(dialog.confirm) + '</button></div>' +
        '<div class="as-group"><button type="button" class="as-btn" data-action="dialog-cancel">Cancel</button></div></div>';
    }
    return '<div class="confirm" role="alertdialog" aria-modal="true"><h3>' + esc(dialog.title) + '</h3><p>' + esc(dialog.body) + '</p>' +
      '<div class="confirm-actions"><button type="button" class="btn o" data-action="dialog-cancel">Cancel</button>' +
      '<button type="button" class="btn ' + (dialog.danger ? 'danger' : 'y') + '" data-action="dialog-ok">' + esc(dialog.confirm) + '</button></div></div>';
  }

  function toastHtml() {
    return '<div class="toast" role="status"><span class="ck">' + IC.check(15, 3.4) + '</span><span>' + esc(state.toast.message) + '</span></div>';
  }

  function shellHtml() {
    const baseView = state.view === 'detail' ? (state.returnView || 'list') : state.view;
    let html = baseView === 'items' ? itemsHtml() : (baseView === 'favs' ? favsHtml() : listHtml());
    if (state.view === 'detail') html += detailHtml();
    if (state.sheet || dialog) html += '<button type="button" class="dim" data-action="dim" aria-label="Close"></button>';
    if (state.sheet === 'edit') html += editSheetHtml();
    if (state.sheet === 'menu') html += menuHtml();
    if (dialog) html += dialogHtml();
    if (state.toast && !dialog) html += toastHtml();
    if (state.updateReady) {
      html += '<div class="update" role="status"><span>Updated</span><button type="button" data-action="reload">Reload</button></div>';
    }
    return html;
  }

  function readDraftFromDom() {
    if (!draft) return;
    const name = document.getElementById('f-name');
    if (!name) return;
    draft.name = name.value;
    const size = document.getElementById('f-size');
    const price = document.getElementById('f-price');
    if (size) draft.size = size.value;
    if (price) draft.price = price.value;
  }

  function render() {
    if (!state.ready) return;
    if (state.sheet === 'edit') readDraftFromDom();
    const positions = {};
    document.querySelectorAll('[data-scroll]').forEach((el) => { positions[el.dataset.scroll] = el.scrollTop; });
    const previous = document.activeElement;
    const previousId = previous && previous.id;
    const previousSel = previous && typeof previous.selectionStart === 'number' ? previous.selectionStart : null;
    app.className = 'mode-' + (state.view === 'detail' ? 'detail' : state.view);
    app.innerHTML = shellHtml();
    document.querySelectorAll('[data-scroll]').forEach((el) => {
      if (positions[el.dataset.scroll] != null) el.scrollTop = positions[el.dataset.scroll];
    });
    if (state.focus) {
      const target = document.getElementById(state.focus);
      if (target) target.focus({ preventScroll: true });
      state.focus = '';
    } else if (previousId) {
      const target = document.getElementById(previousId);
      if (target) {
        target.focus({ preventScroll: true });
        if (previousSel != null && target.setSelectionRange) {
          try { target.setSelectionRange(previousSel, previousSel); } catch (error) { /* ignore */ }
        }
      }
    }
  }

  function showToast(message, undo, duration) {
    state.toast = { message, undo: !!undo };
    undoFn = undo || null;
    render();
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      state.toast = null;
      undoFn = null;
      render();
    }, duration || 3400);
  }

  function ask(options) {
    dialog = options;
    render();
  }

  function releaseDraft() {
    if (draft && draft.ownedPreview && draft.previewUrl) URL.revokeObjectURL(draft.previewUrl);
    draft = null;
  }

  function closeSheet() {
    releaseDraft();
    state.sheet = null;
    state.addingCategory = false;
    state.formError = '';
    render();
  }

  function openEdit(item) {
    releaseDraft();
    state.formError = '';
    state.addingCategory = false;
    if (item) {
      draft = {
        id: item.id,
        name: item.name,
        size: item.size || '',
        price: poundsInput(item.pricePence),
        qty: item.qty,
        category: item.category,
        previewUrl: imageUrl(item),
        ownedPreview: false,
        newImage: null,
        newThumb: null,
      };
    } else {
      draft = {
        id: null,
        name: '',
        size: '',
        price: '',
        qty: 1,
        category: state.categories[0] ? state.categories[0].name : 'Fruit & Veg',
        previewUrl: '',
        ownedPreview: false,
        newImage: null,
        newThumb: null,
      };
      state.focus = 'f-name';
    }
    state.sheet = 'edit';
    render();
  }

  function slug(name) {
    let base = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    if (!base) base = 'item';
    const ids = new Set(state.items.map((item) => item.id));
    let id = base;
    let n = 2;
    while (ids.has(id)) {
      id = base + '-' + n;
      n += 1;
    }
    return id;
  }

  function askRemoveFromTrolley(item) {
    ask({
      centred: true,
      title: 'Remove ' + item.name,
      confirm: 'Remove',
      danger: true,
      run: () => takeOffTrolley(item.id),
    });
  }

  async function toggleFavourite(id) {
    const item = findItem(id);
    if (!item) return;
    item.favourite = !item.favourite;
    item.updatedAt = Date.now();
    render();
    await db.putItem(item);
  }

  async function takeOffTrolley(id) {
    const item = findItem(id);
    if (!item) return;
    item.onList = false;
    item.qty = 1;
    item.crossed = false;
    item.inBasket = false;
    item.updatedAt = Date.now();
    dialog = null;
    render();
    await db.putItem(item);
  }

  async function changeQty(id, direction) {
    const item = findItem(id);
    if (!item) return;
    if (direction < 0 && item.qty <= 1) {
      askRemoveFromTrolley(item);
      return;
    }
    const next = Math.min(99, item.qty + direction);
    if (next < 1 || next === item.qty) return;
    item.qty = next;
    item.updatedAt = Date.now();
    render();
    await db.putItem(item);
  }

  async function toggleBasket(id) {
    const item = findItem(id);
    if (!item || !item.onList) return;
    item.inBasket = !item.inBasket;
    item.crossed = false;
    item.updatedAt = Date.now();
    render();
    await db.putItem(item);
  }

  async function addToList(id, quiet) {
    const item = findItem(id);
    if (!item || item.onList) return;
    const previous = { onList: item.onList, crossed: item.crossed, qty: item.qty, inBasket: !!item.inBasket };
    item.onList = true;
    item.crossed = false;
    item.inBasket = false;
    item.qty = 1;
    item.updatedAt = Date.now();
    render();
    await db.putItem(item);
  }

  async function catalogueStep(id, direction) {
    const item = findItem(id);
    if (!item || !item.onList) return;
    if (direction < 0 && item.qty <= 1) {
      await takeOffTrolley(id);
      return;
    }
    const next = Math.min(99, item.qty + direction);
    if (next === item.qty || next < 1) return;
    item.qty = next;
    item.updatedAt = Date.now();
    render();
    await db.putItem(item);
  }

  async function emptyTrolley() {
    const snapshot = [];
    const changed = [];
    state.items.forEach((item) => {
      if (!item.onList) return;
      snapshot.push({ id: item.id, crossed: item.crossed, inBasket: !!item.inBasket });
      item.onList = false;
      item.crossed = false;
      item.inBasket = false;
      item.updatedAt = Date.now();
      changed.push(item);
    });
    dialog = null;
    state.sheet = null;
    if (!changed.length) {
      render();
      return;
    }
    render();
    await db.putItems(changed);
  }

  async function removeFromList(id) {
    const item = findItem(id);
    if (!item || !item.onList) return;
    const previous = { crossed: item.crossed, inBasket: !!item.inBasket };
    item.onList = false;
    item.crossed = false;
    item.inBasket = false;
    item.updatedAt = Date.now();
    render();
    await db.putItem(item);
  }

  function rememberEye(value) {
    try { localStorage.setItem('trolley-hide', value ? '1' : '0'); } catch (error) { /* storage off */ }
  }

  async function toggleEye() {
    state.hideCrossed = !state.hideCrossed;
    rememberEye(state.hideCrossed);
    render();
    await db.setMeta('hideCrossed', state.hideCrossed);
  }

  function openDetail(id) {
    if (state.view !== 'detail') state.returnView = state.view;
    state.detailId = id;
    state.view = 'detail';
    state.sheet = null;
    releaseDraft();
    render();
  }

  function closeDetail() {
    state.view = state.returnView || 'list';
    state.detailId = null;
    render();
  }

  async function saveItem() {
    readDraftFromDom();
    const name = draft.name.trim();
    const pence = parsePounds(draft.price);
    if (!name) {
      state.formError = 'Add a name.';
      render();
      return;
    }
    if (pence == null) {
      state.formError = 'Enter a price like 1.35.';
      render();
      return;
    }
    if (!draft.category) {
      state.formError = 'Choose a category.';
      render();
      return;
    }
    const now = Date.now();
    let item = draft.id ? findItem(draft.id) : null;
    const isNew = !item;
    if (!isNew && item.pricePence !== pence) {
      item.priceHistory = (item.priceHistory || []).concat([{ pence, at: now }]);
    }
    if (isNew) {
      item = {
        id: slug(name),
        brand: '',
        onList: true,
        crossed: false,
        inBasket: false,
        order: now,
        createdAt: now,
        lastBoughtAt: null,
        priceHistory: [{ pence, at: now }],
        sourceName: '',
        sourceSize: '',
        imageKey: null,
        thumbKey: null,
      };
    }
    try {
      if (draft.newImage) {
        const imageKey = item.id + ':image';
        const thumbKey = item.id + ':thumb';
        await db.putImage(imageKey, draft.newImage);
        await db.putImage(thumbKey, draft.newThumb);
        item.imageKey = imageKey;
        item.thumbKey = thumbKey;
        setUrl(imageKey, draft.newImage);
        setUrl(thumbKey, draft.newThumb);
        item.imageCustom = true;
        item.imageSeedVersion = 0;
        draft.ownedPreview = false;
      }
      item.name = name;
      item.size = draft.size.trim();
      item.category = draft.category;
      item.pricePence = pence;
      item.qty = draft.qty;
      item.updatedAt = now;
      ensureCategory(item.category);
      await db.putItem(item);
      await db.setMeta('categories', state.categories);
    } catch (error) {
      console.error(error);
      state.formError = 'Couldn’t save that item.';
      render();
      return;
    }
    if (isNew) state.items.push(item);
    releaseDraft();
    state.sheet = null;
    state.formError = '';
    state.addingCategory = false;
    if (isNew) {
      state.view = 'list';
      state.detailId = null;
      state.hideCrossed = false;
      render();
    } else {
      render();
    }
  }

  async function deleteItem(id) {
    const item = findItem(id);
    state.items = state.items.filter((entry) => entry.id !== id);
    await db.deleteItem(id);
    if (item) {
      await db.deleteImage(item.imageKey);
      await db.deleteImage(item.thumbKey);
      if (item.imageKey) urlCache.delete(item.imageKey);
      if (item.thumbKey) urlCache.delete(item.thumbKey);
    }
    releaseDraft();
    state.sheet = null;
    dialog = null;
    if (state.detailId === id) {
      state.detailId = null;
      state.view = state.returnView || 'list';
    }
    render();
  }

  async function resetTrip() {
    const changed = [];
    state.items.forEach((item) => {
      if (item.onList && (item.crossed || item.inBasket)) {
        item.crossed = false;
        item.inBasket = false;
        item.updatedAt = Date.now();
        changed.push(item);
      }
    });
    dialog = null;
    state.sheet = null;
    await db.putItems(changed);
    render();
  }

  async function restoreStarter() {
    dialog = null;
    state.sheet = null;
    state.ready = false;
    renderBoot('Restoring the starter trolley…');
    urlCache.forEach((url) => URL.revokeObjectURL(url));
    urlCache.clear();
    await db.clearItemsAndImages();
    await db.setMeta('seeded', 0);
    await seedAll((done, total) => renderBoot('Restoring the starter trolley… ' + done + ' / ' + total));
    await loadState();
    state.ready = true;
    state.view = 'list';
    state.detailId = null;
    showToast('Starter trolley restored');
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  function dataUrlToBlob(dataUrl) {
    const parts = String(dataUrl).split(',');
    const header = parts[0] || '';
    const body = parts[1] || '';
    const match = /data:(.*?);/.exec(header);
    const mime = match ? match[1] : 'application/octet-stream';
    const binary = atob(body);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  async function exportBackup() {
    const images = await db.allImages();
    const byId = new Map(images.map((row) => [row.id, row]));
    const items = [];
    for (const item of state.items) {
      const record = serializeItem(item);
      const full = imageRecordToBlob(byId.get(item.imageKey));
      const thumb = imageRecordToBlob(byId.get(item.thumbKey));
      if (full) record.image = await blobToDataUrl(full);
      if (thumb) record.thumb = await blobToDataUrl(thumb);
      items.push(record);
    }
    const payload = {
      app: 'trolley',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: {
        hideCrossed: state.hideCrossed,
        store: state.store,
        place: state.place,
        categories: state.categories,
      },
      items,
    };
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const link = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = URL.createObjectURL(blob);
    link.download = 'trolley-backup-' + stamp + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 2500);
    state.sheet = null;
    showToast('Backup downloaded');
  }

  async function restoreBackup(data) {
    dialog = null;
    state.ready = false;
    renderBoot('Restoring backup…');
    urlCache.forEach((url) => URL.revokeObjectURL(url));
    urlCache.clear();
    await db.clearItemsAndImages();
    const settings = data.settings || {};
    state.categories = Array.isArray(settings.categories) && settings.categories.length
      ? settings.categories
      : DEFAULT_CATEGORIES.map((category) => ({ ...category }));
    state.store = settings.store || 'Lidl';
    state.place = settings.place || '';
    for (const raw of data.items) {
      if (!raw || typeof raw.id !== 'string' || !raw.id || typeof raw.name !== 'string') continue;
      const pricePence = Number.isInteger(raw.pricePence) ? raw.pricePence : parsePounds(String(raw.pricePence));
      if (pricePence == null) continue;
      const imageKey = raw.image ? (raw.imageKey || raw.id + ':image') : null;
      const thumbKey = raw.thumb ? (raw.thumbKey || raw.id + ':thumb') : null;
      if (raw.image) await db.putImage(imageKey, dataUrlToBlob(raw.image));
      if (raw.thumb) await db.putImage(thumbKey, dataUrlToBlob(raw.thumb));
      ensureCategory(raw.category || 'Fruit & Veg');
      await db.putItem({
        id: raw.id,
        name: raw.name,
        brand: raw.brand || '',
        size: raw.size || '',
        category: raw.category || 'Fruit & Veg',
        pricePence,
        qty: Math.min(99, Math.max(1, raw.qty || 1)),
        onList: !!raw.onList,
        crossed: false,
        inBasket: !!raw.inBasket,
        order: raw.order || 0,
        createdAt: raw.createdAt || Date.now(),
        updatedAt: raw.updatedAt || Date.now(),
        lastBoughtAt: raw.lastBoughtAt || null,
        priceHistory: Array.isArray(raw.priceHistory) ? raw.priceHistory : [{ pence: pricePence, at: Date.now() }],
        sourceName: raw.sourceName || '',
        sourceSize: raw.sourceSize || '',
        imageKey,
        thumbKey,
        imageCustom: !!raw.imageCustom,
        imageSeedVersion: raw.imageSeedVersion || 0,
        favourite: !!raw.favourite,
        ...unitFrom(raw),
      });
    }
    await db.setMeta('categories', state.categories);
    await db.setMeta('store', state.store);
    await db.setMeta('place', state.place);
    await db.setMeta('hideCrossed', !!settings.hideCrossed);
    rememberEye(!!settings.hideCrossed);
    await db.setMeta('seeded', 1);
    await loadState();
    state.ready = true;
    state.view = 'list';
    state.detailId = null;
    state.sheet = null;
    showToast('Backup restored');
  }

  async function onImportFile(input) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch (error) {
      showToast('That file isn’t a Trolley backup');
      return;
    }
    if (!data || data.app !== 'trolley' || !Array.isArray(data.items)) {
      showToast('That file isn’t a Trolley backup');
      return;
    }
    ask({
      title: 'Replace everything on this phone?',
        body: 'The backup will replace the Trolley, Shop and photos on this phone.',
      confirm: 'Replace',
      danger: true,
      run: () => restoreBackup(data),
    });
  }

  function drawableSize(source) {
    return {
      width: source.width || source.naturalWidth,
      height: source.height || source.naturalHeight,
    };
  }

  async function decodeImage(file) {
    if (typeof createImageBitmap === 'function') {
      try {
        return await createImageBitmap(file);
      } catch (error) { /* fall through */ }
    }
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.decoding = 'async';
      image.src = url;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('webp'));
      }, 'image/webp', 0.82);
    }).catch(() => new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('encode'))), 'image/jpeg', 0.86);
    }));
  }

  async function squareCrop(file, maxSide) {
    const source = await decodeImage(file);
    const size = drawableSize(source);
    const crop = Math.max(1, Math.min(size.width, size.height));
    const dest = Math.max(1, Math.min(maxSide, crop));
    const canvas = document.createElement('canvas');
    canvas.width = dest;
    canvas.height = dest;
    const ctx = canvas.getContext('2d');
    const sx = Math.max(0, (size.width - crop) / 2);
    const sy = Math.max(0, (size.height - crop) / 2);
    ctx.drawImage(source, sx, sy, crop, crop, 0, 0, dest, dest);
    if (source.close) source.close();
    return canvasToBlob(canvas);
  }

  async function preparePhoto(file) {
    const image = await squareCrop(file, 600);
    const thumb = await squareCrop(file, 300);
    return { image, thumb };
  }

  async function onPhoto(input) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file || !draft) return;
    readDraftFromDom();
    const note = document.querySelector('.pnote');
    if (note) note.textContent = 'Preparing photo…';
    try {
      const prepared = await preparePhoto(file);
      if (draft.ownedPreview && draft.previewUrl) URL.revokeObjectURL(draft.previewUrl);
      draft.newImage = prepared.image;
      draft.newThumb = prepared.thumb;
      draft.previewUrl = URL.createObjectURL(prepared.image);
      draft.ownedPreview = true;
      state.formError = '';
      render();
    } catch (error) {
      state.formError = 'Couldn’t read that photo. Try a JPEG or PNG.';
      render();
    }
  }

  function commitCategory() {
    const input = document.getElementById('f-newcat');
    const name = input ? input.value.trim() : '';
    if (!name) return;
    readDraftFromDom();
    let existing = state.categories.find((category) => category.name.toLowerCase() === name.toLowerCase());
    if (!existing) {
      existing = { name: name.slice(0, 24), color: colorFor(name) };
      state.categories.push(existing);
      db.setMeta('categories', state.categories);
    }
    draft.category = existing.name;
    state.addingCategory = false;
    render();
  }

  function onClick(event) {
    if (event.target.matches && event.target.matches('.htick input')) return;
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    const el = event.target.closest('[data-action]');
    if (!el || !app.contains(el)) return;
    const action = el.dataset.action;
    const id = el.dataset.id;
    if (action === 'step' || action === 'cat-step' || action === 'draft-step') {
      const fromTick = event.target.closest('.htick');
      if (!fromTick) event.preventDefault();
      hapticPulse(10);
      const dir = Number(el.dataset.dir);
      const itemId = id;
      const run = () => {
        if (action === 'step') changeQty(itemId, dir);
        else if (action === 'cat-step') catalogueStep(itemId, dir);
        else {
          readDraftFromDom();
          draft.qty = Math.min(99, Math.max(1, draft.qty + dir));
          render();
        }
      };
      if (fromTick) afterTick(run);
      else run();
      return;
    }
    if (action === 'fav') {
      event.preventDefault();
      toggleFavourite(id);
      return;
    }
    if (action === 'open') { openDetail(id); return; }
    if (action === 'basket') {
      const fromTick = event.target.closest('.htick');
      hapticPulse(10);
      if (fromTick) afterTick(() => toggleBasket(id));
      else toggleBasket(id);
      return;
    }
    if (action === 'eye') { toggleEye(); return; }
    if (action === 'nav') {
      if (el.dataset.nav === 'add') openEdit(null);
      else {
        state.view = el.dataset.nav;
        state.detailId = null;
        if (state.view !== 'items') state.search = '';
        render();
      }
      return;
    }
    if (action === 'add') { openEdit(null); return; }
    if (action === 'edit') { openEdit(findItem(id)); return; }
    if (action === 'back') { closeDetail(); return; }
    if (action === 'menu') { state.sheet = 'menu'; render(); return; }
    if (action === 'close-sheet' || action === 'dim') {
      if (dialog) { dialog = null; render(); return; }
      if (state.sheet) closeSheet();
      return;
    }
    if (action === 'list-add') {
      hapticPulse(10);
      const quiet = state.view === 'items' || state.view === 'favs';
      const itemId = id;
      const run = () => addToList(itemId, quiet);
      if (event.target.closest('.htick')) afterTick(run);
      else run();
      return;
    }
    if (action === 'unlist') {
      removeFromList(id);
      return;
    }
    if (action === 'empty-ask') {
      state.sheet = null;
      const count = state.items.filter((item) => item.onList).length;
      if (!count) return;
      ask({
        centred: true,
        title: 'Empty Trolley?',
        body: 'Items stay in Shop.',
        confirm: 'Empty',
        danger: true,
        haptic: 'empty',
        run: () => emptyTrolley(),
      });
      return;
    }
    if (action === 'layout-menu') {
      state.viewMenu = !state.viewMenu;
      render();
      return;
    }
    if (action === 'close-layout') {
      state.viewMenu = false;
      render();
      return;
    }
    if (action === 'layout') {
      const layout = el.dataset.layout;
      state.catalogueView = layout === 'grid' || layout === 'compact' ? layout : 'list';
      state.viewMenu = false;
      try { localStorage.setItem('trolley-catalogue-view', state.catalogueView); } catch (error) { /* storage off */ }
      render();
      return;
    }
    if (action === 'filter') { state.itemsFilter = el.dataset.filter; render(); return; }
    if (action === 'cat') {
      readDraftFromDom();
      draft.category = el.dataset.cat;
      render();
      return;
    }
    if (action === 'add-cat') {
      readDraftFromDom();
      state.addingCategory = true;
      state.focus = 'f-newcat';
      render();
      return;
    }
    if (action === 'commit-cat') { commitCategory(); return; }
    if (action === 'delete-ask') {
      const item = findItem(id);
      ask({
        title: 'Delete this item?',
        body: (item ? item.name : 'It') + ' will leave the Trolley and Shop on this phone.',
        confirm: 'Delete',
        danger: true,
        run: () => deleteItem(id),
      });
      return;
    }
    if (action === 'reset-ask') {
      ask({
        title: 'Reset this trip?',
        body: 'In-basket marks are cleared. Nothing is deleted.',
        confirm: 'Reset trip',
        run: () => resetTrip(),
      });
      return;
    }
    if (action === 'starter-ask') {
      ask({
        title: 'Restore the starter trolley?',
        body: 'This replaces your items, photos and categories on this phone with the original Lidl trolley.',
        confirm: 'Replace',
        danger: true,
        run: () => restoreStarter(),
      });
      return;
    }
    if (action === 'export') { exportBackup(); return; }
    if (action === 'import') {
      const input = document.getElementById('import-file');
      if (input) input.click();
      return;
    }
    if (action === 'dialog-cancel') { dialog = null; render(); return; }
    if (action === 'dialog-ok') {
      const run = dialog && dialog.run;
      const emptyTick = dialog && dialog.haptic === 'empty';
      const finish = () => {
        dialog = null;
        if (emptyTick) hapticPulse([20, 40, 20]);
        if (run) run();
        else render();
      };
      if (event.target.closest('.htick')) afterTick(finish);
      else finish();
      return;
    }
    if (action === 'undo' && undoFn) {
      const run = undoFn;
      undoFn = null;
      state.toast = null;
      window.clearTimeout(toastTimer);
      run();
      return;
    }
    if (action === 'reload') location.reload();
  }

  function onInput(event) {
    if (event.target.id === 'search') {
      state.search = event.target.value;
      render();
      return;
    }
    if (event.target.id === 'f-price' || event.target.id === 'f-name') {
      readDraftFromDom();
      const cta = document.querySelector('.sheet .cta');
      if (cta && draft && !draft.id) {
        const pence = parsePounds(draft.price);
        cta.textContent = 'Add to Trolley' + (pence == null ? '' : ' · ' + money(pence * draft.qty));
      }
    }
  }

  function onChange(event) {
    if (event.target.id === 'photo-camera' || event.target.id === 'photo-library') onPhoto(event.target);
    if (event.target.id === 'import-file') onImportFile(event.target);
  }

  function onSubmit(event) {
    if (event.target.id === 'edit-form') {
      event.preventDefault();
      saveItem();
    }
  }

  function onKeydown(event) {
    if (event.key === 'Enter' && event.target.id === 'f-newcat') {
      event.preventDefault();
      commitCategory();
      return;
    }
    if (event.key === 'Escape') {
      if (dialog) { dialog = null; render(); }
      else if (state.sheet) closeSheet();
      else if (state.view === 'detail') closeDetail();
    }
  }

  async function boot() {
    renderBoot('Opening Trolley…');
    try {
      await openDb();
      const seeded = await db.getMeta('seeded');
      if (!seeded) {
        renderBoot('Setting up Trolley…');
        await seedAll((done, total) => renderBoot('Setting up Trolley… ' + done + ' / ' + total));
      }
      await loadState();
      try {
        await migrateLurpakSize();
      } catch (error) {
        console.error(error);
      }
      try {
        await migrateSeedItems();
      } catch (error) {
        console.error(error);
      }
      try {
        await migrateUnitPrices();
      } catch (error) {
        console.error(error);
      }
      const imageVersion = await db.getMeta('seedImageVersion');
      if (seeded && imageVersion !== SEED_IMAGE_VERSION) {
        try {
          renderBoot('Updating photos…');
          await migrateSeedImages();
        } catch (error) {
          console.error(error);
        }
      }
      state.ready = true;
      render();
    } catch (error) {
      console.error(error);
      renderBootError(error && error.message ? error.message : String(error));
    }
  }

  function onPointerDown(event) {
    if (state.view === 'detail' && !state.sheet && !dialog) {
      const detail = event.target.closest('.detail');
      if (detail && app.contains(detail)) {
        gesture = {
          kind: 'detail',
          x: event.clientX,
          y: event.clientY,
          t: Date.now(),
          pointerId: event.pointerId,
          dragging: false,
          lastX: 0,
          captured: false,
        };
        return;
      }
    }
  }

  function onPointerMove(event) {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (gesture.kind === 'detail') {
      if (!gesture.dragging) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (dx <= 0 || Math.abs(dy) > Math.abs(dx)) {
          gesture = null;
          return;
        }
        gesture.dragging = true;
        const cap = app.querySelector('.detail');
        if (cap && !gesture.captured) {
          try { cap.setPointerCapture(event.pointerId); gesture.captured = true; } catch (error) { /* synthetic pointers */ }
        }
      }
      event.preventDefault();
      const detail = app.querySelector('.detail');
      if (!detail) return;
      const x = Math.max(0, dx);
      gesture.lastX = x;
      detail.style.transition = 'none';
      detail.style.transform = 'translateX(' + x + 'px)';
      return;
    }
  }

  function onPointerUp(event) {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const current = gesture;
    gesture = null;
    if (!current.dragging) return;
    suppressClick = true;
    window.setTimeout(() => { suppressClick = false; }, 220);
    if (current.kind === 'detail') {
      const detail = app.querySelector('.detail');
      if (!detail) return;
      const width = detail.offsetWidth || 360;
      const fastFlick = current.lastX >= 45 && (Date.now() - current.t) < 260;
      if (event.type !== 'pointercancel' && (current.lastX >= Math.min(110, width * 0.28) || fastFlick)) {
        detail.style.transition = 'transform .2s cubic-bezier(.22,1,.36,1)';
        detail.style.transform = 'translateX(100%)';
        window.setTimeout(() => {
          if (state.view === 'detail') closeDetail();
        }, 190);
        return;
      }
      detail.style.transition = '';
      detail.style.transform = '';
      return;
    }
  }

  const DOUBLE_TAP_MS = 300;
  let activeTap = null;
  let lastTap = null;
  let rowHaptic = null;
  let rowHapticTimer = 0;
  let pendingBasket = null;

  function trolleyTapRow(target) {
    if (!(target instanceof Element) || state.view !== 'list' || state.sheet || dialog || !state.ready) return null;
    const row = target.closest('.row[data-trolley-row]');
    if (!row || !app.contains(row)) return null;
    if (target.closest('.row-haptic')) return row;
    for (let el = target; el && el !== row; el = el.parentElement) {
      if (el.matches('button, a, input, select, textarea, label, .stepper, .bigstep, .heart, [data-action], [contenteditable="true"]')) return null;
    }
    return row;
  }

  function removeRowHaptic() {
    clearTimeout(rowHapticTimer);
    rowHapticTimer = 0;
    if (rowHaptic) rowHaptic.remove();
    rowHaptic = null;
  }

  // Only the second tap of a possible double tap lands on the haptic switch.
  // Sub-controls are stacked above it, so they keep their own taps.
  function armRowHaptic(id) {
    removeRowHaptic();
    const row = [...app.querySelectorAll('.row[data-trolley-row]')].find((el) => el.dataset.id === id);
    if (!row || state.view !== 'list') return;
    row.insertAdjacentHTML('beforeend', hapticTickHtml().replace('class="htick"', 'class="htick row-haptic"'));
    rowHaptic = row.lastElementChild;
    const remaining = lastTap ? Math.max(0, DOUBLE_TAP_MS - (performance.now() - lastTap.endTime)) : 0;
    rowHapticTimer = setTimeout(removeRowHaptic, remaining);
  }

  function resetRowTaps() {
    activeTap = null;
    lastTap = null;
    removeRowHaptic();
  }

  function finishPendingBasket() {
    if (!pendingBasket) return;
    const pending = pendingBasket;
    pendingBasket = null;
    clearTimeout(pending.timer);
    hapticPulse(10);
    toggleBasket(pending.id);
  }

  document.addEventListener('pointerdown', (event) => {
    if (pendingBasket) {
      removeRowHaptic();
      finishPendingBasket();
    }
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) {
      resetRowTaps();
      return;
    }
    const row = trolleyTapRow(event.target);
    if (!row) {
      resetRowTaps();
      return;
    }
    const viaHaptic = !!event.target.closest('.row-haptic');
    if (rowHaptic) {
      clearTimeout(rowHapticTimer);
      rowHapticTimer = 0;
    }
    activeTap = {
      pointerId: event.pointerId,
      id: row.dataset.id,
      row,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      type: event.pointerType,
      viaHaptic,
      moved: false,
    };
  }, true);

  document.addEventListener('pointermove', (event) => {
    if (!activeTap || event.pointerId !== activeTap.pointerId) return;
    if (Math.hypot(event.clientX - activeTap.x, event.clientY - activeTap.y) > 12) activeTap.moved = true;
  }, { capture: true, passive: true });

  document.addEventListener('pointerup', (event) => {
    if (!activeTap || event.pointerId !== activeTap.pointerId) return;
    const tap = activeTap;
    activeTap = null;
    const distance = Math.hypot(event.clientX - tap.x, event.clientY - tap.y);
    const row = trolleyTapRow(event.target);
    if (tap.moved || distance > 12 || event.timeStamp - tap.time > 600 ||
        !row || row.dataset.id !== tap.id || !tap.row.isConnected) {
      resetRowTaps();
      return;
    }
    const previous = lastTap;
    const isDouble = previous && previous.id === tap.id &&
      tap.time >= previous.endTime &&
      tap.time - previous.endTime <= DOUBLE_TAP_MS &&
      Math.hypot(tap.x - previous.x, tap.y - previous.y) <= 30;
    if (!isDouble) {
      removeRowHaptic();
      lastTap = {
        id: tap.id,
        x: event.clientX,
        y: event.clientY,
        endTime: event.timeStamp,
        touch: tap.type !== 'mouse',
      };
      return;
    }
    lastTap = null;
    if (tap.viaHaptic && rowHaptic && rowHaptic.isConnected) {
      pendingBasket = {
        id: tap.id,
        timer: setTimeout(() => {
          removeRowHaptic();
          finishPendingBasket();
        }, 120),
      };
    } else {
      removeRowHaptic();
      hapticPulse(10);
      toggleBasket(tap.id);
    }
  }, true);

  document.addEventListener('pointercancel', resetRowTaps, true);
  document.addEventListener('scroll', () => {
    if (activeTap || lastTap) resetRowTaps();
  }, { capture: true, passive: true });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const tick = target.closest('.row-haptic');
    if (tick) {
      event.stopPropagation();
      if (target.matches('.htick input')) return;
      const pending = pendingBasket;
      if (pending) {
        afterTick(finishPendingBasket);
      } else {
        event.preventDefault();
        removeRowHaptic();
      }
      return;
    }
    const row = trolleyTapRow(target);
    if (row) {
      event.stopPropagation();
      // Arm after the first tap's click, so that first tap never activates the switch.
      if (lastTap && lastTap.touch && lastTap.id === row.dataset.id && !activeTap) {
        armRowHaptic(lastTap.id);
      }
      return;
    }
    if (lastTap) resetRowTaps();
  }, true);

  app.addEventListener('dblclick', (event) => {
    if (trolleyTapRow(event.target)) event.preventDefault();
  });
  app.addEventListener('contextmenu', (event) => {
    if (trolleyTapRow(event.target)) event.preventDefault();
  });
  app.addEventListener('selectstart', (event) => {
    if (event.target instanceof Element && event.target.closest('.row[data-trolley-row]')) event.preventDefault();
  });

  app.addEventListener('click', onClick);
  app.addEventListener('input', onInput);
  app.addEventListener('change', onChange);
  app.addEventListener('submit', onSubmit);
  app.addEventListener('pointerdown', onPointerDown);
  app.addEventListener('pointermove', onPointerMove, { passive: false });
  app.addEventListener('pointerup', onPointerUp);
  app.addEventListener('pointercancel', onPointerUp);
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('pageshow', () => window.scrollTo(0, 0));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') window.scrollTo(0, 0);
  });

  function watchForUpdates() {
    if (!('serviceWorker' in navigator)) return;
    let hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) {
        state.updateReady = true;
        if (state.ready) render();
      }
      hadController = true;
    });
  }

  async function bootThenCache() {
    watchForUpdates();
    await boot();
    if (!('serviceWorker' in navigator)) return;
    try {
      await navigator.serviceWorker.register('sw.js');
    } catch (error) {
      console.error(error);
    }
  }

  bootThenCache();
})();
