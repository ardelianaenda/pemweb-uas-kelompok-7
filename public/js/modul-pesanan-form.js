(() => {
  const form = document.querySelector('.pesanan-form');

  if (!form) return;

  const API = '/api/pesanan';

  const modal = document.getElementById('modalFormPesanan');
  const judul = document.getElementById('judulFormPesanan');
  const batal = document.getElementById('batalFormPesanan');

  const simpan = form.querySelector('button[type="submit"]');

  const pelanggan = form.querySelector('#pelanggan_id');
  const menu = form.querySelector('#menu_id');
  const meja = form.querySelector('#meja_id');
  const jumlah = form.querySelector('#jumlah');
  const status = form.querySelector('#status');
  const subtotal = form.querySelector('#subtotal');

  const fields = [
    pelanggan,
    menu,
    meja,
    jumlah,
    status
  ];

  const regexAngka = /^[1-9]\d*$/;
  const regexStatus =
    /^(baru|diproses|selesai|dibatalkan)$/;

  const actionLama = form.getAttribute('action') || '';

  const editMatch = actionLama.match(
    /^\/pesanan\/edit\/([1-9]\d*)$/
  );

  let idEdit = editMatch
    ? Number(editMatch[1])
    : null;

  let sedangMemuat = false;
  let sedangSimpan = false;

  let siap = !modal && !simpan.disabled;
  let tombolPembuka = null;
  let retryAction = null;

  form.noValidate = true;

  // FETCH API

  async function requestJSON(url, options = {}) {
    if (window.PesananUI) {
      return window.PesananUI.requestJSON(url, options);
    }

    const res = await fetch(url, options);

    const hasil = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        hasil.pesan || `HTTP Error ${res.status}`
      );
    }

    if (hasil.sukses !== true) {
      throw new Error('Respons API tidak valid.');
    }

    return hasil;
  }

  // UI STATE FORMULIR

  const stateBox = document.createElement('div');

  stateBox.className = 'pesanan-api-state';
  stateBox.setAttribute('aria-live', 'polite');

  const stateText = document.createElement('span');
  stateText.id = 'pesananFormStateText';

  const retry = document.createElement('button');

  retry.type = 'button';
  retry.className = 'btn btn-secondary btn-sm';
  retry.textContent = 'Coba Lagi';
  retry.hidden = true;

  stateBox.append(stateText, retry);
  form.prepend(stateBox);

  function setState(state, pesan, action = null) {
    stateBox.dataset.state = state;

    stateText.textContent = pesan;

    retryAction = action;

    retry.hidden = !action;
  }

  retry.addEventListener('click', () => {
    if (retryAction) retryAction();
  });

  function aturTombol() {
    const busy = sedangMemuat || sedangSimpan;

    simpan.disabled = busy || !siap;

    fields.forEach(field => {
      field.disabled = busy || !siap;
    });

    if (batal) {
      batal.disabled = busy;
    }

    retry.disabled = busy;

    simpan.textContent = sedangSimpan
      ? 'Menyimpan...'
      : idEdit
        ? 'Simpan Perubahan'
        : 'Simpan Pesanan';
  }

  // VALIDASI REGEX DAN ANTI-XSS

  const aturan = [
    {
      field: pelanggan,
      pesan: 'Silakan pilih pelanggan.'
    },
    {
      field: menu,
      pesan: 'Silakan pilih menu.'
    },
    {
      field: meja,
      pesan: 'Silakan pilih nomor meja.'
    },
    {
      field: jumlah,
      pesan: 'Jumlah harus berupa bilangan bulat minimal 1.'
    },
    {
      field: status,
      pesan: 'Status pesanan tidak valid.'
    }
  ];

  function angkaValid(value) {
    const angka = Number(value);

    return (
      regexAngka.test(value) &&
      Number.isSafeInteger(angka) &&
      angka <= 2147483647
    );
  }

  aturan.forEach(item => {
    const error = document.createElement('small');

    error.className = 'pesanan-error';

    error.id = `error-${item.field.id}`;

    error.setAttribute('aria-live', 'polite');

    item.field.insertAdjacentElement(
      'afterend',
      error
    );

    item.field.setAttribute(
      'aria-describedby',
      error.id
    );

    item.error = error;
  });

  function validasiField(item) {
    const nilai = item.field.value.trim();

    const valid = item.field === status
      ? regexStatus.test(nilai)
      : angkaValid(nilai);

    item.field.classList.toggle(
      'is-valid',
      valid
    );

    item.field.classList.toggle(
      'is-invalid',
      !valid
    );

    item.field.setAttribute(
      'aria-invalid',
      String(!valid)
    );

    // Pesan aman dari injeksi HTML
    item.error.textContent = valid
      ? ''
      : item.pesan;

    return valid;
  }

  function resetValidasi() {
    aturan.forEach(item => {
      item.field.classList.remove(
        'is-valid',
        'is-invalid'
      );

      item.field.removeAttribute('aria-invalid');

      item.error.textContent = '';
    });
  }

  aturan.forEach(item => {
    item.field.addEventListener('input', () => {
      validasiField(item);
    });

    item.field.addEventListener('change', () => {
      validasiField(item);
    });
  });

  // PERHITUNGAN SUBTOTAL

  function rupiah(nilai) {
    return 'Rp' + Number(nilai || 0)
      .toLocaleString('id-ID');
  }

  function hitungSubtotal() {
    const pilihan = menu.selectedOptions[0];

    const harga = Number(
      pilihan?.dataset.harga || 0
    );

    const qty = angkaValid(jumlah.value)
      ? Number(jumlah.value)
      : 0;

    subtotal.textContent = rupiah(harga * qty);
  }

  menu.addEventListener('change', hitungSubtotal);
  jumlah.addEventListener('input', hitungSubtotal);

  // MEMBUAT DROPDOWN DARI DATA API

  function isiDropdown(
    select,
    data,
    placeholder,
    label
  ) {
    const fragment = document.createDocumentFragment();

    const kosong = document.createElement('option');

    kosong.value = '';
    kosong.textContent = placeholder;

    fragment.appendChild(kosong);

    data.forEach(item => {
      const option = document.createElement('option');

      option.value = String(item.id);
      option.textContent = label(item);

      if (item.harga !== undefined) {
        option.dataset.harga = String(item.harga);
      }

      fragment.appendChild(option);
    });

    select.replaceChildren(fragment);
  }

  // GET OPTIONS DAN GET DETAIL

  async function muatForm() {
    if (sedangMemuat || sedangSimpan) return;

    sedangMemuat = true;
    siap = false;

    setState('loading', 'Memuat formulir...');

    aturTombol();

    try {
      const [hasilOptions, hasilDetail] =
        await Promise.all([
          requestJSON(`${API}/options`),

          idEdit
            ? requestJSON(`${API}/${idEdit}`)
            : Promise.resolve(null)
        ]);

      const options = hasilOptions.data;

      isiDropdown(
        pelanggan,
        options.pelanggan,
        'Pilih Pelanggan',
        p => p.nama
      );

      isiDropdown(
        menu,
        options.menu,
        'Pilih Menu',
        m => `${m.nama} - ${rupiah(m.harga)} (Stok: ${m.stok})`
      );

      isiDropdown(
        meja,
        options.meja,
        'Pilih Meja',
        m => m.nomor_meja
      );

      if (hasilDetail) {
        const data = hasilDetail.data;

        pelanggan.value = String(data.pelanggan_id);
        menu.value = String(data.menu_id);
        meja.value = String(data.meja_id);
        jumlah.value = String(data.jumlah);
        status.value = data.status;
      } else {
        jumlah.value = '1';
        status.value = 'baru';
      }

      siap =
        options.menu.length > 0 &&
        options.pelanggan.length > 0 &&
        options.meja.length > 0;

      if (siap) {
        setState('success', 'Formulir siap diisi.');
      } else {
        setState(
          'empty',
          'Data pelanggan, menu, atau meja belum tersedia.',
          muatForm
        );
      }

      resetValidasi();
      hitungSubtotal();

    } catch (error) {
      setState(
        'error',
        `Gagal memuat formulir: ${error.message}`,
        muatForm
      );

    } finally {
      sedangMemuat = false;
      aturTombol();
    }
  }

  // MEMBUKA CUSTOM MODAL

  function bukaModal(id = null, tombol = null) {
    if (
      !modal ||
      sedangMemuat ||
      sedangSimpan ||
      modal.classList.contains('active')
    ) return;

    idEdit = id;
    tombolPembuka = tombol;

    form.reset();
    resetValidasi();

    subtotal.textContent = 'Rp0';

    judul.textContent = idEdit
      ? 'Edit Pesanan'
      : 'Tambah Pesanan';

    modal.classList.add('active');

    modal.setAttribute('aria-hidden', 'false');

    muatForm();
  }

  function tutupModal(paksa = false) {
    if (!modal) return;

    if (
      (sedangMemuat || sedangSimpan) &&
      !paksa
    ) return;

    modal.classList.remove('active');

    modal.setAttribute('aria-hidden', 'true');

    if (tombolPembuka?.isConnected) {
      tombolPembuka.focus();
    }

    tombolPembuka = null;
  }

  if (modal) {
    // Event Delegation untuk tombol tambah dan edit
    document.addEventListener('click', event => {
      const tombol = event.target.closest(
        '#btnTambahPesanan, .btn-edit-pesanan'
      );

      if (!tombol) return;

      event.preventDefault();

      if (tombol.id === 'btnTambahPesanan') {
        bukaModal(null, tombol);
      } else {
        bukaModal(Number(tombol.dataset.id), tombol);
      }
    });

    batal.addEventListener('click', () => {
      tutupModal();
    });

    modal.addEventListener('click', event => {
      if (event.target === modal) {
        tutupModal();
      }
    });

    document.addEventListener('keydown', event => {
      if (
        event.key === 'Escape' &&
        modal.classList.contains('active')
      ) {
        tutupModal();
      }
    });
  }

  // CREATE DAN UPDATE DENGAN FETCH API

  form.addEventListener('submit', async event => {
    event.preventDefault();

    if (
      sedangSimpan ||
      sedangMemuat ||
      !siap
    ) return;

    const hasilValidasi = aturan.map(
      item => validasiField(item)
    );

    if (!hasilValidasi.every(Boolean)) {
      const salah = aturan.find(item =>
        item.field.classList.contains('is-invalid')
      );

      salah?.field.focus();

      setState(
        'error',
        'Periksa kembali data formulir.'
      );

      return;
    }

    const payload = {
      pelanggan_id: Number(pelanggan.value),
      menu_id: Number(menu.value),
      meja_id: Number(meja.value),
      jumlah: Number(jumlah.value),
      status: status.value
    };

    sedangSimpan = true;

    aturTombol();

    setState('loading', 'Menyimpan pesanan...');

    try {
      const hasil = await requestJSON(
        idEdit ? `${API}/${idEdit}` : API,
        {
          method: idEdit ? 'PUT' : 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify(payload)
        }
      );

      setState('success', hasil.pesan);

      if (modal && window.PesananUI) {
        tutupModal(true);

        window.PesananUI.tampilkanToast(
          hasil.pesan
        );

        // Update tabel tanpa reload halaman
        await window.PesananUI.muatDaftar();

      } else if (!idEdit) {
        form.reset();
        resetValidasi();
        hitungSubtotal();
      }

    } catch (error) {
      setState(
        'error',
        `Gagal menyimpan pesanan: ${error.message}`
      );

    } finally {
      sedangSimpan = false;
      aturTombol();
    }
  });

  setState('idle', 'Formulir siap digunakan.');

  hitungSubtotal();
  aturTombol();
})();