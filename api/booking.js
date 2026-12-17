
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxT1A7MLCwc3erPmNJyzv3Q-KmVDhoITMohpegbFZW7zbU5jTs7fnFP7eRA8fKcQrrwYQ/exec";

export default async function handler(req, res) {
  // Разрешаем только POST-запросы
  if (req.method !== "POST") {
    return res.status(405).json({
      ok: false,
      error: "Метод не поддерживается"
    });
  }

  try {
    const payload =
      typeof req.body === "string"
        ? JSON.parse(req.body)
        : req.body;

    if (!payload || typeof payload !== "object") {
      return res.status(400).json({
        ok: false,
        error: "Некорректные данные заявки"
      });
    }

    // Передаём заявку в Google Apps Script
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload),
      redirect: "follow"
    });

    const responseText = await response.text();

    let result;

    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error("Google Apps Script вернул некорректный ответ");
    }

    // Возвращаем настоящий результат браузеру
    return res.status(200).json(result);

  } catch (error) {
    console.error("Ошибка API бронирования:", error);

    return res.status(502).json({
      ok: false,
      error: "Не удалось получить подтверждение от сервера заявок"
    });
  }
}
