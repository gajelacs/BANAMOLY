import { useCallback, useEffect, useRef, useState } from 'react';
import './app.css';

// =============================================================
// AREA KUSTOMISASI BANAMOLY — GANTI DATA DI BAGIAN INI
// =============================================================

// 1) EDIT INFORMASI BISNIS DI SINI.
const BRAND_INFO = {
  phone: '0821-2222-2222', // GANTI dengan nomor WhatsApp/kontak Banamoly
  whatsapp: '6282122222222', // GANTI dengan nomor WhatsApp format internasional tanpa tanda +
  location: 'Mulyosari', // GANTI lokasi/alamat usaha
  openingHours: 'Senin–Sabtu, 09.00–18.00 WIB', // GANTI jam operasional
  producer: 'Civva - Owner of Banamoly', // GANTI nama produsen
  founded: '2025', // GANTI tahun berdiri Banamoly
  instagram: '@banamoly', // GANTI akun Instagram
};

// 2) EDIT HARGA DI SINI. Semua nominal dalam Rupiah.
// Harga berikut hanya contoh/simulasi, silakan sesuaikan dengan harga jual Banamoly.
const PRICING = {
  base: 15000,
  glazes: {
    strawberry: { label: 'Strawberry', price: 3000, color: '#f7b6c4', emoji: '🍓' },
    chocolate: { label: 'Chocolate', price: 3500, color: '#9a6247', emoji: '🍫' },
    vanilla: { label: 'Vanilla', price: 2500, color: '#f4df9e', emoji: '🍦' }
  },
  toppings: {
    oreo: { label: 'Oreo', price: 3000, emoji: '🍪' },
    lotus: { label: 'Lotus', price: 4000, emoji: '🍯' },
    meses: { label: 'Meses', price: 2000, emoji: '🍫' },
    cheese: { label: 'Keju', price: 3000, emoji: '🧀' },
    chocolate: { label: 'Cokelat', price: 3000, emoji: '🍫' }
  },
  signature: {
    lotus: { label: 'Lotus Signature', description: 'Banana pudding creamy dengan crumble Lotus yang crunchy.', price: 28000, emoji: '🍯' },
    oreo: { label: 'Oreo Signature', description: 'Perpaduan pudding lembut, pisang, dan remahan Oreo.', price: 26000, emoji: '🍪' },
    chocolate: { label: 'Chocolate Signature', description: 'Chocolate pudding dengan sentuhan cokelat yang rich.', price: 27000, emoji: '🍫' }
  }
};

// 3) EDIT NAMA FILE FOTO PRODUK DI SINI.
// Letakkan file foto di: frontend/public/images/
// Contoh: frontend/public/images/banana-base.png → tulis '/images/banana-base.png' di bawah.
const PRODUCT_IMAGES = {
  base: '/images/banana-base.webp', // FOTO ASLI BANANA PUDDING DARI USER
  glazes: {
    strawberry: '/images/glaze-strawberry.png', // FOTO GLAZE STRAWBERRY
    chocolate: '/images/glaze-chocolate.png', // FOTO GLAZE CHOCOLATE
    vanilla: '/images/glaze-vanilla.png' // FOTO GLAZE VANILLA
  },
  toppings: {
    oreo: '/images/topping-oreo.png', // FOTO TOPPING OREO
    lotus: '/images/topping-lotus.png', // FOTO TOPPING LOTUS
    meses: '/images/topping-meses.png', // FOTO TOPPING MESES
    cheese: '/images/topping-keju.png', // FOTO TOPPING KEJU
    chocolate: '/images/topping-cokelat.png' // FOTO TOPPING COKELAT
  },
  signature: {
    lotus: '/images/signature-lotus.webp?v=20261216', // FOTO ASLI SIGNATURE LOTUS DARI USER
    oreo: '/images/signature-oreo.webp?v=20261216', // FOTO ASLI SIGNATURE OREO DARI USER
    chocolate: '/images/signature-chocolate.webp?v=20261216' // FOTO ASLI SIGNATURE CHOCOLATE DARI USER
  }
};

// Foto lokal beresolusi asli diprioritaskan untuk tiga menu signature utama.
// Menu lain (misalnya seasonal) tetap menggunakan foto dari database.
const getMenuProductImage = (item) => {
  if (!item) return '';
  return PRODUCT_IMAGES.signature[item.item_key] || item.image || '';
};

// 4) EDIT BIAYA PENGIRIMAN DAN KONFIGURASI GOOGLE MAPS DI SINI.
const GOOGLE_MAPS_API_KEY = 'AIzaSyBV2KUikKy8d6ubBnbxb1aVo5TIDDvVsj4'; // WAJIB DIISI agar Google Maps interaktif aktif.
const DEFAULT_MAP_CENTER = { lat: -7.2575, lng: 112.7521 }; // TITIK AWAL DEMO: Surabaya. Ubah sesuai area layanan Banamoly.

// 5) TARUH FOTO QRIS DI frontend/public/images/qris-banamoly.png.
const QRIS_IMAGE = '/images/qris-banamoly.png'; // GANTI nama/path file jika nama foto QRIS berbeda.

// 6) KUSTOMISASI FOTO LATAR SETIAP SECTION HOME DI SINI.
// Ganti path dengan file lain di frontend/public/images/ untuk mengubah foto section.
const HOME_SECTION_IMAGES = {
  hero: '/images/banamoly-packaging.webp',
  story: '/images/banamoly-monkey.gif',
  build: '/images/signature-lotus.webp',
  menu: '/images/signature-oreo.webp',
  about: '/images/banana-base.webp',
  intro: '/images/signature-chocolate.webp',
  closing: '/images/banamoly-packaging.webp'
};
// Helper ini mengirim path foto ke CSS sebagai custom property per section.
const homeImageStyle = (section) => ({ '--home-section-photo': `url("${HOME_SECTION_IMAGES[section]}")` });

// Nilai cadangan dipakai jika API pengaturan pengantaran belum dapat diakses.
const DEFAULT_DELIVERY_SETTINGS = {
  ownerHours: '09:00–17:00 WIB',
  ownerSlots: ['09:00-11:00', '11:00-13:00', '13:00-15:00', '15:00-17:00'],
  ownerFee: 8000,
  gojekNote: 'Ongkir mengikuti tarif aplikasi Gojek/GoSend dan dibayarkan sesuai instruksi driver.'
};

const formatRupiah = (value) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(value);

function ProductImage({ src, alt, emoji = '🍌', className = '' }) {
  const [failedSrc, setFailedSrc] = useState('');

  if (failedSrc === src || !src) {
    return <div className={`product-image-fallback ${className}`} role="img" aria-label={alt}>{emoji}</div>;
  }

  return (
    <img
      className={`product-image ${className}`}
      src={src}
      alt={alt}
      onError={() => setFailedSrc(src)}
    />
  );
}


function loadGoogleMaps(apiKey) {
  if (window.google?.maps) return Promise.resolve(window.google);
  if (window.__banamolyMapsPromise) return window.__banamolyMapsPromise;

  window.__banamolyMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.onload = () => window.google?.maps ? resolve(window.google) : reject(new Error('Google Maps gagal dimuat.'));
    script.onerror = () => reject(new Error('Google Maps tidak dapat dimuat. Periksa API Key dan koneksi internet.'));
    document.head.appendChild(script);
  });

  return window.__banamolyMapsPromise;
}


