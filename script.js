/* ===================== DATA ===================== */
const PRODUCTS = [
  { id: 1, nama: "Set Baju Newborn Katun", kategori: "Pakaian", harga: 89000, ukuran: ["NB", "S", "M"], gambar: "img/produk-1.jpg", stok: 25 },
  { id: 2, nama: "Jumper Bayi Lucu", kategori: "Pakaian", harga: 75000, ukuran: ["S", "M", "L"], gambar: "img/produk-2.jpg", stok: 18 },
  { id: 3, nama: "Sarung Tangan & Kaki", kategori: "Pakaian", harga: 25000, ukuran: ["Standar"], gambar: "img/produk-3.jpg", stok: 40 },
  { id: 4, nama: "Popok Sekali Pakai (isi 40)", kategori: "Popok & Perawatan", harga: 85000, ukuran: ["NB", "S", "M", "L"], gambar: "img/produk-4.jpg", stok: 50 },
  { id: 5, nama: "Sabun Mandi Bayi 200ml", kategori: "Popok & Perawatan", harga: 32000, ukuran: ["Standar"], gambar: "img/produk-5.jpg", stok: 30 },
  { id: 6, nama: "Baby Oil Lembut", kategori: "Popok & Perawatan", harga: 28000, ukuran: ["Standar"], gambar: "img/produk-6.jpg", stok: 22 },
  { id: 7, nama: "Botol Susu Anti Kolik", kategori: "Makan & Minum", harga: 65000, ukuran: ["150ml", "250ml"], gambar: "img/produk-7.jpg", stok: 35 },
  { id: 8, nama: "Set Piring Makan Silikon", kategori: "Makan & Minum", harga: 58000, ukuran: ["Standar"], gambar: "img/produk-8.jpg", stok: 15 },
  { id: 9, nama: "Rattle Mainan Gigit", kategori: "Mainan", harga: 39000, ukuran: ["Standar"], gambar: "img/produk-9.jpg", stok: 28 },
  { id: 10, nama: "Playmat Edukasi", kategori: "Mainan", harga: 175000, ukuran: ["Standar"], gambar: "img/produk-10.jpg", stok: 8 },
  { id: 11, nama: "Selimut Bayi Halus", kategori: "Tidur", harga: 95000, ukuran: ["Standar"], gambar: "img/produk-11.jpg", stok: 12 },
  { id: 12, nama: "Bantal Anti Peyang", kategori: "Tidur", harga: 69000, ukuran: ["Standar"], gambar: "img/produk-12.jpg", stok: 20 }
];
const ONGKIR = { "Banten": 10000, "Jabodetabek": 15000, "Jawa": 25000, "Luar Jawa": 40000 };
const PROMO = { "BAYI10": 0.10 };

/* ===================== FUNGSI UMUM ===================== */
const KEY_CART = "bayiku_cart";
const KEY_ORDERS = "bayiku_orders";

function rupiah(n) { return "Rp " + Number(n).toLocaleString("id-ID"); }
function getProduct(id) { return PRODUCTS.find(function (p) { return p.id === id; }); }
function load(key) { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } }
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
function getCart() { return load(KEY_CART); }
function saveCart(c) { save(KEY_CART, c); updateBadge(); }

function toast(msg) { $("#toast").stop(true, true).text(msg).fadeIn(200).delay(1800).fadeOut(400); } // jQuery

function addToCart(id, ukuran, qty) {
  const cart = getCart();
  const p = getProduct(id);
  const ada = cart.find(function (i) { return i.id === id && i.ukuran === ukuran; });
  const sudah = ada ? ada.qty : 0;
  if (sudah + qty > p.stok) { toast("Stok " + p.nama + " tidak cukup"); return false; }
  if (ada) { ada.qty += qty; } else { cart.push({ id: id, ukuran: ukuran, qty: qty }); }
  saveCart(cart);
  toast(p.nama + " masuk keranjang");
  return true;
}

