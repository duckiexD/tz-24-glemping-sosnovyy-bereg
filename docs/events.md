# События GA4

`generate_lead` отправлять только после успешного ответа Apps Script `ok:true`. Не передавать имя, телефон и e-mail в GA4.

| Событие | Назначение | Параметры |
|---|---|---|
| page_view, scroll, click, file_download, form_start, form_submit | Авто / Enhanced Measurement | параметры GA4 |
| generate_lead | Успешная заявка | lead_house_type, nights, value, currency |
| cta_click | CTA | button_name, page_section |
| house_view | Карточка домика | house_type |
| date_range_select | Период | check_in, nights, weekday_in |
| stay_calc | Пересчёт | house_type, nights, guests, total_price |
| activity_select | Услуга | activity |
| route_open | Способ проезда | transport |
| promo_copy | Промокод | promo_code |
| contact_click | Телефон/e-mail | contact_type |
| messenger_click | Мессенджер | messenger |
| social_click | Соцсеть | network, page_section |
| form_error | Ошибка формы | field_name, error_type |
| gallery_view | Галерея | house_type, photo_index |
| video_play | Видео | video_title (добавить при подключении видео) |
