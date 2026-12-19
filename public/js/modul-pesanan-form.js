// VALIDASI REAL-TIME FORM PESANAN

const formPesanan = document.querySelector('.pesanan-form');

if (formPesanan) {
  const pelanggan = document.getElementById('pelanggan_id');
  const menu = document.getElementById('menu_id');
  const meja = document.getElementById('meja_id');
  const jumlah = document.getElementById('jumlah');
  const status = document.getElementById('status');
  const subtotal = document.getElementById('subtotal');

  // Regular Expressions
  const regexAngka = /^[1-9]\d*$/;

  const regexStatus =
    /^(baru|diproses|selesai|dibatalkan)$/;

  // Aturan setiap field
  const aturan = [
    {
      field: pelanggan,
      regex: regexAngka,
      pesan: 'Silakan pilih pelanggan.'
    },
    {
      field: menu,
      regex: regexAngka,
      pesan: 'Silakan pilih menu.'
    },
    {
      field: meja,
      regex: regexAngka,
      pesan: 'Silakan pilih nomor meja.'
    },
    {
      field: jumlah,
      regex: regexAngka,
      pesan: 'Jumlah harus berupa bilangan bulat minimal 1.'
    },
    {
      field: status,
      regex: regexStatus,
      pesan: 'Silakan pilih status pesanan yang valid.'
    }
  ];

  // Menggunakan validasi JavaScript
  formPesanan.noValidate = true;

  // Membuat elemen pesan kesalahan dengan aman
  aturan.forEach(({ field }) => {
    const pesanError = document.createElement('small');

    pesanError.classList.add('pesanan-error');
    pesanError.id = `error-${field.id}`;

    pesanError.setAttribute('aria-live', 'polite');

    field.insertAdjacentElement('afterend', pesanError);

    field.setAttribute(
      'aria-describedby',
      pesanError.id
    );
  });

  // Validasi field
  const validasiField = ({ field, regex, pesan }) => {
    const nilai = field.value.trim();

    const pesanError = document.getElementById(
      `error-${field.id}`
    );

    const valid = regex.test(nilai) &&
      (field !== jumlah || Number.isSafeInteger(Number(nilai)));

    if (valid) {
      field.classList.remove('is-invalid');
      field.classList.add('is-valid');

      field.setAttribute('aria-invalid', 'false');

      pesanError.textContent = '';
    } else {
      field.classList.remove('is-valid');
      field.classList.add('is-invalid');

      field.setAttribute('aria-invalid', 'true');

      // textContent untuk menghindari injeksi HTML
      pesanError.textContent = pesan;
    }

    return valid;
  };

  // Validasi real-time ketika pengguna mengisi form
  aturan.forEach((item) => {
    item.field.addEventListener('input', () => {
      validasiField(item);
    });

    item.field.addEventListener('change', () => {
      validasiField(item);
    });
  });

  // Validasi ketika formulir disubmit
  formPesanan.addEventListener('submit', (event) => {
    const hasil = aturan.map(item => validasiField(item));

    if (!hasil.every(Boolean)) {
      event.preventDefault();

      const fieldSalah = aturan.find(
        item => item.field.classList.contains('is-invalid')
      );

      fieldSalah?.field.focus();
    }
  });

  // Menghitung subtotal secara real-time
  const hitungSubtotal = () => {
    const pilihan = menu.selectedOptions[0];

    const harga = Number(
      pilihan?.dataset.harga || 0
    );

    const jumlahPesanan = regexAngka.test(jumlah.value)
      && Number.isSafeInteger(Number(jumlah.value))
      ? Number(jumlah.value)
      : 0;

    const hasilSubtotal = harga * jumlahPesanan;

    subtotal.textContent =
      'Rp' + (
        Number.isFinite(hasilSubtotal) ? hasilSubtotal : 0
      ).toLocaleString('id-ID');
  };

  menu.addEventListener('change', hitungSubtotal);
  jumlah.addEventListener('input', hitungSubtotal);

  hitungSubtotal();
}