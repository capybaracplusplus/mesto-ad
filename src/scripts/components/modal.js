const handleEscUp = (evt) => {
  if (evt.key === "Escape") {
    const activePopup = document.querySelector(".popup_is-opened");
    if (activePopup && !activePopup.dataset.submitting) {
      closeModalWindow(activePopup);
    }
  }
};

export const openModalWindow = (modalWindow) => {
  modalWindow.classList.add("popup_is-opened");
  document.addEventListener("keyup", handleEscUp);
};

export const closeModalWindow = (modalWindow) => {
  modalWindow.classList.remove("popup_is-opened");
  document.removeEventListener("keyup", handleEscUp);
};

export const setCloseModalWindowEventListeners = (modalWindow) => {
  const closeButtonElement = modalWindow.querySelector(".popup__close")
  closeButtonElement.addEventListener("click", () => {
    if (!modalWindow.dataset.submitting) {
      closeModalWindow(modalWindow);
    }
  });

  modalWindow.addEventListener("mousedown", (evt) => {
    if (evt.target === modalWindow && !modalWindow.dataset.submitting) {
      closeModalWindow(modalWindow);
    }
  });
}