function updateBadge() {
  let total = 0;
  for (const item of getCart()) { total += item.qty; }
  document.querySelectorAll(".cart-count").forEach(function (el) { el.textContent = total; });
}

function productCard(p) {
  let opsi = "";
  for (const u of p.ukuran) { opsi += "<option>" + u + "</option>"; }
  return '<article class="card"><div class="thumb"><img src="' + p.gambar + '" alt="' + p.nama + '" loading="lazy"></div><h3>' + p.nama + '</h3>' +
    '<p class="muted">' + p.kategori + ' &middot; stok ' + p.stok + '</p><p class="price">' + rupiah(p.harga) + '</p>' +
    '<label>Ukuran <select data-size>' + opsi + '</select></label>' +
    '<button class="btn" data-add="' + p.id + '">+ Keranjang</button></article>';
}

function bindAddButtons(container) {
  container.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const ukuran = btn.closest("article").querySelector("[data-size]").value;
    addToCart(Number(btn.dataset.add), ukuran, 1);
  });
}

/* ===================== HALAMAN BERANDA ===================== */
function initBeranda() {
  const kategori = {};
  for (const p of PRODUCTS) { kategori[p.kategori] = (kategori[p.kategori] || 0) + 1; }
  let html = "";
  for (const nama in kategori) {
    html += '<a class="card cat" href="produk.html?kategori=' + encodeURIComponent(nama) + '"><h3>' + nama + '</h3><p class="muted">' + kategori[nama] + ' produk</p></a>';
  }
  document.getElementById("kategoriList").innerHTML = html;

  const box = document.getElementById("unggulan");
  box.innerHTML = PRODUCTS.slice(0, 4).map(productCard).join("");
  bindAddButtons(box);

  // jQuery: accordion FAQ
  $(".faq article p").hide();
  $(".faq article h3").on("click", function () { $(this).next("p").slideToggle(200); });
}

/* ===================== HALAMAN PRODUK ===================== */
function initProduk() {
  let kategoriAktif = "Semua";
  const grid = document.getElementById("daftarProduk");

  function tampil() {
    const kata = $("#cari").val().toLowerCase().trim(); // jQuery: live search
    let hasil = PRODUCTS.filter(function (p) {
      const cocokKat = kategoriAktif === "Semua" || p.kategori === kategoriAktif;
      return cocokKat && p.nama.toLowerCase().includes(kata);
    });
    const urut = document.getElementById("urut").value;
    if (urut === "murah") hasil.sort(function (a, b) { return a.harga - b.harga; });
    else if (urut === "mahal") hasil.sort(function (a, b) { return b.harga - a.harga; });
    else if (urut === "nama") hasil.sort(function (a, b) { return a.nama.localeCompare(b.nama); });

    grid.innerHTML = hasil.length ? hasil.map(productCard).join("") : "<p>Produk tidak ditemukan.</p>";
    document.getElementById("info").textContent = hasil.length + " produk ditampilkan";
  }

  const daftar = ["Semua"];
  for (const p of PRODUCTS) { if (!daftar.includes(p.kategori)) daftar.push(p.kategori); }
  const chips = document.getElementById("filterKategori");
  const param = new URLSearchParams(location.search).get("kategori");
  if (param && daftar.includes(param)) kategoriAktif = param;

  function buatChips() {
    chips.innerHTML = daftar.map(function (k) {
      return '<button class="chip' + (k === kategoriAktif ? " active" : "") + '" data-k="' + k + '">' + k + "</button>";
    }).join("");
  }
  chips.addEventListener("click", function (e) {
    const b = e.target.closest("[data-k]");
    if (!b) return;
    kategoriAktif = b.dataset.k; buatChips(); tampil();
  });
  $("#cari").on("input", tampil);
  document.getElementById("urut").addEventListener("change", tampil);
  bindAddButtons(grid);
  buatChips(); tampil();
}

