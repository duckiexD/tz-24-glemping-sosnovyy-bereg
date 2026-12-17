/**
 * Приёмник заявок для Google Sheets.
 * TODO: реализовать doPost, валидацию полей, защиту от дублей по request_id,
 * запись UTM-меток и возврат статуса согласно разделу 6 ТЗ.
 */
function doPost(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: false, message: "Приёмник ещё не настроен" }))
    .setMimeType(ContentService.MimeType.JSON);
}
