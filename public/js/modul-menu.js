document.addEventListener("DOMContentLoaded", () => {

  // ==========================
  // CUSTOM MODAL
  // ==========================

  const modal = document.getElementById("menuDeleteModal");
  const message = document.getElementById("menuModalMessage");

  let selectedForm = null;

  // ==========================
  // TOAST NOTIFICATION
  // ==========================

  const toast = document.getElementById("menuToast");
  const toastMessage = document.getElementById("menuToastMessage");
  const flashMessage = document.getElementById("menuFlashMessage");

  let toastTimer;

  function showToast(text) {

    if (!toast || !toastMessage) return;

    clearTimeout(toastTimer);

    toastMessage.textContent = text;
    toast.hidden = false;

    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 4000);

  }

  if (flashMessage && toast && toastMessage) {

    showToast(flashMessage.textContent.trim());

    flashMessage.hidden = true;

  }

  // ==========================
  // EVENT DELEGATION
  // ==========================

  document.addEventListener("click", (event) => {

    const deleteButton =
      event.target.closest(".menu-btn-delete");

    if (deleteButton && modal && message) {

      selectedForm =
        deleteButton.closest(".menu-delete-form");

      if (!selectedForm) return;

      const menuName = deleteButton.dataset.menuName;

      message.textContent =
        `Apakah kamu yakin ingin menghapus menu "${menuName}"?`;

      modal.showModal();

    }

    if (event.target.closest("#menuCancelDelete") && modal) {

      modal.close();

    }

    if (event.target.closest("#menuConfirmDelete") && modal) {

      const form = selectedForm;

      modal.close();

      if (form) {
        form.requestSubmit();
      }

    }

    if (event.target.closest("#menuToastClose") && toast) {

      clearTimeout(toastTimer);
      toast.hidden = true;

    }

  });

  if (modal) {

    modal.addEventListener("close", () => {
      selectedForm = null;
    });

  }

  // ==========================
  // LIVE SEARCH
  // ==========================

  const searchInput = document.getElementById("menuSearch");
  const searchStatus = document.getElementById("menuSearchStatus");
  const noResult = document.getElementById("menuNoResult");
  const rows = document.querySelectorAll("[data-menu-row]");

  if (searchInput) {

    searchInput.addEventListener("input", () => {

      const keyword = searchInput.value.trim().toLowerCase();

      let visibleCount = 0;

      rows.forEach((row) => {

        const name = row
          .querySelector(".menu-name")
          .textContent.trim().toLowerCase();

        const category = row
          .querySelector(".menu-category")
          .textContent.trim().toLowerCase();

        const match =
          name.includes(keyword) ||
          category.includes(keyword);

        row.hidden = !match;

        if (match) {
          visibleCount++;
        }

      });

      if (searchStatus) {

        searchStatus.textContent =
          `Menampilkan ${visibleCount} dari ${rows.length} menu`;

      }

      if (noResult) {

        noResult.hidden = visibleCount !== 0;

      }

    });

  }

});