const serverUrl = "https://mesto.nomoreparties.co/v1";

export function createApi(cohort, token) {
  function request(path, method = "GET", data) {
    return fetch(`${serverUrl}/${encodeURIComponent(cohort)}${path}`, {
      method,
      headers: {
        authorization: token,
        "Content-Type": "application/json",
      },
      body: data === undefined ? undefined : JSON.stringify(data),
    }).then((response) => {
      if (!response.ok) {
        throw new Error(`Сервер ответил с кодом ${response.status}.`);
      }
      return response.json();
    });
  }

  return {
    getUserInfo: () => request("/users/me"),
    getCardList: () => request("/cards"),
    updateProfile: (data) => request("/users/me", "PATCH", data),
    updateAvatar: (avatar) => request("/users/me/avatar", "PATCH", { avatar }),
    addCard: (data) => request("/cards", "POST", data),
    deleteCard: (id) => request(`/cards/${id}`, "DELETE"),
    updateLike: (id, isLiked) => request(`/cards/likes/${id}`, isLiked ? "DELETE" : "PUT"),
  };
}
