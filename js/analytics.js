
// ==========================================
// GOOGLE ANALYTICS 4 — СОСНОВЫЙ БЕРЕГ
// ==========================================

const GA_ID = "G-28GHTNNVLM";

window.dataLayer = window.dataLayer || [];

function gtag() {
  window.dataLayer.push(arguments);
}

window.gtag = gtag;

// Инициализация GA4
const gaScript = document.createElement("script");

gaScript.async = true;
gaScript.src =
  "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;

document.head.appendChild(gaScript);

gtag("js", new Date());

gtag("config", GA_ID, {
  send_page_view: true
});

// Универсальная функция отправки событий
window.trackEvent = function (name, params = {}) {
  gtag("event", name, params);
};

// ==========================================
// ОТСЛЕЖИВАНИЕ КЛИКОВ
// ==========================================

document.addEventListener("click", function (e) {
  const el = e.target.closest("[data-event]");

  if (!el) return;

  const d = el.dataset;

  const eventMap = {
    cta_click: {
      button_name: d.buttonName,
      page_section: d.pageSection
    },

    house_view: {
      house_type: d.houseType
    },

    activity_select: {
      activity: d.activity
    },

    contact_click: {
      contact_type: d.contactType
    },

    messenger_click: {
      messenger: d.messenger
    },

    social_click: {
      network: d.network,
      page_section: d.pageSection
    },

    promo_copy: {
      promo_code: d.promoCode
    },

    file_download: {
      file_name: (el.getAttribute("href") || "").split("/").pop(),
      file_extension: "pdf"
    }
  };

  window.trackEvent(d.event, eventMap[d.event] || {});
});

// ==========================================
// СОБЫТИЕ ОТПРАВКИ ФОРМЫ
// ==========================================

document.addEventListener("submit", function (e) {
  if (e.target.id !== "booking-form") return;

  window.trackEvent("booking_form_submit", {
    form_name: "booking_form"
  });
});
