import { createApi } from "./components/api.js";
import { createCardElement } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";
import { clearValidation, enableValidation } from "./components/validation.js";

const validationConfig = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

const places = document.querySelector(".places__list");
const connectionForm = document.querySelector(".connection__form");
const connection = document.querySelector(".connection");
const statusMessage = document.querySelector(".connection__status");

const profilePopup = document.querySelector(".popup_type_edit");
const profileForm = profilePopup.querySelector(".popup__form");
const profileTitleInput = profileForm.elements["user-name"];
const profileDescriptionInput = profileForm.elements["user-description"];

const cardPopup = document.querySelector(".popup_type_new-card");
const cardForm = cardPopup.querySelector(".popup__form");
const cardNameInput = cardForm.elements["place-name"];
const cardLinkInput = cardForm.elements["place-link"];

const avatarPopup = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarPopup.querySelector(".popup__form");
const avatarInput = avatarForm.elements["user-avatar"];

const removePopup = document.querySelector(".popup_type_remove-card");
const removeForm = removePopup.querySelector(".popup__form");

const imagePopup = document.querySelector(".popup_type_image");
const imageElement = imagePopup.querySelector(".popup__image");
const imageCaption = imagePopup.querySelector(".popup__caption");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");
const editProfile = document.querySelector(".profile__edit-button");
const addCard = document.querySelector(".profile__add-button");

let api;
let userId;
let cardToDelete;

function updateProfile({ name, about, avatar }) {
  profileTitle.textContent = name;
  profileDescription.textContent = about;
  profileAvatar.style.backgroundImage = `url("${avatar}")`;
}

function showError(error) {
  statusMessage.textContent = error.message || "Не удалось связаться с сервером. Попробуйте ещё раз.";
}

function openPicture({ name, link }) {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imagePopup);
}

function confirmDelete(id, element) {
  cardToDelete = { id, element };
  removeForm.querySelector(".popup__request-error").textContent = "";
  openModalWindow(removePopup);
}

function renderCard(data) {
  return createCardElement(data, {
    userId,
    onPreviewPicture: openPicture,
    onDeleteCard: confirmDelete,
    onLikeIcon: api.updateLike,
    onError: showError,
  });
}

function connect(cohort, token) {
  statusMessage.textContent = "Загружаем профиль и карточки…";
  const connectionApi = createApi(cohort, token);

  return Promise.all([connectionApi.getUserInfo(), connectionApi.getCardList()])
    .then(([user, cards]) => {
      api = connectionApi;
      userId = user._id;
      updateProfile(user);
      cards.forEach((card) => places.append(renderCard(card)));
      connectionForm.reset();
      connection.hidden = true;
      statusMessage.textContent = "";
      [profileAvatar, editProfile, addCard].forEach((button) => {
        button.disabled = false;
      });
    })
    .catch(showError);
}

function submitForm(form, popup, loadingText, request, applyResult) {
  const button = form.querySelector(".popup__button");
  const buttonText = button.textContent;
  const inputs = form.querySelectorAll("input");

  const errorElement = form.querySelector(".popup__request-error");
  errorElement.textContent = "";
  popup.dataset.submitting = "true";
  button.disabled = true;
  button.textContent = loadingText;
  inputs.forEach((input) => {
    input.readOnly = true;
  });

  request()
    .then((data) => {
      applyResult(data);
      closeModalWindow(popup);
    })
    .catch((error) => {
      errorElement.textContent = error.message;
    })
    .finally(() => {
      delete popup.dataset.submitting;
      button.disabled = false;
      button.textContent = buttonText;
      inputs.forEach((input) => {
        input.readOnly = false;
      });
    });
}

function openForm(form, popup) {
  clearValidation(form, validationConfig);
  form.querySelector(".popup__request-error").textContent = "";
  openModalWindow(popup);
}

editProfile.addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  openForm(profileForm, profilePopup);
});

addCard.addEventListener("click", () => {
  cardForm.reset();
  openForm(cardForm, cardPopup);
});

profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  openForm(avatarForm, avatarPopup);
});

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitForm(profileForm, profilePopup, "Сохранение…",
    () => api.updateProfile({ name: profileTitleInput.value, about: profileDescriptionInput.value }),
    updateProfile);
});

cardForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitForm(cardForm, cardPopup, "Создание…",
    () => api.addCard({ name: cardNameInput.value, link: cardLinkInput.value }),
    (card) => places.prepend(renderCard(card)));
});

avatarForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitForm(avatarForm, avatarPopup, "Сохранение…",
    () => api.updateAvatar(avatarInput.value), updateProfile);
});

removeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const { id, element } = cardToDelete;
  submitForm(removeForm, removePopup, "Удаление…",
    () => api.deleteCard(id), () => element.remove());
});

connectionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = connectionForm.querySelector("button");
  button.disabled = true;
  connect(connectionForm.elements.cohort.value.trim(), connectionForm.elements.token.value.trim())
    .finally(() => {
      button.disabled = false;
    });
});

document.querySelectorAll(".popup").forEach(setCloseModalWindowEventListeners);
enableValidation(validationConfig);

if (import.meta.env.DEV && import.meta.env.VITE_MESTO_TOKEN && import.meta.env.VITE_MESTO_COHORT) {
  connect(import.meta.env.VITE_MESTO_COHORT, import.meta.env.VITE_MESTO_TOKEN);
}
