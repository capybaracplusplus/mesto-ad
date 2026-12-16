const cardTemplate = document.getElementById("card-template");

function updateLikeState(button, count, likes, userId) {
  const isLiked = likes.some((like) => like._id === userId);
  button.classList.toggle("card__like-button_is-active", isLiked);
  button.setAttribute("aria-pressed", isLiked);
  count.textContent = likes.length;
}

export function createCardElement(data, { userId, onPreviewPicture, onLikeIcon, onDeleteCard, onError }) {
  const cardElement = cardTemplate.content.querySelector(".card").cloneNode(true);
  const likeButton = cardElement.querySelector(".card__like-button");
  const likeCount = cardElement.querySelector(".card__like-count");
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");
  const cardImage = cardElement.querySelector(".card__image");

  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardElement.querySelector(".card__title").textContent = data.name;
  updateLikeState(likeButton, likeCount, data.likes, userId);

  likeButton.addEventListener("click", () => {
    const isLiked = likeButton.getAttribute("aria-pressed") === "true";
    likeButton.disabled = true;
    onLikeIcon(data._id, isLiked)
      .then((card) => updateLikeState(likeButton, likeCount, card.likes, userId))
      .catch(onError)
      .finally(() => {
        likeButton.disabled = false;
      });
  });

  if (data.owner._id === userId) {
    deleteButton.addEventListener("click", () => onDeleteCard(data._id, cardElement));
  } else {
    deleteButton.remove();
  }

  cardImage.addEventListener("click", () => onPreviewPicture(data));
  return cardElement;
}