function GoogleMapPicker({ apiKey, onLocationChange }) {
  const mapElement = useRef(null);
  const onLocationChangeRef = useRef(onLocationChange);

  const [mapStatus, setMapStatus] = useState(
    !apiKey || apiKey.includes('MASUKKAN_')
      ? 'missing-key'
      : 'loading'
  );
  const [mapError, setMapError] = useState('');

  useEffect(() => {
    onLocationChangeRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!apiKey || apiKey.includes('MASUKKAN_')) {
      return undefined;
    }

    let isMounted = true;
    let mapInstance;
    let marker;
    let mapClickListener;
    let markerDragListener;

    loadGoogleMaps(apiKey)
      .then((google) => {
        if (!isMounted || !mapElement.current) return;

        mapInstance = new google.maps.Map(mapElement.current, {
          center: DEFAULT_MAP_CENTER,
          zoom: 15,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          clickableIcons: false,
          gestureHandling: 'greedy'
        });

        marker = new google.maps.Marker({
          position: DEFAULT_MAP_CENTER,
          map: mapInstance,
          draggable: true,
          title: 'Geser pin ke lokasi pengantaran'
        });

        const geocoder = new google.maps.Geocoder();

        // Mengubah koordinat Maps menjadi alamat.
        const updateSelectedLocation = (latLng) => {
          if (!latLng) return;

          const point = {
            lat: typeof latLng.lat === 'function'
              ? latLng.lat()
              : latLng.lat,
            lng: typeof latLng.lng === 'function'
              ? latLng.lng()
              : latLng.lng
          };

          onLocationChangeRef.current({
            ...point,
            formattedAddress: 'Sedang mencari alamat...'
          });

          geocoder.geocode(
            { location: point },
            (results, status) => {
              if (!isMounted) return;

              if (status === 'OK' && results?.length > 0) {
                onLocationChangeRef.current({
                  ...point,
                  formattedAddress: results[0].formatted_address
                });
              } else {
                let message = 'Alamat belum ditemukan. Silakan isi alamat manual.';

                if (status === 'REQUEST_DENIED') {
                  message = 'Akses Geocoding ditolak. Periksa API Key dan Geocoding API.';
                } else if (status === 'OVER_QUERY_LIMIT') {
                  message = 'Batas penggunaan Google Maps tercapai. Coba beberapa saat lagi.';
                } else if (status === 'ZERO_RESULTS') {
                  message = 'Alamat tidak ditemukan di titik ini. Coba geser pin sedikit.';
                } else if (status !== 'OK') {
                  message = `Gagal mencari alamat (${status}).`;
                }

                console.error('Geocoding error:', status);

                onLocationChangeRef.current({
                  ...point,
                  formattedAddress: message
                });
              }
            }
          );
        };

        // Ketika pelanggan mengetuk lokasi pada peta.
        mapClickListener = mapInstance.addListener('click', (event) => {
          if (!event.latLng) return;

          marker.setPosition(event.latLng);
          updateSelectedLocation(event.latLng);
        });

        // Ketika pelanggan menggeser pin merah.
        markerDragListener = marker.addListener('dragend', () => {
          updateSelectedLocation(marker.getPosition());
        });

        setMapStatus('ready');
      })
      .catch((error) => {
        if (!isMounted) return;

        setMapError(error.message);
        setMapStatus('error');
      });

    return () => {
      isMounted = false;
      mapClickListener?.remove();
      markerDragListener?.remove();
      marker?.setMap(null);
      mapInstance = null;
    };
  }, [apiKey]);

  return (
    <div className="map-picker-wrap">
      <div
        ref={mapElement}
        className="google-map"
        aria-label="Peta Google Maps untuk memilih alamat"
      />

      {mapStatus === 'loading' && (
        <div className="map-placeholder">
          <span className="map-placeholder-icon">🗺️</span>
          <strong>Menyiapkan peta...</strong>
        </div>
      )}

      {mapStatus === 'missing-key' && (
        <div className="map-placeholder map-placeholder--setup">
          <span className="map-placeholder-icon">📍</span>
          <strong>Google Maps belum diaktifkan</strong>
          <p>Masukkan Google Maps API Key pada variabel GOOGLE_MAPS_API_KEY.</p>
          <a
            href="https://console.cloud.google.com/google/maps-apis"
            target="_blank"
            rel="noreferrer"
          >
            Buka Google Maps Platform ↗
          </a>
        </div>
      )}

      {mapStatus === 'error' && (
        <div className="map-placeholder map-placeholder--setup">
          <span className="map-placeholder-icon">⚠️</span>
          <strong>Peta belum dapat dimuat</strong>
          <p>{mapError}</p>
        </div>
      )}

      {mapStatus === 'ready' && (
        <p className="map-helper">
          Ketuk peta untuk meletakkan pin, atau geser pin merah
          ke lokasi pengantaran.
        </p>
      )}
    </div>
  );
}

