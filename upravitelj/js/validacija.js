import { books } from "./podaci.js";

// validacijske funkcije
export function errorMessage(field) {
  const v = field.validity;

  if (v.valueMissing) {
    return "Ovo polje je obavezno.";
  }

  if (v.tooShort) {
    return `Upiši barem ${field.minLength} znaka.`;
  }

  if (v.badInput) {
    return "Upiši broj.";
  }

  if (v.rangeUnderflow) {
    return `Najmanje ${field.min} stranica.`;
  }

  if (v.rangeOverflow) {
    return `Najviše ${field.max} stranica.`;
  }

  if (v.stepMismatch) {
    return `Upiši cijeli broj stranica.`;
  }

  if (v.customError) {
    return field.validationMessage; // iz vlastite validacijske funkcije
  }

  return "";
}

export function checkField(field) {
  const text = errorMessage(field); // text sadrži poruku ako polje nije u redu
  document.querySelector(`#${field.id}-error`).textContent = text;
  field.setAttribute("aria-invalid", text !== "");
  return text === ""; // true ako je polje u redu, a false ako nije
}

// "custom" validacijska funkcija
export function checkUniqueTitle(titleInput) {
  const title = titleInput.value.trim().toLowerCase(); // naslov upisan u kućicu
  const exists = books.some(
    (book) => book.title.trim().toLowerCase() === title,
  ); // postoji li takav naslov u popisu knjiga
  titleInput.setCustomValidity(
    exists ? "Knjiga s tim nazivom već je na popisu" : "",
  );
}