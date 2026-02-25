/* ══════════════════════════════════════════
   RAALA — JavaScript
   ══════════════════════════════════════════ */

'use strict';

/* ─── CURSOR ─── */
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
});

function animateCursor() {
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    follower.style.left = followerX + 'px';
    follower.style.top = followerY + 'px';
    requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a, button, .product-card, .collection-card').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});

/* ─── NAVBAR ─── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ─── MOBILE MENU ─── */
const burger = document.getElementById('nav-burger');
const mobileMenu = document.getElementById('mobile-menu');
let menuOpen = false;
burger.addEventListener('click', () => {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('open', menuOpen);
    burger.querySelectorAll('span')[0].style.transform = menuOpen ? 'rotate(45deg) translate(4px,4px)' : '';
    burger.querySelectorAll('span')[1].style.opacity = menuOpen ? '0' : '1';
    burger.querySelectorAll('span')[2].style.transform = menuOpen ? 'rotate(-45deg) translate(4px,-4px)' : '';
});
document.querySelectorAll('.mobile-link').forEach(l => {
    l.addEventListener('click', () => {
        menuOpen = false;
        mobileMenu.classList.remove('open');
        burger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = '1'; });
    });
});

/* ─── SCROLL REVEAL ─── */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const delay = entry.target.dataset.delay || 0;
            setTimeout(() => entry.target.classList.add('revealed'), parseInt(delay));
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));