function Header({ page, setPage, onOrder, canInstall, onInstall }) {
  // [CHEATSHEET] State ini membuka dan menutup menu navigasi pada layar HP.
  const [menuOpen, setMenuOpen] = useState(false);
  // [CHEATSHEET] Pindah halaman utama dan mengembalikan scroll ke atas.
  const navigate = (target) => {
    setPage(target);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  // [CHEATSHEET] Our Menu dan About Us adalah section di Halaman 1, bukan halaman terpisah.
  const scrollToHomeSection = (sectionId) => {
    setMenuOpen(false);
    const scrollToSection = () => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (page !== 'home') {
      setPage('home');
      window.setTimeout(scrollToSection, 140);
    } else scrollToSection();
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand-lockup" onClick={() => navigate('home')} aria-label="Banamoly beranda">
          <span className="brand-mark">b<span>🍌</span></span>
          <span className="brand-name">banamoly<small>a little banana happiness</small></span>
        </button>
        <button className="mobile-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Buka navigasi">☰</button>
        <nav className={`main-nav ${menuOpen ? 'main-nav--open' : ''}`}>
          <button className={page === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('home')}>Home</button>
          <button className="nav-link" onClick={() => scrollToHomeSection('home-menu')}>Our Menu</button>
          <button className="nav-link" onClick={() => scrollToHomeSection('about')}>About Us</button>
          {canInstall && <button className="nav-install-button" onClick={onInstall}>Install App ↓</button>}
          <button className="nav-order-button" onClick={() => { onOrder(); navigate('order'); }}>Order Now <span>↗</span></button>
        </nav>
      </div>
    </header>
  );
}

function HomePage({ onOrder, menuItems }) {
  const [expandedStories, setExpandedStories] = useState([]);
  // Mengontrol detail tambahan pada setiap kartu produk di section Our Menu.
  const [expandedMenu, setExpandedMenu] = useState([]);

  const toggleMenuDetail = (id) => {
    setExpandedMenu((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  };

  const toggleStory = (index) => {
    setExpandedStories((current) => current.includes(index)
      ? current.filter((item) => item !== index)
      : [...current, index]);
  };

  const scrollToStory = () => {
    document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' });
  };

  // [CHEATSHEET] Home section Our Menu memakai data database agar harga selalu mengikuti CRUD owner.
  const homeMenuFallback = Object.entries(PRICING.signature).map(([key, item]) => ({
    id: key, item_key: key, name: item.label, description: item.description,
    price: item.price, image: PRODUCT_IMAGES.signature[key], emoji: item.emoji, active: true
  }));
  const homeMenuItems = (menuItems?.length ? menuItems : homeMenuFallback)
    .filter((item) => item.active !== false && item.category !== 'diy');

  const stories = [
    {
      image: '/images/story-1.png',
      title: 'Berawal dari tugas kuliah',
      text: 'Banamoly bermula dari sebuah tugas perkuliahan dan ide sederhana untuk membuat dessert yang punya ciri khas.',
      more: 'Dari menyusun konsep, mengenali peluang, sampai memilih banana pudding sebagai produk utama, semuanya menjadi langkah pertama perjalanan kami.'
    },
    {
      image: '/images/story-2.png',
      title: 'Eksperimen rasa',
      text: 'Kami mulai mencoba berbagai bahan, rasa, glaze, dan topping untuk menemukan kombinasi yang paling pas.',
      more: 'Setiap percobaan menjadi proses belajar. Kami ingin menghadirkan pudding yang lembut, creamy, dan tetap seru untuk dikreasikan.'
    },
    {
      image: '/images/story-3.png',
      title: 'Dari ide jadi bisnis',
      text: 'Tugas kuliah berkembang menjadi langkah nyata untuk memperkenalkan Banamoly kepada lebih banyak orang.',
      more: 'Masukan dari orang sekitar membantu kami menyempurnakan produk, kemasan, dan cara Banamoly berinteraksi dengan pelanggan.'
    },
    {
      image: '/images/story-4.png',
      title: 'Terus bertumbuh',
      text: 'Banamoly terus berkembang dengan satu tujuan: membagikan momen manis lewat setiap sendok pudding.',
      more: 'Kami ingin terus berinovasi, menjaga kualitas, dan menciptakan pengalaman yang membuat pelanggan ingin kembali.'
    }
  ];

  return (
    <main className="home-page">
      <section className="home-hero home-photo-fade home-photo-fade--cream" style={homeImageStyle('hero')}>
        <div className="home-hero-copy">
          <div className="home-eyebrow">
            <span className="home-eyebrow-dot" />
            HANDCRAFTED WITH BANANA LOVE
          </div>
          <h1>Good mood<br />starts with<br /><span>banana.</span></h1>
          <p className="home-description">
            Lembut, creamy, dan penuh kebahagiaan. Kenalan dengan banana pudding
            yang bisa kamu racik sesuai selera.
          </p>
          <div className="home-hero-actions">
            <button className="button button-primary" onClick={onOrder}>
              Racik pudding-ku <span>↗</span>
            </button>
            <button className="text-link" onClick={scrollToStory}>
              Kenali cerita kami <span>↓</span>
            </button>
          </div>
          <p className="home-hero-note"><span>✦</span> Made fresh, made with love.</p>
        </div>

        <div className="home-hero-art" aria-label="Maskot Banamoly dan banana pudding">
          <div className="home-sun" />
          <div className="home-orbit home-orbit-one"><span>🍌</span></div>
          <div className="home-orbit home-orbit-two"><span>✦</span></div>
          <div className="home-product-card">
            <div className="home-product-visual">
              <img
                className="home-mascot"
                src="/images/banamoly-monkey.gif"
                alt="Maskot pixel Banamoly sedang memeluk pisang"
              />
            </div>
            <div className="home-product-caption">
              <strong>banamoly</strong>
              <small>sweetness in every spoon</small>
            </div>
          </div>
          <div className="home-sticker">HAPPY<br />BITE!</div>
          <div className="home-floating-chip home-chip-left">100% happy bites</div>
          <div className="home-floating-chip home-chip-right"><span>💗</span> made your way</div>
          <span className="home-sparkle home-sparkle-one">✳</span>
          <span className="home-sparkle home-sparkle-two">✦</span>
        </div>
  
      </section>

      <div className="home-intro-strip home-intro-strip--plain">
  <p>
    ONE SPOON, <span>ENDLESS SMILES.</span>
  </p>
</div>

      <section className="home-story-section home-photo-fade home-photo-fade--cream" id="story" style={homeImageStyle('story')}>
        <div className="home-section-heading">
          <div>
            <div className="section-kicker">THE STORY OF BANAMOLY</div>
            <h2>From a class project<br /><span>to a sweet little business.</span></h2>
          </div>
          <aside className="home-story-note">
            <span className="home-story-note-label">✳ CATATAN KAMI</span>
            <p>
              Setiap bisnis punya cerita. Banamoly tumbuh dari tugas kuliah,
              eksperimen kecil, dan semangat untuk membagikan dessert yang bikin
              hari terasa lebih manis.
            </p>
          </aside>
        </div>

        <div className="home-story-grid">
          {stories.map((story, index) => {
            const isExpanded = expandedStories.includes(index);
            return (
              <article className={`home-story-card${isExpanded ? ' is-expanded' : ''}`} key={story.number}>
                <div className="home-story-topline">
                  <span>{story.number}</span><span aria-hidden="true">✳</span>
                </div>
                <div className="home-story-art"><img src={story.image} alt={story.title} loading="lazy" /></div>
                <h3>{story.title}</h3>
                <p>{story.text}</p>
                {isExpanded && <p className="home-story-extra">{story.more}</p>}
                <button
                  className="home-story-more"
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleStory(index)}
                >
                  {isExpanded ? 'Show less' : 'Show more'}
                  <span className={isExpanded ? 'is-open' : ''}>⌄</span>
                </button>
              </article>
            );
          })}
        </div>
        <div className="home-story-footnote">A LITTLE PROJECT THAT GREW INTO A SWEET JOURNEY <span>✳</span></div>
      </section>

      <section className="home-build-banner home-photo-fade home-photo-fade--gold" style={homeImageStyle('build')}>
        <div className="home-build-copy">
          <div className="section-kicker">YOUR DESSERT, YOUR RULES</div>
          <h2>Make it yours.<br /><span>Make it Banamoly.</span></h2>
          <p>
            Pilih glaze favorit, tambahkan topping sesukamu, lalu nikmati
            banana pudding yang kamu racik sendiri.
          </p>
          <button className="button button-dark" onClick={onOrder}>
            Build your pudding <span>↗</span>
          </button>
        </div>
        <div className="home-build-visual">
          <div className="home-build-circle home-build-circle-one" />
          <div className="home-build-circle home-build-circle-two" />
          <ProductImage src={PRODUCT_IMAGES.signature.lotus} alt="Signature banana pudding Banamoly" emoji="🍮" />
          <span className="home-build-sticker">PICK<br />YOUR<br />MOOD</span>
          <span className="home-build-doodle">✳</span>
        </div>
      </section>

      <section className="home-menu-section home-photo-fade home-photo-fade--cream" id="home-menu" style={homeImageStyle('menu')}>
        <div className="home-menu-inner">
          <div className="home-menu-heading">
            <div className="home-menu-heading-copy">
              <div className="section-kicker">A LITTLE SOMETHING FOR EVERY CRAVING</div>
              <h2>Meet your new<br /><span>favourite pudding.</span></h2>
              <p>
                Dibuat dengan banana pudding yang lembut, pilihan rasa yang
                familiar, dan topping yang bikin setiap cup punya ceritanya sendiri.
              </p>
            </div>
            <div className="home-menu-heading-side">
              
            </div>
          </div>

          <div className="home-menu-grid">
            {homeMenuItems.map((item, index) => (
              <article className={`home-menu-card home-menu-card--${item.item_key}`} key={item.id}>
                <div className="home-menu-card-photo">
                  <ProductImage
                    src={getMenuProductImage(item)}
                    alt={`${item.name} Banamoly`}
                    emoji={item.emoji || '🍌'}
                  />
                  <span className="home-menu-card-number">0{index + 1}</span>
                </div>
                <div className="home-menu-card-content">
                  <div className="home-menu-card-meta">
                    <span className={`home-menu-flavour home-menu-flavour--${item.item_key}`}>
                      {item.item_key === 'lotus' ? 'CARAMEL CRUNCH' : item.item_key === 'oreo' ? 'COOKIE CLASSIC' : 'SIGNATURE'}
                    </span>
                    <strong>{formatRupiah(item.price)}</strong>
                  </div>
                  <h3>{item.name.replace(' Signature', '')}</h3>
                  <p>{item.description}</p>
                  {expandedMenu.includes(item.id) && (
                    <div className="home-menu-extra">
                      <strong>{item.name}</strong>
                      <p>{item.description || 'Banana pudding pilihan Banamoly, dibuat fresh setelah dipesan.'}</p>
                    </div>
                  )}
                  <button
                    type="button"
                    className="home-menu-order-link"
                    aria-expanded={expandedMenu.includes(item.id)}
                    onClick={() => toggleMenuDetail(item.id)}
                  >
                    {expandedMenu.includes(item.id) ? 'Read Less' : 'Read More'}
                    <span>{expandedMenu.includes(item.id) ? '↑' : '↓'}</span>
                  </button>
                  <button type="button" className="home-menu-order-link" onClick={onOrder}>
                    Order this <span>↗</span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="home-menu-diy-callout">
            <div className="home-menu-diy-mark" aria-hidden="true">🍌</div>
            <div className="home-menu-diy-copy">
              <span>IN THE MOOD TO GET CREATIVE?</span>
              <strong>Build your own banana pudding.</strong>
              <p>Pilih glaze dan topping favoritmu di menu DIY.</p>
            </div>
            <button type="button" onClick={onOrder}>Try DIY menu <span>↗</span></button>
          </div>
        </div>
      </section>

      <section className="about-section section-shell home-photo-fade home-photo-fade--cream" id="about" style={homeImageStyle('about')}>
        <div className="about-intro">
          <div className="section-kicker">A LITTLE ABOUT US</div>
          <h2>Hi, we're<br /><span>Banamoly!</span></h2>
          <p>
            Kami percaya dessert sederhana bisa menciptakan momen kecil yang
            menyenangkan. Yuk, kenalan lebih dekat dan temukan kami di sini.
          </p>
        </div>
        <div className="about-card-grid">
          <article className="about-card about-card--contact">
            <span className="about-icon">☎</span><small>CONTACT</small>
            <strong>{BRAND_INFO.phone}</strong>
            <a href={`https://wa.me/${BRAND_INFO.whatsapp}`} target="_blank" rel="noreferrer">Chat via WhatsApp ↗</a>
          </article>
          <article className="about-card">
            <span className="about-icon">⌖</span><small>OUR LOCATION</small>
            <strong>{BRAND_INFO.location}</strong>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BRAND_INFO.location)}`} target="_blank" rel="noreferrer">Find us on Maps ↗</a>
          </article>
          <article className="about-card">
            <span className="about-icon">◷</span><small>OPENING HOURS</small>
            <strong>{BRAND_INFO.openingHours}</strong>
            <span className="about-card-note">Cek media sosial untuk info terbaru.</span>
          </article>
          <article className="about-card">
            <span className="about-icon">✿</span><small>PRODUCED BY</small>
            <strong>{BRAND_INFO.producer}</strong>
            <span className="about-card-note">Made with love, just for you.</span>
          </article>
          <article className="about-card">
            <span className="about-icon">✦</span><small>ESTABLISHED</small>
            <strong>{BRAND_INFO.founded}</strong>
            <span className="about-card-note">A sweet beginning.</span>
          </article>
          <article className="about-card about-card--social">
            <span className="about-icon">♡</span><small>FOLLOW OUR JOURNEY</small>
            <strong>Let's be friends!</strong>
            <div className="social-links">
              <a href={`https://instagram.com/${BRAND_INFO.instagram.replace('@', '')}`} target="_blank" rel="noreferrer">Instagram ↗</a>
            </div>
          </article>
        </div>
      </section>

      <section className="closing-banner home-photo-fade home-photo-fade--gold" style={homeImageStyle('closing')}>
        <span>🍌</span><p>KEEP IT SWEET. KEEP IT BANAMOLY.</p><span>🍌</span>
      </section>
    </main>
  );
}


function OrderPage({ onCreateOrder, isSaving, errorMessage, menuItems, cart, onAddToCart, onRemoveFromCart, onUpdateCartQuantity, onMenuChanged }) {
  // [CHEATSHEET] Menentukan tab Signature atau DIY yang sedang dibuka pelanggan.
  const [mode, setMode] = useState('signature');
  // [CHEATSHEET] Menyimpan pilihan glaze, topping, produk signature, dan jumlah cup sementara.
  const [selectedGlaze, setSelectedGlaze] = useState('strawberry');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [selectedSignature, setSelectedSignature] = useState('lotus');
  const [quantity, setQuantity] = useState(1);
  // [CHEATSHEET] Mengontrol panel CRUD menu owner.
  const [showAdmin, setShowAdmin] = useState(false);
  // Panel admin hanya ditampilkan pada route khusus owner, bukan katalog pelanggan.
  const isAdminRoute = window.location.pathname.replace(/\/+$/, '') === '/admin';
  const [cartNotice, setCartNotice] = useState('');

  // [CHEATSHEET] Jika API aktif, gunakan menu dari database; jika tidak, tampilkan data awal.
  const fallbackMenu = Object.entries(PRICING.signature).map(([key, item]) => ({
    id: key, item_key: key, name: item.label, description: item.description, price: item.price,
    image: PRODUCT_IMAGES.signature[key], emoji: item.emoji, category: 'signature', active: true
  }));
  const availableMenu = (menuItems?.length ? menuItems : fallbackMenu).filter((item) => item.active !== false && item.category !== 'diy');
  const activeSignature = availableMenu.find((item) => item.item_key === selectedSignature) || availableMenu[0] || fallbackMenu[0];

  // [CHEATSHEET] Harga DIY dihitung otomatis dari base + glaze + seluruh topping terpilih.
  const diyUnitPrice = PRICING.base + PRICING.glazes[selectedGlaze].price
    + selectedToppings.reduce((total, topping) => total + PRICING.toppings[topping].price, 0);
  const unitPrice = mode === 'diy' ? diyUnitPrice : Number(activeSignature.price);
  const currentSubtotal = unitPrice * quantity;
  const cartSubtotal = cart.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantity), 0);

  // [CHEATSHEET] Membuat snapshot produk agar rincian tetap benar meskipun owner mengubah menu setelah checkout.
  const currentOrderItem = mode === 'diy' ? {
    type: 'DIY', name: 'DIY Banana Pudding', quantity, unitPrice,
    glazeKey: selectedGlaze, toppingKeys: selectedToppings,
    details: `Glaze ${PRICING.glazes[selectedGlaze].label} · ${selectedToppings.length ? selectedToppings.map((key) => PRICING.toppings[key].label).join(', ') : 'Tanpa topping'}`
  } : {
    type: 'Signature', menuItemId: activeSignature.id, name: activeSignature.name,
    quantity, unitPrice, details: activeSignature.description
  };

  // [CHEATSHEET] Memilih atau membatalkan topping DIY.
  const toggleTopping = (key) => setSelectedToppings((current) => current.includes(key)
    ? current.filter((item) => item !== key) : [...current, key]);
  // [CHEATSHEET] Menambahkan pilihan saat ini ke keranjang yang disimpan di localStorage oleh komponen App.
  const addCurrentToCart = () => {
    onAddToCart(currentOrderItem);
    setCartNotice(`${currentOrderItem.name} ditambahkan ke keranjang.`);
    window.setTimeout(() => setCartNotice(''), 2400);
    setQuantity(1);
  };
  // [CHEATSHEET] Checkout hanya mengirim isi keranjang yang sudah dipilih pelanggan ke database.
  const checkoutCart = () => onCreateOrder({ items: cart, subtotal: cartSubtotal, deliveryFee: 0, total: cartSubtotal });

  return (
    <main className="menu-page page-shell">
      <section className="menu-intro">
        <div className="menu-intro-copy">
          <div className="menu-eyebrow"><span /> THE BANAMOLY MENU</div>
          <h1>Find your<br /><span>happy spoon.</span></h1>
          <p>Mau yang sudah jadi atau mau racik sendiri? Pilih pudding favoritmu, kami siapkan dengan penuh cinta.</p>
          <div className="menu-trust-points"><span><i>✓</i> Freshly prepared</span><span><i>✓</i> Real banana goodness</span></div>
          {isAdminRoute && (
            <button className="menu-admin-trigger" type="button" onClick={() => setShowAdmin(true)}>⚙ Kelola menu & data pesanan</button>
          )}
        </div>
        <div className="menu-intro-photo">
          <img src="/images/banamoly-packaging.webp" alt="Banana pudding Banamoly dalam kemasan aslinya" />
          <div className="menu-photo-caption"><span>MADE WITH LOVE</span><strong>A little treat for your day.</strong></div>
        </div>
      </section>

      <section className="menu-order-section" aria-label="Pilih menu Banamoly">
        <div className="menu-switcher-row">
          <div className="menu-switcher" role="tablist" aria-label="Jenis menu">
            <button type="button" className={mode === 'signature' ? 'menu-switch active' : 'menu-switch'} onClick={() => setMode('signature')} role="tab" aria-selected={mode === 'signature'}>
              <span className="menu-switch-title">Signature menu</span><small>Siap dinikmati</small>
            </button>
            <button type="button" className={mode === 'diy' ? 'menu-switch active' : 'menu-switch'} onClick={() => setMode('diy')} role="tab" aria-selected={mode === 'diy'}>
              <span className="menu-switch-title">Racik sendiri</span><small>Pilih glaze & topping</small>
            </button>
          </div>
          <div className="menu-made-note"><span>✳</span> Pilih, pesan, nikmati.</div>
        </div>

        <div className="menu-layout">
          <div className="menu-catalog">
            {mode === 'signature' ? (
              <section className="menu-catalog-section">
                <div className="menu-section-heading"><div><span className="menu-section-kicker">OUR CUSTOMER FAVOURITES</span><h2>Signature pudding</h2><p>Tiga rasa andalan. Tinggal pilih yang paling kamu suka.</p></div><span className="menu-count">{String(availableMenu.length).padStart(2, '0')} MENU</span></div>
                <div className="menu-product-grid">
                  {availableMenu.map((item, index) => (
                    <button type="button" key={item.id} className={`menu-product-card ${activeSignature?.id === item.id ? 'is-selected' : ''}`} onClick={() => setSelectedSignature(item.item_key)} aria-pressed={activeSignature?.id === item.id}>
                      <div className="menu-product-image">
                        <ProductImage src={getMenuProductImage(item)} alt={item.name} emoji={item.emoji || '🍌'} />
                        {activeSignature?.id === item.id && <span className="menu-selected-mark">✓ Dipilih</span>}
                        <span className="menu-image-number">{String(index + 1).padStart(2, '0')}</span>
                      </div>
                      <div className="menu-product-body">
                        <div className="menu-product-topline"><span className={`menu-flavour-tag menu-flavour-${item.item_key}`}>{item.item_key === 'lotus' ? 'CARAMEL CRUNCH' : item.item_key === 'oreo' ? 'COOKIE CLASSIC' : 'SIGNATURE'}</span><span className="menu-product-price">{formatRupiah(item.price)}</span></div>
                        <h3>{item.name.replace(' Signature', '')}</h3><p>{item.description}</p>
                        <span className="menu-select-link">{activeSignature?.id === item.id ? 'Dipilih untuk pesananmu' : 'Pilih menu ini'}<b>{activeSignature?.id === item.id ? '✓' : '→'}</b></span>
                      </div>
                    </button>
                  ))}
                  {!availableMenu.length && <p className="cart-empty">Belum ada menu aktif. Owner dapat menambahkan menu melalui panel kelola.</p>}
                </div>
                <p className="menu-photo-note">Foto produk menggunakan foto asli Banamoly.</p>
              </section>
            ) : (
              <section className="menu-catalog-section menu-diy-section">
                <div className="menu-section-heading"><div><span className="menu-section-kicker">MAKE IT YOURS</span><h2>Racik pudding-mu</h2><p>Ikuti tiga langkah sederhana untuk membuat kombinasi favoritmu.</p></div><span className="menu-count">DIY MENU</span></div>
                <div className="menu-diy-base">
                  <div className="menu-diy-base-photo"><ProductImage src={PRODUCT_IMAGES.base} alt="Classic banana pudding base" emoji="🍌" /></div>
                  <div className="menu-diy-base-info"><span className="menu-step-label">01 / THE BASE</span><h3>Classic Banana Pudding</h3><p>Banana, pudding cream, dan soft crumbs.</p><strong>{formatRupiah(PRICING.base)} <small>/ cup</small></strong></div>
                  <span className="menu-base-included"><i>✓</i> Termasuk</span>
                </div>
                <div className="menu-choice-section">
                  <div className="menu-choice-heading"><div><span className="menu-step-label">02 / PICK ONE</span><h3>Pilih glaze favorit</h3></div><small>Pilih 1 rasa</small></div>
                  <div className="menu-glaze-options">
                    {Object.entries(PRICING.glazes).map(([key, glaze]) => <button type="button" key={key} className={`menu-glaze-option ${selectedGlaze === key ? 'is-selected' : ''}`} onClick={() => setSelectedGlaze(key)} aria-pressed={selectedGlaze === key}>
                      <span className="menu-glaze-icon" style={{ '--glaze-color': glaze.color }}>{glaze.emoji}</span><span className="menu-option-copy"><strong>{glaze.label}</strong><small>+ {formatRupiah(glaze.price)}</small></span><span className="menu-radio">{selectedGlaze === key ? '✓' : ''}</span>
                    </button>)}
                  </div>
                </div>
                <div className="menu-choice-section menu-topping-section">
                  <div className="menu-choice-heading"><div><span className="menu-step-label">03 / ADD SOME CRUNCH</span><h3>Tambah topping</h3></div><small>Boleh pilih lebih dari satu</small></div>
                  <div className="menu-topping-options">
                    {Object.entries(PRICING.toppings).map(([key, topping]) => <button type="button" key={key} className={`menu-topping-option ${selectedToppings.includes(key) ? 'is-selected' : ''}`} onClick={() => toggleTopping(key)} aria-pressed={selectedToppings.includes(key)}>
                      <span className="menu-topping-emoji">{topping.emoji}</span><span className="menu-topping-name">{topping.label}</span><span className="menu-topping-price">+{formatRupiah(topping.price)}</span><span className="menu-topping-check">{selectedToppings.includes(key) ? '✓' : '+'}</span>
                    </button>)}
                  </div>
                  <p className="menu-topping-hint">{selectedToppings.length ? `${selectedToppings.length} topping dipilih.` : 'Belum pilih topping? Tidak apa-apa, pudding tetap bisa dipesan.'}</p>
                </div>
              </section>
            )}
            <div className="menu-help-note"><span>♡</span><p><strong>Made fresh after you order.</strong><br />Keranjang tersimpan otomatis di perangkat ini, jadi pilihanmu tidak hilang saat halaman dimuat ulang.</p></div>
          </div>

          <aside className="menu-order-summary menu-cart-summary">
            <div className="menu-summary-heading"><div><span className="menu-section-kicker">YOUR SELECTION</span><h2>Tambah pilihan</h2></div><span className="menu-summary-dot"><i /> Live</span></div>
            <div className="menu-summary-item">
              <div className="menu-summary-photo"><ProductImage src={mode === 'diy' ? PRODUCT_IMAGES.base : getMenuProductImage(activeSignature)} alt={mode === 'diy' ? 'DIY banana pudding' : activeSignature?.name || 'Banana pudding'} emoji={mode === 'diy' ? '🍌' : activeSignature?.emoji || '🍮'} /></div>
              <div className="menu-summary-item-copy"><strong>{mode === 'diy' ? 'DIY Banana Pudding' : activeSignature?.name || 'Pilih menu'}</strong><small>{mode === 'diy' ? `${PRICING.glazes[selectedGlaze].label} glaze${selectedToppings.length ? ` · ${selectedToppings.map((key) => PRICING.toppings[key].label).join(', ')}` : ' · tanpa topping'}` : activeSignature?.description}</small></div>
            </div>
            {mode === 'diy' && <div className="menu-summary-breakdown"><div><span>Classic base</span><strong>{formatRupiah(PRICING.base)}</strong></div><div><span>{PRICING.glazes[selectedGlaze].label} glaze</span><strong>{formatRupiah(PRICING.glazes[selectedGlaze].price)}</strong></div>{selectedToppings.map((key) => <div key={key}><span>{PRICING.toppings[key].label}</span><strong>{formatRupiah(PRICING.toppings[key].price)}</strong></div>)}</div>}
            <div className="menu-quantity-row"><div><strong>Jumlah cup</strong><small>Minimal 1, maksimal 20</small></div><div className="menu-quantity-control"><button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Kurangi jumlah">−</button><strong>{quantity}</strong><button type="button" onClick={() => setQuantity((value) => Math.min(20, value + 1))} aria-label="Tambah jumlah">+</button></div></div>
            <div className="menu-summary-total"><div><span>Harga per cup</span><strong>{formatRupiah(unitPrice)}</strong></div><div className="menu-subtotal"><span>Subtotal pilihan ini</span><strong>{formatRupiah(currentSubtotal)}</strong></div></div>
            <button className="button button-primary menu-checkout-button" type="button" onClick={addCurrentToCart} disabled={mode === 'signature' && !activeSignature}>Tambah ke keranjang <span>＋</span></button>
            {cartNotice && <p className="cart-notice" role="status">✓ {cartNotice}</p>}
            <div className="cart-divider" />
            <div className="menu-summary-heading cart-heading"><div><span className="menu-section-kicker">SAVED ON THIS DEVICE</span><h2>Keranjang ({cart.length})</h2></div><span className="cart-saved-label">● Tersimpan</span></div>
            {!cart.length ? <div className="cart-empty"><span>🛍️</span><strong>Keranjangmu masih kosong</strong><small>Tambahkan menu favoritmu untuk mulai memesan.</small></div> : (
              <div className="cart-items-list">
                {cart.map((item) => <div className="cart-item-row" key={item.cartKey}>
                  <div className="cart-item-info"><strong>{item.name}</strong><small>{item.details}</small><b>{formatRupiah(item.unitPrice * item.quantity)}</b></div>
                  <div className="cart-item-actions"><div className="cart-quantity-control"><button type="button" onClick={() => onUpdateCartQuantity(item.cartKey, Math.max(1, item.quantity - 1))}>−</button><span>{item.quantity}</span><button type="button" onClick={() => onUpdateCartQuantity(item.cartKey, Math.min(20, item.quantity + 1))}>+</button></div><button type="button" className="cart-remove-button" onClick={() => onRemoveFromCart(item.cartKey)} aria-label={`Hapus ${item.name}`}>Hapus</button></div>
                </div>)}
              </div>
            )}
            <div className="cart-total-row"><span>Total sementara</span><strong>{formatRupiah(cartSubtotal)}</strong></div>
            <p className="cart-shipping-note">Ongkir dipilih pada langkah alamat dan pengantaran.</p>
            {errorMessage && <div className="form-error">{errorMessage}</div>}
            <button className="button button-dark menu-checkout-button" type="button" onClick={checkoutCart} disabled={isSaving || cart.length === 0}>{isSaving ? 'Menyimpan pesanan...' : 'Checkout keranjang'} <span>→</span></button>
          </aside>
        </div>
      </section>
      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} onMenuChanged={onMenuChanged} />}
    </main>
  );
}

