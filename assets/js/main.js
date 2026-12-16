var root = document.documentElement;
var kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu untuk layar HP
var tombol = document.querySelector('.menu-toggle');
var menu = document.getElementById('menu-utama');
if (tombol && menu) {
    tombol.addEventListener('click', function () {
        var buka = menu.classList.toggle('open');
        tombol.setAttribute('aria-expanded', buka ? 'true' : 'false');
    });
}

// Bayangan header saat halaman digulir
var header = document.querySelector('header');
// Gerak halus oval dan stiker di hero
var hero = document.querySelector('.hero-photo');
var menunggu = false;
function saatGulir() {
    if (menunggu) return;
    menunggu = true;
    requestAnimationFrame(function () {
        var y = window.scrollY;
        if (header) header.classList.toggle('scrolled', y > 8);
        if (hero && !kurangiGerak && y < 900) {
            hero.style.setProperty('--py', (y * -0.08) + 'px');
            hero.style.setProperty('--py2', (y * 0.1) + 'px');
        }
        menunggu = false;
    });
}
window.addEventListener('scroll', saatGulir, { passive: true });
saatGulir();

// Elemen muncul saat masuk layar
var elemen = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !kurangiGerak) {
    var pengamat = new IntersectionObserver(function (daftar) {
        daftar.forEach(function (d) {
            if (d.isIntersecting) {
                d.target.classList.add('in-view');
                pengamat.unobserve(d.target);
            }
        });
    }, { threshold: 0.15 });
    elemen.forEach(function (el) { pengamat.observe(el); });
} else {
    elemen.forEach(function (el) { el.classList.add('in-view'); });
}

// Formulir pemesanan: membuka WhatsApp dengan pesan yang sudah terisi
var form = document.getElementById('form-pesan');
if (form) {
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = new FormData(form);
        var baris = [
            'Halo Wemba Store, saya mau pesan.',
            'Nama: ' + data.get('nama'),
            'Produk: ' + data.get('produk'),
            'Ukuran: ' + data.get('ukuran'),
            'Pembayaran: ' + data.get('pembayaran')
        ];
        if (data.get('email')) baris.push('Email: ' + data.get('email'));
        baris.push('Catatan: ' + (data.get('catatan') || '-'));
        var status = document.getElementById('status-form');
        if (status) status.textContent = 'Membuka WhatsApp dengan pesananmu...';
        window.open('https://wa.me/6285876072340?text=' + encodeURIComponent(baris.join('\n')), '_blank', 'noopener');
    });
}

// Pilih warna: ganti foto produk sesuai warna
document.querySelectorAll('[data-gallery]').forEach(function (kartu) {
    var foto = kartu.querySelector('.product-photo img');
    var tombolWarna = kartu.querySelectorAll('.swatch');
    tombolWarna.forEach(function (btn) {
        btn.addEventListener('click', function () {
            if (btn.getAttribute('aria-pressed') === 'true') return;
            tombolWarna.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
            btn.setAttribute('aria-pressed', 'true');
            foto.classList.add('swap');
            setTimeout(function () {
                foto.src = btn.dataset.src;
                foto.alt = btn.dataset.alt;
                foto.style.objectPosition = btn.dataset.pos;
                foto.onload = function () { foto.classList.remove('swap'); };
                setTimeout(function () { foto.classList.remove('swap'); }, 600);
            }, kurangiGerak ? 0 : 200);
        });
    });
});


// Garis kemajuan gulir di bawah header
var garis = document.createElement('div');
garis.className = 'progress';
garis.setAttribute('aria-hidden', 'true');
if (header) header.appendChild(garis);

var yTerakhir = 0;
function perbaruiHeader() {
    var y = window.scrollY;
    var tinggi = document.documentElement.scrollHeight - window.innerHeight;
    garis.style.transform = 'scaleX(' + (tinggi > 0 ? y / tinggi : 0) + ')';
    if (header && !kurangiGerak) {
        var menuBuka = menu && menu.classList.contains('open');
        header.classList.toggle('hide', y > 240 && y > yTerakhir + 4 && !menuBuka);
        if (y < yTerakhir - 4 || y < 240) header.classList.remove('hide');
    }
    yTerakhir = y;
}
window.addEventListener('scroll', function () { requestAnimationFrame(perbaruiHeader); }, { passive: true });
perbaruiHeader();

