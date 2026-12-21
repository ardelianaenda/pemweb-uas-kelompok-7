document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("mejaModal");
  const modalMessage = document.getElementById("mejaModalMessage");
  const toast = document.getElementById("mejaToast");
  const search = document.getElementById("mejaSearch");
  const tableBody = document.getElementById("mejaTableBody");
  const total = document.getElementById("mejaTotal");
  const empty = document.getElementById("mejaEmpty");

  let selectedForm = null;
  let previousFocus = null;

  // MEMBUKA MODAL MENGGUNAKAN CLASSLIST
  const openModal = () => {
    if (!modal) return;

    previousFocus = document.activeElement;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");

    modal.querySelector("[data-meja-action='batal']")?.focus();
  };

  // MENUTUP MODAL MENGGUNAKAN CLASSLIST
  const closeModal = () => {
    if (!modal) return;

    modal.classList.remove("is-open");

    selectedForm = null;
    previousFocus?.focus();

    modal.setAttribute("aria-hidden", "true");
  };

  // EVENT DELEGATION PADA INDUK TABEL
  if (tableBody) {
    tableBody.addEventListener("click", (event) => {
      const button = event.target.closest(
        "[data-meja-action='hapus']"
      );

      if (!button || !tableBody.contains(button)) return;

      selectedForm = button.closest("[data-form-hapus]");

      if (!selectedForm || !modal) return;

      modalMessage.textContent =
        `Apakah kamu yakin ingin menghapus meja ${button.dataset.nomor}?`;

      openModal();
    });
  }

  // TOMBOL MODAL DAN KLIK AREA LUAR
  if (modal) {
    modal.addEventListener("click", (event) => {

      // Menutup modal ketika backdrop diklik
      if (event.target === modal) {
        closeModal();
        return;
      }

      const button = event.target.closest("[data-meja-action]");

      if (!button) return;

      const action = button.dataset.mejaAction;

      // Menutup modal melalui tombol Batal
      if (action === "batal") {
        closeModal();
      }

      // Konfirmasi hapus data
      if (action === "konfirmasi" && selectedForm) {
        button.disabled = true;
        selectedForm.submit();
      }
    });
  }

  // MENUTUP MODAL MELALUI TOMBOL ESCAPE
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      modal?.classList.contains("is-open")
    ) {
      closeModal();
    }
  });

  // TOAST NOTIFICATION
  if (toast) {
    toast.addEventListener("click", (event) => {
      if (event.target.closest("[data-meja-action='tutup-toast']")) {
        toast.remove();
      }
    });

    setTimeout(() => {
      toast.remove();
    }, 4000);
  }

  // LIVE SEARCH
  if (search && tableBody) {
    const rows = tableBody.querySelectorAll("[data-meja-row]");

    search.addEventListener("input", () => {
      const keyword = search.value.trim().toLowerCase();
      let visibleCount = 0;

      rows.forEach((row) => {
        const cells = Array.from(row.cells).slice(0, 4);

        const data = cells
          .map((cell) => cell.textContent.toLowerCase())
          .join(" ");

        const match = data.includes(keyword);

        row.hidden = !match;

        if (match) {
          visibleCount++;
        }
      });

      total.textContent =
        `Total: ${visibleCount} dari ${rows.length} meja`;

      empty.hidden = visibleCount !== 0;

      empty.cells[0].textContent = keyword
        ? "Data meja tidak ditemukan."
        : "Belum ada data meja.";
    });
  }

  // VALIDASI REGEX REAL-TIME
  const form = document.getElementById("formMeja");

  if (form) {
    const nomor = document.getElementById("nomor_meja");
    const kapasitas = document.getElementById("kapasitas");
    const status = document.getElementById("status");

    const nomorRegex = /^[A-Za-z0-9]+(?:[- ][A-Za-z0-9]+)*$/;
    const kapasitasRegex = /^[1-9][0-9]*$/;
    const statusRegex = /^(tersedia|terisi|reservasi)$/;

    form.noValidate = true;

    const showValidation = (input, valid, message) => {
      const feedback = document.getElementById(
        `${input.id}-feedback`
      );

      input.classList.toggle("meja-valid", valid);
      input.classList.toggle("meja-invalid", !valid);

      input.setAttribute("aria-invalid", String(!valid));

      feedback.classList.toggle("meja-text-valid", valid);
      feedback.classList.toggle("meja-text-invalid", !valid);

      // ANTI-XSS MENGGUNAKAN TEXTCONTENT
      feedback.textContent = message;

      return valid;
    };

    const validateNomor = () => {
      const value = nomor.value.trim();

      const valid =
        nomorRegex.test(value) && value.length <= 20;

      return showValidation(
        nomor,
        valid,
        valid
          ? "Nomor meja valid."
          : "Gunakan 1-20 karakter huruf, angka, spasi, atau tanda hubung."
      );
    };

    const validateKapasitas = () => {
      const value = kapasitas.value.trim();

      const valid =
        kapasitasRegex.test(value) &&
        Number.isSafeInteger(Number(value));

      return showValidation(
        kapasitas,
        valid,
        valid
          ? "Kapasitas meja valid."
          : "Kapasitas harus berupa bilangan bulat positif."
      );
    };

    const validateStatus = () => {
      const valid = statusRegex.test(status.value);

      return showValidation(
        status,
        valid,
        valid
          ? "Status meja valid."
          : "Pilih status meja yang tersedia."
      );
    };

    nomor.addEventListener("input", validateNomor);
    kapasitas.addEventListener("input", validateKapasitas);
    status.addEventListener("change", validateStatus);

    form.addEventListener("submit", (event) => {
      const nomorValid = validateNomor();
      const kapasitasValid = validateKapasitas();
      const statusValid = validateStatus();

      if (!nomorValid || !kapasitasValid || !statusValid) {
        event.preventDefault();

        if (!nomorValid) {
          nomor.focus();
        } else if (!kapasitasValid) {
          kapasitas.focus();
        } else {
          status.focus();
        }
      }
    });
  }
});