/* ─── HERO CANVAS (Starfield) ─── */
(function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    const ctx = canvas.getContext('2d');
    let w, h, stars = [];

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function createStars() {
        stars = [];
        for (let i = 0; i < 160; i++) {
            stars.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: Math.random() * 1.5 + 0.3,
                o: Math.random(),
                speed: Math.random() * 0.3 + 0.05,
                phase: Math.random() * Math.PI * 2
            });
        }
    }
    createStars();

    let time = 0;
    function drawStars() {
        ctx.clearRect(0, 0, w, h);
        time += 0.008;
        stars.forEach(s => {
            const alpha = 0.4 + 0.5 * Math.sin(time * s.speed + s.phase);
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(201,168,76,${alpha})`;
            ctx.fill();
            s.y -= s.speed * 0.25;
            if (s.y < -2) { s.y = h + 2; s.x = Math.random() * w; }
        });
        requestAnimationFrame(drawStars);
    }
    drawStars();
})();

/* ─── JEWEL CANVAS (interactive 3D diamond) ─── */
(function initJewel() {
    const canvas = document.getElementById('jewel-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const CX = canvas.width / 2, CY = canvas.height / 2;
    let rotX = 0, rotY = 0, targetX = 0, targetY = 0;
    let autoAngle = 0;
    let mouseInfluenceX = 0, mouseInfluenceY = 0;

    document.addEventListener('mousemove', e => {
        const dx = (e.clientX / window.innerWidth - 0.5) * 2;
        const dy = (e.clientY / window.innerHeight - 0.5) * 2;
        mouseInfluenceX = dy * 0.4;
        mouseInfluenceY = dx * 0.4;
    });

    /* diamond facets in 3D coords */
    const R = 80, H_TOP = 40, H_BOT = 90;
    const SIDES = 8;
    function getVertices(rx, ry) {
        const top = project([0, -H_TOP, 0], rx, ry);
        const bottom = project([0, H_BOT, 0], rx, ry);
        const crown = [], pavilion = [];
        for (let i = 0; i < SIDES; i++) {
            const a = (i / SIDES) * Math.PI * 2;
            const x = Math.cos(a) * R, z = Math.sin(a) * R;
            crown.push(project([x, 0, z], rx, ry));
            const a2 = a + Math.PI / SIDES;
            const x2 = Math.cos(a2) * R * 0.55, z2 = Math.sin(a2) * R * 0.55;
            pavilion.push(project([x2, H_BOT * 0.55, z2], rx, ry));
        }
        return { top, bottom, crown, pavilion };
    }

    function project([x, y, z], rx, ry) {
        /* rotate X */
        const y1 = y * Math.cos(rx) - z * Math.sin(rx);
        const z1 = y * Math.sin(rx) + z * Math.cos(rx);
        /* rotate Y */
        const x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
        const z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
        /* perspective */
        const d = 420;
        const scale = d / (d + z2);
        return { x: CX + x2 * scale, y: CY + y1 * scale, z: z2 };
    }

    const GOLD_COLORS = [
        'rgba(201,168,76,0.95)', 'rgba(229,198,109,0.85)',
        'rgba(245,233,200,0.9)', 'rgba(150,120,50,0.8)',
        'rgba(255,255,255,0.6)', 'rgba(180,140,60,0.7)',
        'rgba(120, 90, 30, 0.5)', 'rgba(255,245,200,0.8)'
    ];

    function drawFacet(pts, colorIdx, zAvg) {
        if (pts.length < 2) return;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.closePath();
        const base = GOLD_COLORS[colorIdx % GOLD_COLORS.length];
        ctx.fillStyle = base;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        autoAngle += 0.008;
        targetX = mouseInfluenceX;
        targetY = autoAngle + mouseInfluenceY;
        rotX += (targetX - rotX) * 0.05;
        rotY += (targetY - rotY) * 0.05;

        const { top, bottom, crown, pavilion } = getVertices(rotX, rotY);

        /* glow */
        const grd = ctx.createRadialGradient(CX, CY, 20, CX, CY, 130);
        grd.addColorStop(0, 'rgba(201,168,76,0.18)');
        grd.addColorStop(1, 'transparent');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const facets = [];
        for (let i = 0; i < SIDES; i++) {
            const next = (i + 1) % SIDES;
            /* upper crown facets */
            const pts1 = [top, crown[i], crown[next]];
            facets.push({ pts: pts1, z: (top.z + crown[i].z + crown[next].z) / 3, ci: i });
            /* lower pavilion facets */
            const pts2 = [crown[i], crown[next], pavilion[next], pavilion[i]];
            facets.push({ pts: pts2, z: (crown[i].z + crown[next].z + pavilion[next].z + pavilion[i].z) / 4, ci: i + 3 });
            /* bottom tip */
            const pts3 = [bottom, pavilion[i], pavilion[next]];
            facets.push({ pts: pts3, z: (bottom.z + pavilion[i].z + pavilion[next].z) / 3, ci: i + 1 });
        }

        facets.sort((a, b) => a.z - b.z);
        facets.forEach(f => drawFacet(f.pts, f.ci, f.z));

        /* sparkle dot */
        const sparkX = CX + Math.cos(autoAngle * 2.1) * 55;
        const sparkY = CY + Math.sin(autoAngle * 1.7) * 40;
        const sg = ctx.createRadialGradient(sparkX, sparkY, 0, sparkX, sparkY, 12);
        sg.addColorStop(0, 'rgba(255,255,255,0.95)');
        sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sparkX, sparkY, 12, 0, Math.PI * 2); ctx.fill();

        requestAnimationFrame(draw);
    }
    draw();
})();

/* ─── PARTICLES ─── */
(function initParticles() {
    const container = document.getElementById('particles-container');
    for (let i = 0; i < 22; i++) {
        const p = document.createElement('div');
        p.style.cssText = `
      position:absolute;
      width:${Math.random() * 3 + 1}px;
      height:${Math.random() * 3 + 1}px;
      background:rgba(201,168,76,${Math.random() * 0.5 + 0.2});
      border-radius:50%;
      left:${Math.random() * 100}%;
      top:${Math.random() * 100}%;
      animation: floatUp ${Math.random() * 8 + 6}s ease-in-out ${Math.random() * 4}s infinite;
    `;
        container.appendChild(p);
    }

    const style = document.createElement('style');
    style.textContent = `
    @keyframes floatUp {
      0%, 100% { transform: translateY(0) scale(1); opacity: 0.5; }
      50% { transform: translateY(-60px) scale(1.3); opacity: 1; }
    }
  `;
    document.head.appendChild(style);
})();

/* ─── PRODUCTS DATA & GRID ─── */
const products = [
    {
        id: 1, name: 'Eternity Solitaire', category: 'rings',
        img: 'ring.png', price: 'AED 18,500', tag: 'Bestseller',
        desc: 'A timeless 1.2ct brilliant cut diamond set in 18k white gold with pavé band.'
    },
    {
        id: 2, name: 'Lumière Pendant', category: 'necklaces',
        img: 'necklace.png', price: 'AED 12,800', tag: 'New',
        desc: 'Delicate 0.85ct drop diamond suspended on an 18k yellow gold trace chain.'
    },
    {
        id: 3, name: 'Aurora Drops', category: 'earrings',
        img: 'earrings.png', price: 'AED 9,200', tag: null,
        desc: 'Cascading diamond drops in a rose gold setting — grace meets modern elegance.'
    },
    {
        id: 4, name: 'Éclat Tennis', category: 'bracelets',
        img: 'bracelet.png', price: 'AED 24,000', tag: 'Exclusive',
        desc: '3.5ct total weight brilliant diamonds set in a classic prong tennis bracelet.'
    },
    {
        id: 5, name: 'Céleste Band', category: 'rings',
        img: 'ring.png', price: 'AED 8,400', tag: null,
        desc: 'Full eternity diamond band in platinum, symbolising unending devotion.'
    },
    {
        id: 6, name: 'Rivière Necklace', category: 'necklaces',
        img: 'necklace.png', price: 'AED 31,500', tag: 'Bespoke',
        desc: 'A graduated diamond rivière necklace — a statement of pure luxury.'
    },
    {
        id: 7, name: 'Odette Studs', category: 'earrings',
        img: 'earrings.png', price: 'AED 6,750', tag: null,
        desc: 'Classic 0.5ct princess cut studs, the perfect everyday luxury piece.'
    },
    {
        id: 8, name: 'Lumière Bangle', category: 'bracelets',
        img: 'bracelet.png', price: 'AED 14,200', tag: 'New',
        desc: 'Diamond-set 18k gold rigid bangle — effortless elegance for every wrist.'
    }
];

function renderProducts(filter = 'all') {
    const grid = document.getElementById('products-grid');
    const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);
    grid.innerHTML = '';
    filtered.forEach((p, i) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.style.animationDelay = (i * 80) + 'ms';
        card.innerHTML = `
      ${p.tag ? `<div class="product-tag">${p.tag}</div>` : ''}
      <div class="product-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
        <div class="product-overlay">
          <button class="quick-view-btn" data-id="${p.id}">Quick View</button>
        </div>
      </div>
      <div class="product-info">
        <p class="product-category">${p.category}</p>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-price">${p.price}</p>
      </div>
    `;
        grid.appendChild(card);
    });

    grid.querySelectorAll('.quick-view-btn').forEach(btn => {
        btn.addEventListener('click', () => openModal(parseInt(btn.dataset.id)));
    });
    grid.querySelectorAll('.product-card').forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
}

renderProducts();

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderProducts(btn.dataset.filter);
    });
});

/* ─── MODAL ─── */
const overlay = document.getElementById('modal-overlay');
const modalClose = document.getElementById('modal-close');
const modalEnquire = document.getElementById('modal-enquire');

function openModal(id) {
    const p = products.find(x => x.id === id);
    if (!p) return;
    document.getElementById('modal-img').src = p.img;
    document.getElementById('modal-img').alt = p.name;
    document.getElementById('modal-category').textContent = p.category;
    document.getElementById('modal-name').textContent = p.name;
    document.getElementById('modal-desc').textContent = p.desc;
    document.getElementById('modal-price').textContent = p.price;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
}
modalClose.addEventListener('click', closeModal);
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
modalEnquire.addEventListener('click', () => { closeModal(); document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }); });

/* ─── TESTIMONIALS SLIDER ─── */
(function initTestimonials() {
    const track = document.getElementById('testimonials-track');
    const dotsContainer = document.getElementById('testimonial-dots');
    const cards = track.querySelectorAll('.testimonial-card');
    let current = 0;
    let autoInterval;
    const perView = () => window.innerWidth <= 900 ? 1 : 3;

    function createDots() {
        dotsContainer.innerHTML = '';
        const total = Math.ceil(cards.length / perView());
        for (let i = 0; i < total; i++) {
            const d = document.createElement('button');
            d.className = 'dot-btn' + (i === 0 ? ' active' : '');
            d.setAttribute('aria-label', 'Slide ' + (i + 1));
            d.addEventListener('click', () => goTo(i));
            dotsContainer.appendChild(d);
        }
    }

    function goTo(idx) {
        const total = Math.ceil(cards.length / perView());
        current = (idx + total) % total;
        const cardW = cards[0].getBoundingClientRect().width + 32;
        track.style.transform = `translateX(-${current * cardW * perView()}px)`;
        track.style.transition = 'transform 0.6s cubic-bezier(0.25,0.46,0.45,0.94)';
        dotsContainer.querySelectorAll('.dot-btn').forEach((d, i) => d.classList.toggle('active', i === current));
    }

    function startAuto() {
        autoInterval = setInterval(() => goTo(current + 1), 4000);
    }

    createDots();
    startAuto();
    track.addEventListener('mouseenter', () => clearInterval(autoInterval));
    track.addEventListener('mouseleave', startAuto);
    window.addEventListener('resize', createDots);
})();

/* ─── CONTACT FORM ─── */
document.getElementById('contact-form').addEventListener('submit', function (e) {
    e.preventDefault();
    const btn = document.getElementById('contact-submit');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
        btn.textContent = 'Send Enquiry';
        btn.disabled = false;
        this.reset();
        const s = document.getElementById('form-success');
        s.classList.add('visible');
        setTimeout(() => s.classList.remove('visible'), 5000);
    }, 1200);
});

/* ─── NEWSLETTER FORM ─── */
document.getElementById('newsletter-form').addEventListener('submit', function (e) {
    e.preventDefault();
    this.reset();
    const s = document.getElementById('nl-success');
    s.classList.add('visible');
    setTimeout(() => s.classList.remove('visible'), 4000);
});

/* ─── PARALLAX (subtle) ─── */
window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const hero = document.getElementById('hero');
    if (hero) hero.style.backgroundPositionY = (y * 0.25) + 'px';
    /* Jewel is in the hero grid — no absolute positioning transform needed */
});

/* ─── SMOOTH ANCHOR SCROLL ─── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
});
