
document.addEventListener("DOMContentLoaded", () => {
  const requestId = sessionStorage.getItem("booking_request_id");
  const name = sessionStorage.getItem("booking_name");

  const requestElement = document.querySelector("#thanksRequestId");
  const nameElement = document.querySelector("#thanksName");

  if (requestId && requestElement) {
    requestElement.textContent = requestId;
  } else if (requestElement) {
    requestElement.textContent = "Не указан";
  }

  if (name && nameElement) {
    nameElement.textContent = name + "!";
  }
});
