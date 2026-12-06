const catalog = await fetch("portfolio.json").then((response) => {
  if (!response.ok) throw new Error("catalog missing");
  return response.json();
});

const films = catalog.sections.flatMap((section) =>
  section.films.map((film) => ({ ...film, sectionId: section.id, sectionLabel: section.label }))
);

const clock = (seconds) => {
  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const esc = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

const still = (film) => `
  <span class="still">
    <img src="${esc(film.poster)}" alt="">
    <span class="play" aria-hidden="true"></span>
  </span>`;

document.querySelector("#intro").textContent = catalog.intro;
document.querySelector("#coming").textContent = catalog.coming;
document.querySelector("#updated").textContent = catalog.updated;

const featured = films.find((film) => film.featured) || films[0];
const feature = document.querySelector("#feature");
feature.innerHTML = `
  <button class="feature" type="button" data-id="${esc(featured.id)}" aria-label="Play ${esc(featured.title)}">
    ${still(featured)}
    <p class="feature-meta">Featured · ${esc(featured.title)} · ${clock(featured.seconds)}</p>
  </button>`;

document.querySelector("#sections").innerHTML = catalog.sections.map((section) => `
  <section class="section" id="${section.id}" aria-labelledby="${section.id}-label">
    <p class="label" id="${esc(section.id)}-label">${esc(section.label)}</p>
    <p class="section-intro">${esc(section.intro)}</p>
    ${section.films.map((film, index) => `
      <button class="film" type="button" data-id="${esc(film.id)}" aria-label="Play ${esc(film.title)}">
        ${still(film)}
        <span>
          <span class="index">${String(index + 1).padStart(2, "0")}</span>
          <h2>${esc(film.title)}</h2>
          <p class="film-meta">${clock(film.seconds)} · ${esc(film.context)}</p>
          <p>${esc(film.blurb)}</p>
        </span>
      </button>`).join("")}
  </section>`).join("");

document.querySelector("#about-copy").innerHTML = catalog.about.map((paragraph) => `<p>${paragraph}</p>`).join("");
document.querySelector("#tools").innerHTML = catalog.tools.map((tool) => `<li>${tool}</li>`).join("");

const dialog = document.querySelector("#player");
const video = document.querySelector("#video");

function openFilm(id) {
  const film = films.find((item) => item.id === id);
  if (!film) return;
  video.poster = film.poster;
  video.src = film.video;
  document.querySelector("#player-kicker").textContent = film.sectionLabel;
  document.querySelector("#player-title").textContent = film.title;
  document.querySelector("#player-meta").textContent = `${clock(film.seconds)} · ${film.context}`;
  document.querySelector("#player-blurb").textContent = film.blurb;
  document.body.classList.add("locked");
  dialog.showModal();
  video.play().catch(() => {});
}

function stopVideo() {
  video.pause();
  video.removeAttribute("src");
  video.load();
  document.body.classList.remove("locked");
}

document.body.addEventListener("click", (event) => {
  const button = event.target.closest("[data-id]");
  if (button) openFilm(button.dataset.id);
});
document.querySelector("#close").addEventListener("click", () => {
  stopVideo();
  if (dialog.open) dialog.close();
});
dialog.addEventListener("close", stopVideo);
