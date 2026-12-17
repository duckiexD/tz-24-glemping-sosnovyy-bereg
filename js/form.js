
const API_URL = "/api/booking";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#booking-form");
  const message = document.getElementById("formMessage");

  if (!form || !message) return;

  // Убираем старый обработчик из site.js.
  form.onsubmit = null;

  const submitButton = form.querySelector('button[type="submit"]');
  const houseSelect = form.querySelector('[name="house_type"]');
  const guestsSelect = form.querySelector('[name="guests"]');
  const checkInInput = form.querySelector('[name="check_in"]');
  const checkOutInput = form.querySelector('[name="check_out"]');

  function showMessage(text, type = "info") {
    message.textContent = text;
    message.dataset.type = type;
  }

  function trackError(fieldName, errorType) {
    if (window.trackEvent) {
      window.trackEvent("form_error", {
        field_name: fieldName,
        error_type: errorType
      });
    }
  }

  function getUtm(name, fallback) {
    return new URLSearchParams(location.search).get(name) || fallback;
  }

  function createRequestId() {
    return "REQ-" + crypto.randomUUID();
  }

  function calculateAccommodationValue(houseType, checkIn, nights) {
    const start = new Date(checkIn + "T00:00:00");
    let total = 0;

    for (let i = 0; i < nights; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);

      const day = date.getDay();
      const weekend = day === 5 || day === 6;

      const newyear =
        (date.getMonth() === 11 && date.getDate() >= 30) ||
        (date.getMonth() === 0 && date.getDate() <= 2);

      let price =
        houseType === "dome"
          ? (weekend ? 9900 : 7900)
          : (weekend ? 14900 : 11900);

      if (newyear) {
        price *= 1.5;
      } else if (
        (date.getMonth() >= 10 || date.getMonth() <= 1) &&
        !weekend
      ) {
        price *= 0.8;
      }

      total += price;
    }

    return total;
  }

  function updateGuestOptions() {
    const maxGuests = houseSelect.value === "dome" ? 2 : 4;

    Array.from(guestsSelect.options).forEach((option) => {
      option.disabled = Number(option.value) > maxGuests;
    });

    if (Number(guestsSelect.value) > maxGuests) {
      guestsSelect.value = String(maxGuests);
    }
  }

  houseSelect.addEventListener("change", updateGuestOptions);
  updateGuestOptions();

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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "")
      .replace(/[\s()-]/g, "");
    const email = String(data.get("email") || "").trim();
    const houseType = String(data.get("house_type") || "");
    const checkIn = String(data.get("check_in") || "");
    const checkOut = String(data.get("check_out") || "");
    const guests = Number(data.get("guests"));
    const comment = String(data.get("comment") || "").trim();

    const start = new Date(checkIn + "T00:00:00");
    const end = new Date(checkOut + "T00:00:00");
    const nights = Math.round((end - start) / 86400000);

    if (!/^\+7\d{10}$/.test(phone)) {
      showMessage("Введите телефон в формате +7XXXXXXXXXX.", "error");
      trackError("phone", "validation");
      return;
    }

    if (!["dome", "aframe"].includes(houseType)) {
      showMessage("Выберите тип домика.", "error");
      trackError("house_type", "validation");
      return;
    }

    if (
      !Number.isInteger(nights) ||
      nights < 1 ||
      nights > 14
    ) {
      showMessage(
        "Дата выезда должна быть позже даты заезда. Максимум — 14 ночей.",
        "error"
      );
      trackError("check_out", "validation");
      return;
    }

    if (
      !Number.isInteger(guests) ||
      guests < 1 ||
      guests > (houseType === "dome" ? 2 : 4)
    ) {
      showMessage("Недопустимое количество гостей.", "error");
      trackError("guests", "validation");
      return;
    }

    if (comment.length > 1000) {
      showMessage(
        "Комментарий не должен превышать 1000 символов.",
        "error"
      );
      trackError("comment", "validation");
      return;
    }

    const payload = {
      request_id: createRequestId(),
      name,
      phone,
      email,
      house_type: houseType,
      check_in: checkIn,
      nights,
      guests,
      comment,
      utm_source: getUtm("utm_source", "direct"),
      utm_medium: getUtm("utm_medium", "none"),
      utm_campaign: getUtm("utm_campaign", "not_set"),
      utm_content: getUtm("utm_content", "not_set")
    };

    submitButton.disabled = true;
    submitButton.textContent = "Отправляем...";

    showMessage("Отправляем заявку. Не закрывайте страницу.");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (
        !response.ok ||
        result.ok !== true ||
        result.request_id !== payload.request_id
      ) {
        throw new Error(
          result.error || "Сервер не подтвердил получение заявки"
        );
      }

      sessionStorage.setItem(
        "booking_request_id",
        payload.request_id
      );

      sessionStorage.setItem(
        "booking_name",
        payload.name
      );

      showMessage("Заявка принята! Перенаправляем...");

      let redirected = false;

      function goToThanks() {
        if (redirected) return;

        redirected = true;
        location.href = "thanks.html";
      }

      // Запасной переход, если GA4 не вызовет callback.
      const redirectTimer = setTimeout(goToThanks, 2000);

      // Отправляем событие только после подтверждения сервера.
      if (typeof window.gtag === "function") {
        window.gtag("event", "generate_lead", {
          lead_house_type: houseType,
          nights: nights,
          value: calculateAccommodationValue(
            houseType,
            checkIn,
            nights
          ),
          currency: "RUB",
          event_callback: () => {
            clearTimeout(redirectTimer);
            goToThanks();
          },
          event_timeout: 1500
        });
      } else {
        clearTimeout(redirectTimer);
        goToThanks();
      }

    } catch (error) {
      console.error("Ошибка отправки заявки:", error);

      trackError("booking_form", "server");

      showMessage(
        error.message ||
          "Не удалось отправить заявку. Попробуйте ещё раз.",
        "error"
      );

      submitButton.disabled = false;
      submitButton.textContent = "Отправить заявку ↗";
    }
  });
});
