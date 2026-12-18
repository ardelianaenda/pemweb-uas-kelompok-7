document.addEventListener("DOMContentLoaded", () => {

  const modal = document.getElementById("menuDeleteModal");
  const message = document.getElementById("menuModalMessage");

  if (!modal || !message) return;

  let selectedForm = null;

  // EVENT DELEGATION
  document.addEventListener("click", (event) => {

    // Tombol hapus
    const deleteButton = event.target.closest(".menu-btn-delete");

    if (deleteButton) {

      selectedForm = deleteButton.closest(".menu-delete-form");

      if (!selectedForm) return;

      const menuName = deleteButton.dataset.menuName;

      // Menggunakan textContent untuk mencegah XSS
      message.textContent =
        `Apakah kamu yakin ingin menghapus menu "${menuName}"?`;

      modal.showModal();
    }

    // Tombol batal
    if (event.target.closest("#menuCancelDelete")) {
      modal.close();
    }

    // Tombol konfirmasi hapus
    if (event.target.closest("#menuConfirmDelete")) {

      const form = selectedForm;

      modal.close();

      if (form) {
        form.requestSubmit();
      }
    }

  });

  // Reset ketika modal ditutup
  modal.addEventListener("close", () => {
    selectedForm = null;
  });

});