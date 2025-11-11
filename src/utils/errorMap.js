export function toUserMessage(err) {
  if (err?.name === "TypeError" && /fetch/i.test(String(err.message))) {
    return "Нет соединения с сервером. Проверьте сеть.";
  }

  const status = err?.status ?? err?.response?.status;

  if (status === 401) return "Неверный email или пароль.";
  if (status === 409) return "Этот email уже зарегистрирован.";
  if (status === 400) return "Некорректные данные. Проверьте поля и попробуйте снова.";
  if (status === 404) return "Запрошенный ресурс не найден.";
  if (status >= 500) return "На сервере что-то сломалось. Попробуйте позже.";

  return "Не удалось выполнить операцию. Попробуйте ещё раз.";
}