/* ===================== HALAMAN KERANJANG ===================== */
function initKeranjang() {
  let diskonPersen = 0;
  const $id = function (i) { return document.getElementById(i); };

  function hitung() {
    let sub = 0;
    for (const it of getCart()) { sub += getProduct(it.id).harga * it.qty; }
    const diskon = Math.round(sub * diskonPersen);
    const wil = $id("wilayah").value;
    const ongkir = (sub > 0 && wil) ? ONGKIR[wil] : 0;
    $id("subtotal").textContent = rupiah(sub);
    $id("diskon").textContent = "- " + rupiah(diskon);
    $id("ongkir").textContent = rupiah(ongkir);
    $id("total").textContent = rupiah(sub - diskon + ongkir);
    return { sub: sub, diskon: diskon, ongkir: ongkir, total: sub - diskon + ongkir };
  }

  function render() {
    const cart = getCart();
    const box = $id("isiKeranjang");
    if (cart.length === 0) {
      box.innerHTML = '<p>Keranjang kosong. <a href="produk.html">Belanja dulu</a></p>';
    } else {
      box.innerHTML = cart.map(function (it, i) {
        const p = getProduct(it.id);
        return '<article class="item"><span class="thumb sm"><img src="' + p.gambar + '" alt="' + p.nama + '"></span><div class="grow"><h3>' + p.nama + '</h3>' +
          '<p class="muted">Ukuran: ' + it.ukuran + ' &middot; ' + rupiah(p.harga) + '</p></div>' +
          '<div class="qty"><button data-act="min" data-i="' + i + '">-</button><span>' + it.qty + '</span><button data-act="plus" data-i="' + i + '">+</button></div>' +
          '<strong>' + rupiah(p.harga * it.qty) + '</strong><button class="x" data-act="del" data-i="' + i + '" aria-label="Hapus">&times;</button></article>';
      }).join("");
    }
    hitung();
  }

  function setErr(input, msg) {
    input.nextElementSibling.textContent = msg;
    input.classList.toggle("invalid", msg !== "");
    return msg === "";
  }

  function validasi() {
    const nama = $id("nama"), email = $id("email"), telp = $id("telp"), alamat = $id("alamat"), wil = $id("wilayah"), bayar = $id("bayar");
    const hasil = [
      setErr(nama, nama.value.trim().length < 3 ? "Nama minimal 3 karakter" : ""),
      setErr(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? "" : "Format email tidak valid"),
      setErr(telp, /^08\d{8,11}$/.test(telp.value) ? "" : "No. HP harus diawali 08 (10-13 digit)"),
      setErr(alamat, alamat.value.trim().length < 10 ? "Alamat minimal 10 karakter" : ""),
      setErr(wil, wil.value === "" ? "Pilih wilayah" : ""),
      setErr(bayar, bayar.value === "" ? "Pilih metode pembayaran" : "")
    ];
    return !hasil.includes(false);
  }

  for (const w in ONGKIR) { $id("wilayah").innerHTML += "<option value='" + w + "'>" + w + " (" + rupiah(ONGKIR[w]) + ")</option>"; }

  $id("isiKeranjang").addEventListener("click", function (e) {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const cart = getCart(), i = Number(b.dataset.i), act = b.dataset.act;
    if (act === "plus") {
      if (cart[i].qty < getProduct(cart[i].id).stok) cart[i].qty++; else toast("Stok maksimal tercapai");
    } else if (act === "min") {
      cart[i].qty--; if (cart[i].qty <= 0) cart.splice(i, 1);
    } else { cart.splice(i, 1); }
    saveCart(cart); render();
  });

  $id("btnPromo").addEventListener("click", function () {
    const kode = $id("kodePromo").value.trim().toUpperCase();
    if (PROMO[kode]) { diskonPersen = PROMO[kode]; toast("Promo " + kode + " dipakai"); }
    else { diskonPersen = 0; toast("Kode promo tidak valid"); }
    hitung();
  });
  $id("wilayah").addEventListener("change", hitung);

  $id("formCheckout").addEventListener("submit", function (e) {
    e.preventDefault();
    if (getCart().length === 0) { toast("Keranjang masih kosong"); return; }
    if (!validasi()) { toast("Periksa kembali isian form"); return; }
    const h = hitung();
    const orders = load(KEY_ORDERS);
    orders.unshift({
      id: "ORD-" + Date.now(),
      tanggal: new Date().toLocaleString("id-ID"),
      pembeli: { nama: $id("nama").value.trim(), telp: $id("telp").value, alamat: $id("alamat").value.trim(), wilayah: $id("wilayah").value },
      pembayaran: $id("bayar").value,
      items: getCart().map(function (it) { const p = getProduct(it.id); return { nama: p.nama, ukuran: it.ukuran, qty: it.qty, harga: p.harga }; }),
      total: h.total,
      status: "Diproses"
    });
    save(KEY_ORDERS, orders);
    saveCart([]);
    location.href = "pesanan.html";
  });
  render();
}