// Efek miring 3D pada kartu dan sorotan cahaya (hanya untuk mouse)
if (!kurangiGerak && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.product-card, .look').forEach(function (k) {
        k.addEventListener('pointermove', function (e) {
            var r = k.getBoundingClientRect();
            var x = (e.clientX - r.left) / r.width - 0.5;
            var y = (e.clientY - r.top) / r.height - 0.5;
            k.style.transform = 'perspective(900px) rotateX(' + (-y * 7) + 'deg) rotateY(' + (x * 8) + 'deg) translateY(-8px)';
        });
        k.addEventListener('pointerleave', function () { k.style.transform = ''; });
    });
    document.querySelectorAll('.bento-card').forEach(function (k) {
        k.addEventListener('pointermove', function (e) {
            var r = k.getBoundingClientRect();
            k.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            k.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });
}


// Cek ukuran: cocokkan lingkar pinggang dan pinggul dengan tabel
var formUkuran = document.getElementById('cek-ukuran');
if (formUkuran) {
    var barisUkuran = Array.prototype.slice.call(document.querySelectorAll('.size-table tbody tr')).map(function (tr) {
        return { el: tr, ukuran: tr.dataset.size, w: parseFloat(tr.dataset.w), h: parseFloat(tr.dataset.h) };
    });
    var hasil = document.getElementById('hasil-ukuran');
    function tanyaWa(teks) {
        return 'https://wa.me/6285876072340?text=' + encodeURIComponent(teks);
    }
    formUkuran.addEventListener('submit', function (e) {
        e.preventDefault();
        barisUkuran.forEach(function (b) { b.el.classList.remove('match'); });
        var w = parseFloat(document.getElementById('in-pinggang').value);
        var h = parseFloat(document.getElementById('in-pinggul').value);
        if (isNaN(w)) {
            hasil.className = 'size-result show';
            hasil.innerHTML = '<p>Isi lingkar pinggangmu dulu, ya.</p>';
            return;
        }
        var cocokW = barisUkuran.filter(function (b) { return b.w >= w; })[0];
        var cocokH = isNaN(h) ? barisUkuran[0] : barisUkuran.filter(function (b) { return b.h >= h; })[0];
        var minW = barisUkuran[0].w, maxW = barisUkuran[barisUkuran.length - 1].w;
        if (!cocokW || !cocokH || w < minW - 5) {
            var teks = 'Halo Wemba Store, saya mau tanya ukuran celana. Lingkar pinggang saya ' + w + ' cm' + (isNaN(h) ? '' : ' dan pinggul ' + h + ' cm') + '.';
            hasil.className = 'size-result show';
            hasil.innerHTML = '<p>Ukuranmu di luar tabel. Tanyakan langsung ke kami, ya.</p><a class="button" href="' + tanyaWa(teks) + '" target="_blank" rel="noopener">Tanya lewat WhatsApp</a>';
            return;
        }
        var pilih = barisUkuran.indexOf(cocokW) >= barisUkuran.indexOf(cocokH) ? cocokW : cocokH;
        pilih.el.classList.add('match');
        var teksWa = 'Halo Wemba Store, saya mau pesan celana ukuran ' + pilih.ukuran + '. Lingkar pinggang saya ' + w + ' cm' + (isNaN(h) ? '' : ' dan pinggul ' + h + ' cm') + '.';
        hasil.className = 'size-result show';
        hasil.innerHTML = '<span class="size-label">Ukuran yang paling cocok</span><strong class="size-big">' + pilih.ukuran + '</strong>' +
            '<p>Di tabel: pinggang ' + pilih.w + ' cm, pinggul ' + pilih.h + ' cm. Ini perkiraan, tanyakan ke kami kalau masih ragu.</p>' +
            '<a class="button" href="' + tanyaWa(teksWa) + '" target="_blank" rel="noopener">Pesan ukuran ' + pilih.ukuran + '</a>';
        pilih.el.scrollIntoView({ block: 'nearest', behavior: kurangiGerak ? 'auto' : 'smooth' });
    });
}

// Pengaman: elemen yang sudah lewat atau sedang di layar tidak boleh tetap tersembunyi
function pastikanTampil() {
    var batas = window.innerHeight * 0.92;
    document.querySelectorAll('.reveal:not(.in-view)').forEach(function (el) {
        if (el.getBoundingClientRect().top < batas) el.classList.add('in-view');
    });
}
window.addEventListener('scroll', function () { requestAnimationFrame(pastikanTampil); }, { passive: true });
window.addEventListener('load', function () { setTimeout(pastikanTampil, 400); });

// Cincin oval di judul: sesuaikan dengan ukuran kata sebenarnya
function buatCincin() {
    document.querySelectorAll('.ring').forEach(function (svg) {
        var w = svg.clientWidth || svg.getBoundingClientRect().width;
        var h = svg.clientHeight || svg.getBoundingClientRect().height;
        if (!w || !h) return;
        var e = svg.querySelector('ellipse');
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        e.setAttribute('cx', w / 2);
        e.setAttribute('cy', h / 2);
        e.setAttribute('rx', Math.max(w / 2 - 4, 1));
        e.setAttribute('ry', Math.max(h / 2 - 4, 1));
        e.setAttribute('transform', 'rotate(-3 ' + (w / 2) + ' ' + (h / 2) + ')');
    });
}
buatCincin();
window.addEventListener('load', buatCincin);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(buatCincin);
window.addEventListener('resize', buatCincin);
