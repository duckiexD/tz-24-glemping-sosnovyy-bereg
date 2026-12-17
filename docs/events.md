# События GA4

## 1. Общие правила

- Идентификатор ресурса GA4: `G-28GHTNNVLM`.
- События отправляются через `js/analytics.js` и `js/form.js`.
- `generate_lead` отправляется только после подтверждения успешного сохранения заявки сервером (`ok: true`).
- Имя, телефон и e-mail посетителя в GA4 не передаются.
- Названия событий и параметров записываются в формате `snake_case`.

## 2. Таблица событий

| Событие | Назначение | Где реализовано | Параметры |
|---|---|---|---|
| `page_view` | Просмотр страницы | GA4 Enhanced Measurement | `page_location`, `page_title` |
| `scroll` | Прокрутка страницы | GA4 Enhanced Measurement | `percent_scrolled` |
| `click` | Переход на внешний сайт | GA4 Enhanced Measurement | `link_url`, `outbound` |
| `file_download` | Скачивание файла | GA4 Enhanced Measurement и `js/analytics.js` | `file_name`, `file_extension` |
| `form_start` | Начало заполнения формы | GA4 Enhanced Measurement | `form_id` |
| `form_submit` | Отправка формы | GA4 Enhanced Measurement | `form_id` |
| `generate_lead` | Успешная заявка | `js/form.js` | `lead_house_type`, `nights`, `value`, `currency` |
| `cta_click` | Нажатие CTA | `js/analytics.js` | `button_name`, `page_section` |
| `house_view` | Просмотр карточки домика | `js/analytics.js` | `house_type` |
| `date_range_select` | Выбор дат | `js/site.js` | `check_in`, `nights`, `weekday_in` |
| `stay_calc` | Расчёт проживания | `js/site.js` | `house_type`, `nights`, `guests`, `total_price` |
| `activity_select` | Выбор услуги | `js/analytics.js` | `activity` |
| `route_open` | Раскрытие способа проезда | `js/site.js` | `transport` |
| `promo_copy` | Копирование промокода | `js/site.js` | `promo_code` |
| `contact_click` | Нажатие телефона или e-mail | `js/analytics.js` | `contact_type` |
| `messenger_click` | Переход в мессенджер | `js/analytics.js` | `messenger` |
| `social_click` | Переход в социальную сеть | `js/analytics.js` | `network`, `page_section` |
| `form_error` | Ошибка заполнения или отправки формы | `js/form.js`, `js/site.js` | `field_name`, `error_type` |
| `gallery_view` | Просмотр фотографии | По выбору, требует проверки | `house_type`, `photo_index` |
| `video_play` | Запуск видео | По выбору, при подключении видео | `video_title` |

## 3. Пользовательские определения GA4

Созданы семь пользовательских параметров уровня события:

| Параметр | Использование |
|---|---|
| `button_name` | `cta_click` |
| `page_section` | `cta_click`, `social_click` |
| `house_type` | `house_view`, `stay_calc` |
| `nights` | `date_range_select`, `stay_calc` |
| `activity` | `activity_select` |
| `transport` | `route_open` |
| `messenger` | `messenger_click` |

## 4. Ключевые события

Согласно техническому заданию, ключевыми должны быть:

- `generate_lead`
- `contact_click`
- `messenger_click`

Статус настройки ключевых событий необходимо проверить после появления событий в списке GA4.

## 5. Проверки

| Событие | Результат проверки |
|---|---|
| `cta_click` | Проверено |
| `house_view` | Проверено |
| `activity_select` | Проверено |
| `contact_click` | Проверено |
| `messenger_click` | Проверено |
| `booking_form_submit` | Проверено, требует сверки с автоматическим `form_submit` |
| `file_download` | Проверено |
| `stay_calc` | Проверено |
| `route_open` | Проверено |
| `promo_copy` | Проверено |
| `date_range_select` | Проверено |
| `form_error` | Проверено |
| `generate_lead` | Проверено: событие и четыре параметра отображаются в GA4 |

## 6. Что осталось проверить

- Появление трёх ключевых событий в списке GA4 и их настройка.
- Автоматические события Enhanced Measurement.
- Реализацию `social_click` при наличии реальных ссылок на социальные сети.
- Дополнительные события `gallery_view` и `video_play`.
- Отсутствие дублирования автоматических и собственных событий.