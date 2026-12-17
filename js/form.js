
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxT1A7MLCwc3erPmNJyzv3Q-KmVDhoITMohpegbFZW7zbU5jTs7fnFP7eRA8fKcQrrwYQ/exec";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#booking-form");
  const message = document.querySelector("#formMessage");

  if (!form || !message) return;

  const submitButton = form.querySelector('button[type="submit"]');
  const houseSelect = form.querySelector('[name="house_type"]');
  const guestsSelect = form.querySelector('[name="guests"]');
  const checkInInput = form.querySelector('[name="check_in"]');
  const checkOutInput = form.querySelector('[name="check_out"]');

  function showMessage(text, type = "info") {
    message.textContent = text;
    message.dataset.type = type;
  }

  function getUtm(name, fallback) {
    return new URLSearchParams(location.search).get(name) || fallback;
  }

  function createRequestId() {
    return "REQ-" + crypto.randomUUID();
  }

  // Ограничение количества гостей.
  function updateGuestOptions() {
    const maxGuests = houseSelect.value === "dome" ? 2 : 4;

    Array.from(guestsSelect.options).forEach(option => {
      option.disabled = Number(option.value) > maxGuests;
    });

    if (Number(guestsSelect.value) > maxGuests) {
      guestsSelect.value = String(maxGuests);
    }
  }

  houseSelect.addEventListener("change", updateGuestOptions);
  updateGuestOptions();

  // Настройка дат.
  const today = new Date();

  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  checkInInput.min = localToday;
  checkOutInput.min = localToday;

  checkInInput.addEventListener("change", () => {
    if (checkInInput.value) {
      checkOutInput.min = checkInInput.value;

      if (
        checkOutInput.value &&
        checkOutInput.value <= checkInInput.value
      ) {
        checkOutInput.value = "";
      }
    }
  });

  // Отправка заявки.
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").replace(/[\s()-]/g, "");
    const email = String(data.get("email") || "").trim();
    const houseType = String(data.get("house_type") || "");
    const checkIn = String(data.get("check_in") || "");
    const checkOut = String(data.get("check_out") || "");
    const guests = Number(data.get("guests"));

    // Получаем комментарий из формы.
    const comment = String(data.get("comment") || "").trim();

    const start = new Date(checkIn + "T00:00:00");
    const end = new Date(checkOut + "T00:00:00");
    const nights = Math.round((end - start) / 86400000);

    if (!/^\+7\d{10}$/.test(phone)) {
      showMessage("Введите телефон в формате +7XXXXXXXXXX.", "error");
      return;
    }

    if (!["dome", "aframe"].includes(houseType)) {
      showMessage("Выберите тип домика.", "error");
      return;
    }

    if (!Number.isInteger(nights) || nights < 1 || nights > 14) {
      showMessage(
        "Дата выезда должна быть позже даты заезда. Максимум — 14 ночей.",
        "error"
      );
      return;
    }

    if (
      !Number.isInteger(guests) ||
      guests < 1 ||
      guests > (houseType === "dome" ? 2 : 4)
    ) {
      showMessage("Недопустимое количество гостей.", "error");
      return;
    }

    if (comment.length > 1000) {
      showMessage("Комментарий не должен превышать 1000 символов.", "error");
      return;
    }

    // Данные, которые отправляются в Google Sheets.
    const payload = {
      request_id: createRequestId(),
      name: name,
      phone: phone,
      email: email,
      house_type: houseType,
      check_in: checkIn,
      nights: nights,
      guests: guests,

      // Теперь комментарий тоже отправляется.
      comment: comment,

      utm_source: getUtm("utm_source", "direct"),
      utm_medium: getUtm("utm_medium", "none"),
      utm_campaign: getUtm("utm_campaign", "not_set"),
      utm_content: getUtm("utm_content", "not_set")
    };

    submitButton.disabled = true;
    submitButton.textContent = "Отправляем...";

    showMessage("Отправляем заявку. Не закрывайте страницу.");

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload)
      });

      sessionStorage.setItem(
        "booking_request_id",
        payload.request_id
      );

      sessionStorage.setItem(
        "booking_name",
        payload.name
      );

      location.href = "thanks.html";

    } catch (error) {
      console.error("Ошибка отправки заявки:", error);

      showMessage(
        "Не удалось отправить заявку. Проверьте подключение к интернету и попробуйте ещё раз.",
        "error"
      );

      submitButton.disabled = false;
      submitButton.textContent = "Отправить заявку ↗";
    }
  });
});