function AdminPanel({ onClose, onMenuChanged }) {
  // [CHEATSHEET] State panel owner: kunci admin, tab aktif, data menu/order, dan formulir CRUD.
  const [adminKey, setAdminKey] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('menu');
  const [menuRows, setMenuRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ name: '', description: '', price: '', image: '', emoji: '🍌', category: 'signature', active: true });

  // [CHEATSHEET] Semua request admin membawa kunci owner melalui header HTTP.
  const adminFetch = (url, options = {}) => fetch(url, { ...options, headers: { ...(options.headers || {}), 'x-admin-key': adminKey, ...(options.body ? { 'Content-Type': 'application/json' } : {}) } });
  // [CHEATSHEET] Login memeriksa kunci admin melalui endpoint daftar menu yang dilindungi.
  const login = async (event) => {
    event.preventDefault();
    try {
      const response = await adminFetch('/api/admin/menu');
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Akses admin ditolak.');
      setMenuRows(data.menu || []);
      setAuthenticated(true);
      setNotice('Akses owner berhasil dibuka.');
    } catch (error) { setNotice(error.message); }
  };
  // [CHEATSHEET] Memuat ulang data menu dan daftar transaksi dari database.
  const refreshMenu = async () => { const response = await adminFetch('/api/admin/menu'); const data = await response.json(); if (!response.ok) throw new Error(data.message); setMenuRows(data.menu || []); onMenuChanged(); };
  const refreshOrders = async () => { const response = await adminFetch('/api/admin/orders'); const data = await response.json(); if (!response.ok) throw new Error(data.message); setOrders(data.orders || []); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (authenticated && activeTab === 'orders') refreshOrders().catch((error) => setNotice(error.message)); }, [authenticated, activeTab]);

  // [CHEATSHEET] Mengisi formulir dengan data produk ketika owner menekan tombol Edit.
  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({ name: item.name, description: item.description, price: String(item.price), image: item.image, emoji: item.emoji, category: item.category, active: item.active });
    setNotice('Mode edit aktif. Ubah data lalu tekan Simpan perubahan.');
  };
  const resetForm = () => { setEditingId(null); setForm({ name: '', description: '', price: '', image: '', emoji: '🍌', category: 'signature', active: true }); };
  // [CHEATSHEET] CREATE/UPDATE: mengirim data formulir ke API sesuai mode tambah atau edit.
  const saveMenu = async (event) => {
    event.preventDefault();
    try {
      const response = await adminFetch(editingId ? `/api/admin/menu/${editingId}` : '/api/admin/menu', {
        method: editingId ? 'PATCH' : 'POST', body: JSON.stringify({ ...form, price: Number(form.price) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Data menu gagal disimpan.');
      setNotice(data.message); resetForm(); await refreshMenu();
    } catch (error) { setNotice(error.message); }
  };
  // [CHEATSHEET] DELETE: menonaktifkan menu; riwayat pesanan lama tetap tersimpan.
  const removeMenu = async (item) => {
    if (!window.confirm(`Nonaktifkan menu ${item.name}?`)) return;
    try {
      const response = await adminFetch(`/api/admin/menu/${item.id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Menu gagal dihapus.');
      setNotice(data.message); await refreshMenu();
    } catch (error) { setNotice(error.message); }
  };

  return (
    <div className="admin-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="admin-panel" role="dialog" aria-modal="true" aria-label="Panel pengelolaan Banamoly">
        <div className="admin-panel-header"><div><span className="section-kicker">BANAMOLY OWNER AREA</span><h2>Kelola toko</h2><p>Atur menu dan pantau pesanan yang tersimpan di database.</p></div><button type="button" className="admin-close" onClick={onClose} aria-label="Tutup panel">×</button></div>
        {!authenticated ? <form className="admin-login-form" onSubmit={login}><label className="field-label">Kunci admin owner<input type="password" value={adminKey} onChange={(event) => setAdminKey(event.target.value)} placeholder="Masukkan BANAMOLY_ADMIN_KEY" required /></label><button className="button button-dark" type="submit">Masuk ke panel owner →</button><small>Kunci admin diatur melalui file backend/.env.</small></form> : <>
          <div className="admin-tabs"><button type="button" className={activeTab === 'menu' ? 'active' : ''} onClick={() => setActiveTab('menu')}>CRUD Menu</button><button type="button" className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>Data Pesanan</button></div>
          {notice && <p className="admin-notice" role="status">{notice}</p>}
          {activeTab === 'menu' ? <div className="admin-content-grid">
            <form className="admin-menu-form" onSubmit={saveMenu}>
              <div className="admin-form-heading"><strong>{editingId ? 'Edit menu' : 'Tambah menu baru'}</strong><small>{editingId ? 'Perubahan akan disimpan ke SQLite.' : 'Produk baru langsung muncul di katalog pelanggan.'}</small></div>
              <label className="field-label">Nama menu<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
              <label className="field-label">Deskripsi<textarea rows="2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
              <label className="field-label">Harga (angka Rupiah)<input type="number" min="0" step="500" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label>
              <label className="field-label">Path foto produk<input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="/images/foto-menu.webp" /></label>
              <div className="admin-form-row"><label className="field-label">Emoji<input value={form.emoji} onChange={(event) => setForm({ ...form, emoji: event.target.value })} maxLength="4" /></label><label className="field-label">Kategori<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option value="signature">Signature</option><option value="seasonal">Seasonal</option></select></label></div>
              <label className="admin-active-toggle"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Tampilkan menu di katalog pelanggan</label>
              <div className="admin-form-actions"><button className="button button-dark" type="submit">{editingId ? 'Simpan perubahan' : 'Tambah menu'}</button>{editingId && <button className="button button-light" type="button" onClick={resetForm}>Batal edit</button>}</div>
            </form>
            <div className="admin-table-wrap"><div className="admin-table-heading"><strong>Daftar menu</strong><span>{menuRows.length} item</span></div><table className="admin-table"><thead><tr><th>Menu</th><th>Harga</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{menuRows.map((item) => <tr key={item.id}><td><strong>{item.name}</strong><small>{item.description}</small></td><td>{formatRupiah(item.price)}</td><td><span className={item.active ? 'admin-status active' : 'admin-status'}>{item.active ? 'Aktif' : 'Nonaktif'}</span></td><td><div className="admin-row-actions"><button type="button" onClick={() => startEdit(item)}>Edit</button><button type="button" onClick={() => removeMenu(item)}>{item.active ? 'Hapus' : 'Hapus'}</button></div></td></tr>)}</tbody></table></div>
          </div> : <div className="admin-orders-wrap"><div className="admin-table-heading"><strong>Transaksi masuk</strong><button type="button" onClick={() => refreshOrders().catch((error) => setNotice(error.message))}>↻ Refresh</button></div><div className="admin-table-scroll"><table className="admin-table admin-orders-table"><thead><tr><th>ID / Waktu</th><th>Pelanggan</th><th>Pesanan</th><th>Pengantaran</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><strong>{order.id}</strong><small>{new Date(order.createdAt).toLocaleString('id-ID')}</small></td><td>{order.customer?.name || 'Belum diisi'}<small>{order.customer?.phone || '—'}</small></td><td>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</td><td>{order.deliveryMethod === 'gojek' ? 'Gojek / GoSend' : order.deliveryMethod === 'owner' ? `Owner · ${order.deliverySlot || ''}` : 'Belum dipilih'}</td><td>{formatRupiah(order.total)}</td><td><span className="admin-status active">{order.status}</span></td></tr>)}</tbody></table>{!orders.length && <p className="cart-empty">Belum ada transaksi di database.</p>}</div></div>}
        </>}
      </section>
    </div>
  );
}

function PaymentPage({ order, onComplete, isSaving, errorMessage, deliveryConfig }) {
  // [CHEATSHEET] Menyimpan data penerima, nomor HP, alamat, dan metode pengantaran.
  const [customerName, setCustomerName] = useState(order?.customer?.name || '');
  const [customerPhone, setCustomerPhone] = useState(order?.customer?.phone || '');
  const [addressLabel, setAddressLabel] = useState('Rumah');
  const [addressDetail, setAddressDetail] = useState('');
  const [location, setLocation] = useState({ ...DEFAULT_MAP_CENTER, formattedAddress: '' });
  const [deliveryMethod, setDeliveryMethod] = useState('owner');
  const [deliverySlot, setDeliverySlot] = useState(deliveryConfig.ownerSlots?.[0] || '09:00-11:00');
  const [localError, setLocalError] = useState('');
  const [qrisImageFailed, setQrisImageFailed] = useState(false);

  // [CHEATSHEET] Jika owner mengganti slot di .env, pilih slot pertama yang benar-benar tersedia.
  useEffect(() => {
    if (deliveryConfig.ownerSlots?.length && !deliveryConfig.ownerSlots.includes(deliverySlot)) setDeliverySlot(deliveryConfig.ownerSlots[0]);
  }, [deliveryConfig.ownerSlots, deliverySlot]);

  // [CHEATSHEET] Mengambil perubahan titik peta tanpa membuat ulang listener Google Maps.
  const handleMapChange = useCallback((nextLocation) => setLocation(nextLocation), []);
  const orderSubtotal = Number(order?.subtotal || 0);
  const deliveryFee = deliveryMethod === 'owner' ? Number(deliveryConfig.ownerFee || 0) : 0;
  const orderTotal = orderSubtotal + deliveryFee;

  // [CHEATSHEET] Hanya angka yang diterima; validasi 10–15 digit dilakukan lagi oleh backend.
  const handlePhoneChange = (event) => setCustomerPhone(event.target.value.replace(/\D/g, '').slice(0, 15));
  // [CHEATSHEET] Validasi seluruh informasi sebelum mengirim data konfirmasi ke database.
  const submitDelivery = () => {
    setLocalError('');
    if (!customerName.trim()) return setLocalError('Nama penerima wajib diisi.');
    if (!/^\d{10,15}$/.test(customerPhone)) return setLocalError('Nomor telepon harus terdiri dari 10–15 angka.');
    if (!location.formattedAddress.trim() || location.formattedAddress.includes('Sedang mencari')) return setLocalError('Pilih titik peta atau isi alamat lengkap secara manual.');
    if (!addressDetail.trim()) return setLocalError('Tambahkan detail alamat seperti nomor rumah atau patokan.');
    if (deliveryMethod === 'owner' && !deliveryConfig.ownerSlots?.includes(deliverySlot)) return setLocalError('Pilih jadwal pengantaran owner.');

    onComplete({
      customer: { name: customerName.trim(), phone: customerPhone },
      address: { label: addressLabel, formattedAddress: location.formattedAddress.trim(), detail: addressDetail.trim(), lat: location.lat, lng: location.lng, mapsUrl: `https://www.google.com/maps?q=${location.lat},${location.lng}` },
      deliveryMethod,
      deliverySlot: deliveryMethod === 'owner' ? deliverySlot : null,
      paymentMethod: 'QRIS'
    });
  };

  return (
    <main className="payment-page page-shell">
      <div className="page-heading payment-heading"><div><div className="section-kicker">ALMOST THERE!</div><h1>One more step,<br /><span>sweet friend.</span></h1><p>Lengkapi detail penerima, pilih cara pengantaran, lalu selesaikan pembayaran.</p></div><div className="payment-heading-icon">💌</div></div>
      <div className="checkout-steps"><span className="checkout-step done"><i>✓</i> Your order</span><span className="checkout-step active"><i>2</i> Payment & delivery</span><span className="checkout-step"><i>3</i> Done</span></div>
      <div className="payment-layout">
        <div className="payment-main-column">
          <section className="checkout-card">
            <div className="checkout-card-heading"><div><span className="step-pill">01 / DELIVERY DETAILS</span><h2>Where should we send it?</h2><p>Isi detail penerima dan pilih lokasi pada peta.</p></div><span className="checkout-heading-icon">📍</span></div>
            <div className="form-grid">
              <label className="field-label">Nama penerima<input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Nama lengkap" autoComplete="name" required /></label>
              <label className="field-label">Nomor telepon<input type="tel" value={customerPhone} onChange={handlePhoneChange} placeholder="08xxxxxxxxxx" inputMode="numeric" pattern="[0-9]*" maxLength="15" autoComplete="tel" required /><small>Hanya angka, 10–15 digit.</small></label>
            </div>
            <div className="address-label-row"><span className="field-title">Simpan alamat sebagai</span><div className="address-chips">{['Rumah', 'Kantor', 'Lainnya'].map((label) => <button type="button" key={label} className={addressLabel === label ? 'address-chip active' : 'address-chip'} onClick={() => setAddressLabel(label)}>{label}</button>)}</div></div>
            <div className="map-section-heading"><strong>Pilih titik lokasi pengantaran</strong><small>Geser pin atau ketuk titik pada peta.</small></div>
            <GoogleMapPicker apiKey={GOOGLE_MAPS_API_KEY} onLocationChange={handleMapChange} />
            <div className="selected-address-box"><span className="selected-address-icon">⌖</span><div><small>ALAMAT DARI PETA / INPUT MANUAL</small><strong>{location.formattedAddress || 'Belum ada alamat yang dipilih'}</strong><small>{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</small></div></div>
            <label className="field-label">Alamat lengkap<input value={location.formattedAddress || ''} onChange={(event) => setLocation((current) => ({ ...current, formattedAddress: event.target.value }))} placeholder="Nama jalan, kelurahan, kecamatan, kota..." /></label>
            <label className="field-label address-detail-field">Detail alamat / patokan<textarea value={addressDetail} onChange={(event) => setAddressDetail(event.target.value)} placeholder="Contoh: Jl. Melati No. 10, rumah pagar putih, dekat minimarket..." rows="3" /></label>
          </section>

          <section className="checkout-card delivery-choice-card">
            <div className="checkout-card-heading"><div><span className="step-pill">DELIVERY OPTION</span><h2>Pilih cara pengantaran</h2><p>Sesuaikan dengan lokasi dan waktu yang kamu inginkan.</p></div><span className="checkout-heading-icon">🛵</span></div>
            <div className="delivery-method-options">
              <button type="button" className={`delivery-method-option ${deliveryMethod === 'owner' ? 'is-selected' : ''}`} onClick={() => setDeliveryMethod('owner')} aria-pressed={deliveryMethod === 'owner'}><span className="delivery-method-icon">🍌</span><span><strong>Diantar Banamoly</strong><small>Jam operasional: {deliveryConfig.ownerHours}</small><b>{formatRupiah(deliveryConfig.ownerFee)} ongkir</b></span><i>{deliveryMethod === 'owner' ? '✓' : ''}</i></button>
              <button type="button" className={`delivery-method-option ${deliveryMethod === 'gojek' ? 'is-selected' : ''}`} onClick={() => setDeliveryMethod('gojek')} aria-pressed={deliveryMethod === 'gojek'}><span className="delivery-method-icon">🛵</span><span><strong>Gojek / GoSend</strong><small>Pesan kurir melalui aplikasi Gojek.</small><b>Ongkir dibayar ke driver</b></span><i>{deliveryMethod === 'gojek' ? '✓' : ''}</i></button>
            </div>
            {deliveryMethod === 'owner' ? <div className="delivery-slot-box"><label className="field-label">Pilih jam pengantaran<select value={deliverySlot} onChange={(event) => setDeliverySlot(event.target.value)}>{(deliveryConfig.ownerSlots || DEFAULT_DELIVERY_SETTINGS.ownerSlots).map((slot) => <option key={slot} value={slot}>{slot} WIB</option>)}</select></label><small>Jadwal hanya berlaku pada jam operasional yang ditetapkan owner. Konfirmasi akhir mengikuti ketersediaan tim Banamoly.</small></div> : <div className="gojek-note">{deliveryConfig.gojekNote || DEFAULT_DELIVERY_SETTINGS.gojekNote}</div>}
          </section>

          <section className="checkout-card qris-card">
            <div className="checkout-card-heading"><div><span className="step-pill">PAYMENT METHOD</span><h2>Pay with QRIS</h2><p>Scan kode QRIS Banamoly melalui aplikasi pembayaran pilihanmu.</p></div><span className="qris-badge">QRIS</span></div>
            <div className="qris-content"><div className="qris-image-frame">{!qrisImageFailed ? <img src={QRIS_IMAGE} alt="QRIS Banamoly" onError={() => setQrisImageFailed(true)} /> : <div className="qris-placeholder"><span>▦</span><strong>QRIS BANAMOLY</strong><small>Letakkan foto QRIS di folder public/images</small></div>}</div><div className="qris-instructions"><span className="qris-small-label">HOW TO PAY</span><ol><li>Buka aplikasi e-wallet atau mobile banking.</li><li>Pilih menu scan QRIS dan pindai kode di samping.</li><li>Masukkan nominal sesuai total pesanan.</li><li>Simpan bukti pembayaran untuk arsip pribadi.</li></ol><div className="qris-reminder">Pastikan nama merchant dan nominal sudah benar sebelum membayar.</div></div></div>
          </section>
        </div>
        <aside className="payment-summary-card">
          <div className="summary-topline"><span>ORDER SUMMARY</span><span className="summary-live"><i /> READY</span></div>
          <div className="payment-order-id">ORDER ID <strong>{order?.id || '—'}</strong></div>
          {(order?.items || []).map((item, index) => <div className="payment-order-item" key={`${item.name}-${index}`}><div><strong>{item.name}</strong><small>{item.details}</small><small>Qty: {item.quantity}</small></div><strong>{formatRupiah(item.unitPrice * item.quantity)}</strong></div>)}
          <div className="summary-divider" /><div className="summary-line"><span>Subtotal</span><strong>{formatRupiah(orderSubtotal)}</strong></div><div className="summary-line"><span>Pengantaran</span><strong>{formatRupiah(deliveryFee)}</strong></div><div className="summary-divider" />
          <div className="summary-total"><span>Total pembayaran ke Banamoly</span><strong>{formatRupiah(orderTotal)}</strong></div>
          {deliveryMethod === 'gojek' && <p className="payment-disclaimer">Biaya Gojek/GoSend tidak termasuk total ini dan dibayarkan sesuai tarif aplikasi.</p>}
          {(localError || errorMessage) && <div className="form-error">{localError || errorMessage}</div>}
          <button className="button button-primary summary-button" onClick={submitDelivery} disabled={isSaving}>{isSaving ? 'Menyimpan...' : 'Simpan pesanan & lanjut' } <span>→</span></button>
          <p className="payment-disclaimer">Pesanan, alamat, jadwal, dan metode pengantaran akan disimpan ke database Banamoly.</p>
        </aside>
      </div>
    </main>
  );
}

function SuccessPage({ order, onHome }) {
  // [CHEATSHEET] Halaman selesai menampilkan nomor pesanan dan metode pengiriman yang tersimpan di database.
  return (
    <main className="success-page page-shell">
      <div className="success-confetti">✳　✦　🍌　✳　♡</div>
      <div className="success-card">
        <div className="success-icon">✓</div>
        <div className="section-kicker">THANK YOU FOR CHOOSING BANAMOLY</div>
        <h1>Your sweet moment<br /><span>is on its way.</span></h1>
        <p>Pesananmu berhasil dicatat di database Banamoly. Simpan nomor pesanan ini untuk pengecekan status transaksi.</p>
        <div className="success-order-number"><small>YOUR ORDER ID</small><strong>{order?.id}</strong></div>
        <div className="success-status"><span /> {order?.status || 'Menunggu pembayaran'}</div>
        <div className="success-total"><span>Total pesanan ke Banamoly</span><strong>{formatRupiah(order?.total || 0)}</strong></div>
        <div className="success-delivery-detail"><strong>Metode pengantaran</strong><span>{order?.deliveryMethod === 'gojek' ? 'Gojek / GoSend' : 'Diantar Banamoly'}</span>{order?.deliverySlot && <small>Jadwal: {order.deliverySlot} WIB</small>}{order?.address?.formattedAddress && <small>{order.address.formattedAddress}</small>}</div>
        <p className="success-database-note">Data transaksi sudah tersimpan. Owner dapat melihatnya pada panel Kelola Toko → Data Pesanan.</p>
        <button className="button button-dark success-home-link" onClick={onHome}>Kembali ke beranda</button>
      </div>
    </main>
  );
}

export default function App() {
  // [CHEATSHEET] Memulihkan keranjang dari localStorage saat website dibuka kembali.
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('banamoly-cart') || '[]'); } catch { return []; }
  });
  // [CHEATSHEET] Menyimpan halaman dan order aktif agar pelanggan tidak kehilangan proses saat refresh.
  const [page, setPage] = useState(() => window.location.pathname.replace(/\/+$/, '') === '/admin' ? 'order' : 'home');
  const [order, setOrder] = useState(() => {
    try { return JSON.parse(localStorage.getItem('banamoly-active-order') || 'null'); } catch { return null; }
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [deliveryConfig, setDeliveryConfig] = useState(DEFAULT_DELIVERY_SETTINGS);
  const [installPrompt, setInstallPrompt] = useState(null);

  // [CHEATSHEET] Auto-save keranjang dan order ke localStorage setiap kali datanya berubah.
  useEffect(() => { localStorage.setItem('banamoly-cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { if (order) localStorage.setItem('banamoly-active-order', JSON.stringify(order)); }, [order]);

  // [CHEATSHEET] Mengambil menu aktif dan pengaturan jadwal pengantaran dari backend.
  const refreshMenu = useCallback(async () => {
    try { const response = await fetch('/api/menu'); const data = await response.json(); if (response.ok) setMenuItems(data.menu || []); } catch { /* katalog fallback tetap tersedia */ }
  }, []);
  useEffect(() => {
    refreshMenu();
    fetch('/api/settings').then((response) => response.json()).then((data) => { if (data.delivery) setDeliveryConfig(data.delivery); }).catch(() => {});
  }, [refreshMenu]);

  // [CHEATSHEET] Menangkap event install PWA dari browser Chrome/Edge.
  useEffect(() => {
    const handleInstallPrompt = (event) => { event.preventDefault(); setInstallPrompt(event); };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
  }, []);
  const installApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  // [CHEATSHEET] Menambah produk ke keranjang dan menggabungkan produk dengan konfigurasi yang sama.
  const handleAddToCart = (item) => setCart((current) => {
    const matchingIndex = current.findIndex((saved) => saved.type === item.type && saved.menuItemId === item.menuItemId && saved.details === item.details);
    if (matchingIndex >= 0) return current.map((saved, index) => index === matchingIndex ? { ...saved, quantity: Math.min(20, saved.quantity + item.quantity) } : saved);
    const cartKey = window.crypto?.randomUUID?.() || `cart-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    return [...current, { ...item, cartKey }];
  });
  // [CHEATSHEET] Mengubah jumlah item atau menghapus item tertentu dari keranjang.
  const handleUpdateCartQuantity = (cartKey, quantity) => setCart((current) => current.map((item) => item.cartKey === cartKey ? { ...item, quantity } : item));
  const handleRemoveFromCart = (cartKey) => setCart((current) => current.filter((item) => item.cartKey !== cartKey));

  // [CHEATSHEET] CREATE order: checkout membuat transaksi di database SQLite, lalu membuka Halaman 3.
  const handleCreateOrder = async (payload) => {
    setIsSaving(true); setErrorMessage('');
    try {
      const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Pesanan gagal disimpan.');
      setOrder(data.order); localStorage.setItem('banamoly-active-order', JSON.stringify(data.order));
      setCart([]); localStorage.removeItem('banamoly-cart');
      setPage('payment'); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) { setErrorMessage(error.message || 'Tidak dapat terhubung ke server. Pastikan backend aktif.'); }
    finally { setIsSaving(false); }
  };

  // [CHEATSHEET] UPDATE order: menyimpan nomor HP, alamat, jadwal, dan kurir ke tabel orders.
  const handleCompleteOrder = async (payload) => {
    if (!order?.id) { setErrorMessage('ID pesanan tidak ditemukan. Silakan ulangi proses pemesanan.'); return; }
    setIsSaving(true); setErrorMessage('');
    try {
      const response = await fetch(`/api/orders/${order.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Detail pesanan gagal disimpan.');
      setOrder(data.order); localStorage.setItem('banamoly-active-order', JSON.stringify(data.order));
      setPage('success'); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) { setErrorMessage(error.message || 'Tidak dapat menyimpan alamat. Pastikan backend aktif.'); }
    finally { setIsSaving(false); }
  };

  // [CHEATSHEET] Kembali ke beranda dan membersihkan order aktif; keranjang baru tetap dapat dibuat.
  const goHome = () => {
    setPage('home'); setOrder(null); setErrorMessage(''); localStorage.removeItem('banamoly-active-order');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <div className="announcement-bar">A LITTLE TREAT CAN MAKE A BIG DIFFERENCE <span>✳</span> FRESHLY MADE FOR YOU</div>
      <Header page={page} setPage={setPage} onOrder={() => setPage('order')} canInstall={Boolean(installPrompt)} onInstall={installApp} />
      {page === 'home' && <HomePage onOrder={() => { setPage('order'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} menuItems={menuItems} />}
      {page === 'order' && <OrderPage onCreateOrder={handleCreateOrder} isSaving={isSaving} errorMessage={errorMessage} menuItems={menuItems} cart={cart} onAddToCart={handleAddToCart} onRemoveFromCart={handleRemoveFromCart} onUpdateCartQuantity={handleUpdateCartQuantity} onMenuChanged={refreshMenu} />}
      {page === 'payment' && <PaymentPage order={order} onComplete={handleCompleteOrder} isSaving={isSaving} errorMessage={errorMessage} deliveryConfig={deliveryConfig} />}
      {page === 'success' && <SuccessPage order={order} onHome={goHome} />}
      <footer className="site-footer"><div className="footer-brand"><span className="brand-mark">b<span>🍌</span></span><strong>banamoly</strong></div><p>A little banana happiness, made just for you.</p><div className="footer-bottom"><span>© {new Date().getFullYear()} Banamoly. All rights reserved.</span><span>MADE WITH ♡ AND BANANAS</span></div></footer>
    </div>
  );
}