/* ===================== HALAMAN PESANAN ===================== */
function initPesanan() {
  const STATUS = ["Diproses", "Dikemas", "Dikirim", "Selesai"];
  const box = document.getElementById("daftarPesanan");

  function render() {
    const orders = load(KEY_ORDERS);
    if (orders.length === 0) { box.innerHTML = '<p>Belum ada pesanan. <a href="produk.html">Mulai belanja</a></p>'; return; }
    box.innerHTML = orders.map(function (o, i) {
      let daftar = "";
      for (const it of o.items) { daftar += "<li>" + it.nama + " (" + it.ukuran + ") x" + it.qty + " - " + rupiah(it.harga * it.qty) + "</li>"; }
      const final = o.status === STATUS[STATUS.length - 1];
      return '<article class="order"><header><h3>' + o.id + '</h3><span class="badge s' + STATUS.indexOf(o.status) + '">' + o.status + '</span></header>' +
        '<p class="muted">' + o.tanggal + ' &middot; ' + o.pembeli.nama + ' (' + o.pembeli.telp + ') &middot; ' + o.pembayaran + '</p>' +
        '<p class="muted">' + o.pembeli.alamat + ', ' + o.pembeli.wilayah + '</p><ul>' + daftar + '</ul>' +
        '<p><strong>Total: ' + rupiah(o.total) + '</strong></p>' +
        '<button class="btn small" data-next="' + i + '"' + (final ? " disabled" : "") + '>Perbarui Status</button> ' +
        '<button class="btn small danger" data-del="' + i + '">Hapus</button></article>';
    }).join("");
  }

  box.addEventListener("click", function (e) {
    const orders = load(KEY_ORDERS);
    if (e.target.dataset.next !== undefined) {
      const o = orders[Number(e.target.dataset.next)];
      o.status = STATUS[Math.min(STATUS.indexOf(o.status) + 1, STATUS.length - 1)];
    } else if (e.target.dataset.del !== undefined) {
      orders.splice(Number(e.target.dataset.del), 1);
    } else { return; }
    save(KEY_ORDERS, orders); render();
  });
  document.getElementById("hapusSemua").addEventListener("click", function () {
    if (confirm("Hapus semua riwayat pesanan?")) { save(KEY_ORDERS, []); render(); }
  });
  render();
}

/* ===================== JALANKAN ===================== */
document.addEventListener("DOMContentLoaded", function () {
  // Bagian umum (semua halaman)
  updateBadge();
  const file = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("#menu a").forEach(function (a) {
    if (a.getAttribute("href") === file) a.classList.add("active");
  });
  document.getElementById("menuBtn").addEventListener("click", function () {
    document.getElementById("menu").classList.toggle("open");
  });

  // Bagian khusus halaman: jalan sesuai elemen yang ada
  if (document.getElementById("kategoriList")) initBeranda();
  if (document.getElementById("daftarProduk")) initProduk();
  if (document.getElementById("isiKeranjang")) initKeranjang();
  if (document.getElementById("daftarPesanan")) initPesanan();
});
