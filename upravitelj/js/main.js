import { books } from "./podaci.js";
import { checkField, checkUniqueTitle } from "./validacija.js";

console.log(books);

const list = document.querySelector("#list");
const counter = document.querySelector("#counter");
const empty = document.querySelector("#empty");

const state = {
  query: "",
  genre: "all",
  sort: "title",
};

function createItem(book) {
  const li = document.createElement("li");
  li.dataset.id = book.id;
  li.className = "flex items-center gap-2 rounded bg-white p-3 shadow";
  li.classList.toggle("opacity-60", book.read);

  const text = document.createElement("span");
  text.className = "flex-1";
  text.classList.toggle("line-through", book.read);
  text.textContent = `${book.title} - ${book.genre} - ${book.pages} str.`;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.dataset.action = "toggle";
  toggle.className =
    "rounded bg-emerald-100 px-2 py-1 text-sm hover:bg-emerald-200";
  toggle.textContent = book.read ? "Vrati" : "Pročitano";

  const remove = document.createElement("button");
  remove.type = "button";
  remove.dataset.action = "delete";
  remove.className = "rounded bg-red-100 px-2 py-1 text-sm hover:bg-red-200";
  remove.textContent = "Obriši";

  li.append(text, toggle, remove);
  return li;
}

function visibleBooks() {
  const query = state.query.trim().toLowerCase();

  const filtered = books.filter((book) => {
    const matchesQuery = book.title.toLowerCase().includes(query);
    const matchesGenre = state.genre === "all" || book.genre === state.genre;
    return matchesQuery && matchesGenre;
  });

  const comparisons = {
    title: (a, b) => a.title.localeCompare(b.title, "hr"),
    "pages-asc": (a, b) => a.pages - b.pages,
    "pages-desc": (a, b) => b.pages - a.pages,
  };

  return filtered.toSorted(comparisons[state.sort]);
}

function render() {
  const visible = visibleBooks();
  list.replaceChildren(...visible.map(createItem));
  counter.textContent = `Prikazano ${visible.length} od ${books.length} knjiga`;
  empty.hidden = visible.length > 0;
}

list.addEventListener("click", (event) => {
  console.log(`target: ${event.target}: currentTarget: ${event.currentTarget}`);

  const button = event.target.closest("[data-action]");
  console.log("Button", button);
  if (!button) return;

  console.log("Idemo dalje");
  const id = button.closest("li").dataset.id;

  if (button.dataset.action === "toggle") {
    const book = books.find((b) => b.id === id);
    book.read = !book.read;
  } else if (button.dataset.action === "delete") {
    books.splice(
      books.findIndex((b) => b.id === id),
      1,
    );
  }

  render();
});

document.querySelector("#hint-close").addEventListener(
  "click",
  () => {
    document.querySelector("#hint").remove();
  },
  { once: true },
);

// dodavanje novog elementa

const form = document.querySelector("#add-form");
const titleInput = form.elements.title; // ili document.querySelector("#title");
const message = document.querySelector("#message");

let submitAttempted = false;

form.addEventListener("submit", (event) => {
  event.preventDefault(); // jako važno

  submitAttempted = true;
  titleInput.value = titleInput.value.trim();
  checkUniqueTitle(titleInput);
  const fields = [...form.elements].filter(
    (el) => el.willValidate && el.required,
  );   // (title, genre, pages)
  const results = fields.map(checkField); // npr (true, false, true)
  const firstInvalid = fields[results.indexOf(false)]; // npr. genre
  // fokusiramo prvi netočan
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const formData = new FormData(form);
  const data = Object.fromEntries(formData);

  books.push({
    id: crypto.randomUUID(),
    title: data.title,
    genre: data.genre,
    pages: Number(data.pages),
    read: form.elements.read.checked,
  });

  render();

  message.textContent = `Dodano: ${data.title}`;
  form.reset();
  submitAttempted = false;
  titleInput.focus();
});

form.addEventListener("input", (event) => {
  if (event.target === titleInput) checkUniqueTitle(titleInput);
  if (submitAttempted && event.target.required) checkField(event.target);
});

const search = document.querySelector("#search");

search.addEventListener("input", (event) => {
  state.query = event.target.value;
  render();
});

search.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    search.value = "";
    state.query = "";
    render();
  }
});

const genreFilter = document.querySelector("#genre-filter");
const genres = [...new Set(books.map((book) => book.genre))].sort((a, b) =>
  a.localeCompare(b, "hr"),
);
for (const genre of genres) {
  genreFilter.append(new Option(genre, genre));
}

genreFilter.addEventListener("change", (event) => {
  state.genre = event.target.value;
  render();
});

document.querySelector("#sort").addEventListener("change", (event) => {
  state.sort = event.target.value;
  render();
});

render();