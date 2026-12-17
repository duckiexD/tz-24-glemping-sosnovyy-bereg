
document.addEventListener("DOMContentLoaded", () => {
  // Мобильное меню
  const menu = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  if (menu && nav) {
    menu.onclick = () => nav.classList.toggle("open");
  }

  // Событие открытия маршрута
  document.querySelectorAll(".routes details").forEach((d) => {
    d.addEventListener("toggle", () => {
      if (d.open && window.trackEvent) {
        window.trackEvent("route_open", {
          transport: d.dataset.transport || "unknown"
        });
      }
    });
  });

  // Копирование промокода
  const copy = document.getElementById("copyPromo");

  if (copy) {
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText("WINTER20");

        document.getElementById("copyStatus").textContent =
          "Промокод скопирован";

        if (window.trackEvent) {
          window.trackEvent("promo_copy", {
            promo_code: "WINTER20"
          });
        }
      } catch {
        document.getElementById("copyStatus").textContent =
          "Скопируйте WINTER20 вручную";
      }
    };
  }

  // Календарь и калькулятор
  const grid = document.getElementById("calendarGrid");

  if (grid) {
    let shown = new Date();
    shown.setDate(1);

    const start = document.getElementById("checkIn");
    const end = document.getElementById("checkOut");
    const label = document.getElementById("monthLabel");

    let a = null;
    let b = null;
    let lastTrackedRange = "";

    const fmt = (d) => d.toISOString().slice(0, 10);

    // Отправка события выбора диапазона дат
    function trackDateRangeSelect() {
      if (!a || !b || b <= a) return;

      const nights = Math.round((b - a) / 86400000);
      const checkIn = fmt(a);
      const rangeKey = `${checkIn}_${fmt(b)}`;

      if (rangeKey === lastTrackedRange) return;

      lastTrackedRange = rangeKey;

      if (window.trackEvent) {
        window.trackEvent("date_range_select", {
          check_in: checkIn,
          nights: nights,
          weekday_in: [
            "sunday",
            "monday",
            "tuesday",
            "wednesday",
            "thursday",
            "friday",
            "saturday"
          ][a.getDay()]
        });
      }
    }

    function draw() {
      label.textContent = shown.toLocaleDateString("ru-RU", {
        month: "long",
        year: "numeric"
      });

      grid.innerHTML = "";

      ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"].forEach((x) => {
        const s = document.createElement("span");
        s.textContent = x;
        grid.append(s);
      });

      const offset = new Date(
        shown.getFullYear(),
        shown.getMonth(),
        1
      ).getDay();

      for (let i = 0; i < offset; i++) {
        grid.append(document.createElement("i"));
      }

      const count = new Date(
        shown.getFullYear(),
        shown.getMonth() + 1,
        0
      ).getDate();

      for (let n = 1; n <= count; n++) {
        const d = new Date(
          shown.getFullYear(),
          shown.getMonth(),
          n
        );

        const btn = document.createElement("button");
        btn.textContent = n;
        btn.disabled = d < new Date(new Date().toDateString());

        if (
          (a && fmt(d) === fmt(a)) ||
          (b && fmt(d) === fmt(b))
        ) {
          btn.classList.add("selected");
        }

        btn.onclick = () => {
          if (!a || b || d <= a) {
            a = d;
            b = null;
            lastTrackedRange = "";
          } else {
            b = d;
          }

          start.value = a ? fmt(a) : "";
          end.value = b ? fmt(b) : "";

          draw();
          calc();
          trackDateRangeSelect();
        };

        grid.append(btn);
      }
    }

    document.getElementById("prevMonth").onclick = () => {
      shown.setMonth(shown.getMonth() - 1);
      draw();
    };

    document.getElementById("nextMonth").onclick = () => {
      shown.setMonth(shown.getMonth() + 1);
      draw();
    };

    [start, end].forEach((x) => {
      x.onchange = () => {
        a = start.value
          ? new Date(start.value + "T00:00:00")
          : null;

        b = end.value
          ? new Date(end.value + "T00:00:00")
          : null;

        lastTrackedRange = "";

        draw();
        calc();
        trackDateRangeSelect();
      };
    });

    const ids = [
      "houseType",
      "guests",
      "bath",
      "breakfast",
      "ski",
      "transfer",
      "pets"
    ];

    ids.forEach((id) => {
      document.getElementById(id).addEventListener("change", calc);
    });

    // Расчёт стоимости
    function calc() {
      if (!a || !b || b <= a) {
        document.getElementById("priceBreakdown").textContent =
          "Выберите даты для расчёта.";

        document.getElementById("totalPrice").textContent = "— ₽";
        return;
      }

      const nights = Math.round((b - a) / 86400000);
      let sum = 0;
      const lines = [];

      for (let i = 0; i < nights; i++) {
        const d = new Date(a);
        d.setDate(a.getDate() + i);

        const w = d.getDay();
        const weekend = w === 5 || w === 6;

        const newyear =
          (d.getMonth() === 11 && d.getDate() >= 30) ||
          (d.getMonth() === 0 && d.getDate() <= 2);

        let price =
          document.getElementById("houseType").value === "dome"
            ? (weekend ? 9900 : 7900)
            : (weekend ? 14900 : 11900);

        let desc = weekend ? "выходной" : "будни";

        if (newyear) {
          price *= 1.5;
          desc = "новогодняя ночь";
        } else if (
          (d.getMonth() >= 10 || d.getMonth() <= 1) &&
          !weekend
        ) {
          price *= 0.8;
          desc += " · скидка 20%";
        }

        sum += price;

        lines.push(`
          <div>
            <span>${d.toLocaleDateString("ru-RU", {
              day: "numeric",
              month: "short"
            })} · ${desc}</span>
            <b>${price.toLocaleString("ru-RU")} ₽</b>
          </div>
        `);
      }

      const guests = +document.getElementById("guests").value;

      for (const [id, cost, title] of [
        ["bath", 4500, "Баня"],
        ["breakfast", 800 * guests * nights, "Завтраки"],
        ["ski", 600 * nights, "Лыжи"],
        ["transfer", 3000, "Трансфер"],
        ["pets", 1500, "Животное"]
      ]) {
        if (
          document.getElementById(id).checked &&
          !(id === "pets" &&
            document.getElementById("houseType").value !== "aframe")
        ) {
          sum += cost;

          lines.push(`
            <div>
              <span>${title}</span>
              <b>${cost.toLocaleString("ru-RU")} ₽</b>
            </div>
          `);
        }
      }

      document.getElementById("priceBreakdown").innerHTML =
        lines.join("");

      document.getElementById("totalPrice").textContent =
        sum.toLocaleString("ru-RU") + " ₽";

      if (window.trackEvent) {
        window.trackEvent("stay_calc", {
          house_type: document.getElementById("houseType").value,
          nights: nights,
          guests: guests,
          total_price: sum
        });
      }
    }

    draw();

    document.getElementById("bookFromCalc").onclick = () => {
      location.href =
        `contacts.html?house=${document.getElementById("houseType").value}` +
        `&check_in=${start.value}` +
        `&check_out=${end.value}` +
        `&guests=${document.getElementById("guests").value}`;
    };
  }

  // Предзаполнение формы из параметров URL
  const form = document.getElementById("booking-form");

  if (form) {
    const p = new URLSearchParams(location.search);

    if (p.get("house")) {
      document.getElementById("formHouse").value =
        p.get("house") === "aframe" ? "А-фрейм" : "Купол";
    }

    ["check_in", "check_out", "guests"].forEach((k) => {
      if (form.elements[k] && p.get(k)) {
        form.elements[k].value = p.get(k);
      }
    });

    form.onsubmit = (e) => {
      e.preventDefault();

      const phone = form.elements.phone.value.replace(/\D/g, "");
      const msg = document.getElementById("formMessage");

      if (phone.length < 10) {
        msg.textContent = "Проверьте номер телефона.";

        if (window.trackEvent) {
          window.trackEvent("form_error", {
            field_name: "phone",
            error_type: "validation"
          });
        }

        return;
      }

      if (!form.elements.consent.checked) {
        msg.textContent =
          "Необходимо согласие на обработку данных.";
        return;
      }

      msg.textContent =
        "Поля проверены. Отправка в Google Sheets будет подключена следующим этапом.";
    };
  }
});
