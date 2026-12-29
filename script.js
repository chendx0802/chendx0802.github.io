const content = window.SITE_CONTENT;

const state = {
  lang: "en",
  theme: "light",
};

const $ = (selector) => document.querySelector(selector);
const localized = (value) => {
  if (value === null || value === undefined) return "";
  return typeof value === "object" && ("zh" in value || "en" in value)
    ? value[state.lang] || value.zh || value.en || ""
    : value;
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const isExternal = (url) => /^https?:\/\//.test(url);
const linkAttributes = (url) =>
  isExternal(url) ? 'target="_blank" rel="noreferrer"' : "";

const renderRichText = (entry) => {
  if (!entry.parts) return escapeHtml(localized(entry));

  return entry.parts
    .map((part) => {
      if (part.url) {
        return `<a href="${escapeHtml(part.url)}" ${linkAttributes(part.url)}>${escapeHtml(
          localized(part.label),
        )}</a>`;
      }

      return escapeHtml(localized(part.text));
    })
    .join("");
};

function renderProfile() {
  $("#page-title").innerHTML = `<span class="name-primary">${escapeHtml(
    localized(content.profile.name),
  )}</span><span class="name-divider" aria-hidden="true"> - </span><span class="name-secondary">${escapeHtml(
    localized(content.profile.secondaryName),
  )}</span>`;
  $("#profile-mbti").href = content.profile.mbti.url;
  $("#profile-mbti-label").textContent = localized(content.profile.mbti.label);
  $("#profile-statements").innerHTML = content.profile.statements
    .map((statement) => `<p>${escapeHtml(localized(statement))}</p>`)
    .join("");
  $("#profile-bio").innerHTML = content.profile.bio
    .map((paragraph) => `<p>${renderRichText(paragraph)}</p>`)
    .join("");
  $("#profile-links").innerHTML = content.profile.links
    .map(
      (link) =>
        `<a href="${escapeHtml(link.url)}" ${linkAttributes(link.url)}>${escapeHtml(
          localized(link.label),
        )}<span aria-hidden="true">↗</span></a>`,
    )
    .join("");

  const photo = $("#profile-photo");
  photo.src = content.profile.photo;
  photo.alt = localized(content.profile.photoAlt);
  $("#profile-caption").textContent = localized(content.profile.photoCaption);
}

function renderActivities() {
  $("#activity-list").innerHTML = content.activities
    .map(
      (item) => `
        <article class="activity-item">
          <time>${escapeHtml(item.date)}</time>
          <p>
            <a href="${escapeHtml(item.url)}" ${linkAttributes(item.url)}>${escapeHtml(
              localized(item.highlight),
            )}</a>
            ${escapeHtml(localized(item.text))}
          </p>
        </article>`,
    )
    .join("");
}

function renderMedia(media, index) {
  if (!media) return "";
  const src = escapeHtml(media.src);
  const alt = escapeHtml(localized(media.alt));

  if (media.type === "video") {
    const preview = escapeHtml(media.preview || media.src);
    const label = state.lang === "zh" ? "播放完整视频" : "Watch full video";
    return `
      <button class="video-preview" type="button" data-video-index="${index}" aria-label="${label}: ${alt}">
        <video class="publication-media" autoplay muted loop playsinline preload="metadata" tabindex="-1" aria-hidden="true"${media.poster ? ` poster="${escapeHtml(media.poster)}"` : ""}>
          <source src="${preview}" type="video/mp4" />
        </video>
        <span class="video-preview-label"><span aria-hidden="true">▶</span> ${label}</span>
      </button>`;
  }

  return `<img class="publication-media" src="${src}" alt="${alt}" width="640" height="360" loading="lazy" />`;
}

function renderPublications() {
  $("#publication-list").innerHTML = content.publications
    .map(
      (item, index) => item.hidden ? "" : `
        <article class="publication-card">
          <div class="publication-visual">
            ${renderMedia(item.media, index)}
            <span class="media-index" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
          </div>
          <div class="publication-copy">
            ${item.badge ? `<p class="badge">${escapeHtml(localized(item.badge))}</p>` : ""}
            <h3>${escapeHtml(localized(item.title))}</h3>
            <p class="authors">${escapeHtml(localized(item.authors))}</p>
            <p class="venue">${escapeHtml(localized(item.venue))}</p>
            <p class="summary">${escapeHtml(localized(item.summary))}</p>
            <nav class="item-links" aria-label="${escapeHtml(localized(item.title))}">
              ${item.links
                .map(
                  (link) =>
                    `<a href="${escapeHtml(link.url)}" ${linkAttributes(link.url)}>${escapeHtml(
                      localized(link.label),
                    )}<span aria-hidden="true">↗</span></a>`,
                )
                .join("")}
            </nav>
          </div>
        </article>`,
    )
    .join("");
}

function renderTimeline(target, items) {
  $(target).innerHTML = items
    .map((item) => {
      const logos = item.logos ?? [];
      const periodParts = localized(item.period).split(/\s*—\s*/);
      const periodMarkup = periodParts
        .map((part, index) => `${index === 1 ? '<span class="timeline-dash" aria-hidden="true">—</span>' : ""}<span>${escapeHtml(part)}</span>`)
        .join("");
      const organization = escapeHtml(localized(item.organization));
      const organizationMarkup = item.url && item.url !== "#"
        ? `<a href="${escapeHtml(item.url)}" ${linkAttributes(item.url)}>${organization}</a>`
        : organization;
      const logoMarkup = logos.length
        ? `<div class="timeline-logos">
            ${logos
              .map(
                (logo) => `<a class="timeline-logo-link timeline-logo-link--${escapeHtml(logo.variant)}" href="${escapeHtml(
                  logo.url,
                )}" ${linkAttributes(logo.url)} aria-label="${escapeHtml(localized(logo.alt))}">
                    <img class="timeline-logo timeline-logo--${escapeHtml(logo.variant)}" src="${escapeHtml(
                      logo.src,
                    )}" alt="${escapeHtml(localized(logo.alt))}" />
                  </a>`,
              )
              .join("")}
          </div>`
        : "";

      return `
        <article class="timeline-item ${logos.length ? "timeline-item--with-logos" : "timeline-item--plain"}">
          <time>${periodMarkup}</time>
          ${logoMarkup}
          <div class="timeline-content">
            <h3>${organizationMarkup}</h3>
            <p class="timeline-role">${escapeHtml(localized(item.role))}</p>
            ${localized(item.details) ? `<p class="timeline-details">${escapeHtml(localized(item.details))}</p>` : ""}
            ${item.advisors ? `<p class="timeline-details timeline-advisors">${renderRichText(item.advisors)}</p>` : ""}
          </div>
        </article>`;
    })
    .join("");
}

const certificates = content.honors.flatMap(group =>
  group.awards.flatMap(award =>
    award.certificates.map(cert => ({ ...cert, title: award.title, issuer: award.issuer })),
  ),
);

function renderHonors() {
  const zh = state.lang === "zh";
  $("#honors-title").textContent = localized(content.site.sections.honors);
  $("#view-honors span").textContent = zh
    ? `查看全部 ${certificates.length} 张证书`
    : `View all ${certificates.length} certificates`;
  $("#honors-gallery-title").textContent = zh ? "荣誉证书" : "Certificates";
  $("#honors-close").setAttribute("aria-label", zh ? "关闭" : "Close");
  $("#honors-prev").setAttribute("aria-label", zh ? "上一张" : "Previous certificate");
  $("#honors-next").setAttribute("aria-label", zh ? "下一张" : "Next certificate");
  $("#honors-list").innerHTML = content.honors.map(group => `
    <div>
      <h3>${escapeHtml(localized(group.title))}</h3>
      ${group.awards.map(award => {
        const start = certificates.findIndex(item => item.file === award.certificates[0].file);
        const years = award.certificates.map(item => item.year).reverse().join(" · ");
        return `<button type="button" class="honor-row" data-start="${start}" aria-haspopup="dialog">
          <span>${escapeHtml(localized(award.title))}</span>
          <small>${escapeHtml(years)}</small>
          <span aria-hidden="true">↗</span>
        </button>`;
      }).join("")}
    </div>`).join("");
}

function renderText() {
  document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
  document.title = localized(content.site.title);
  $("#activities-title").textContent = localized(content.site.sections.activities);
  $("#publications-title").textContent = localized(content.site.sections.publications);
  $("#education-title").textContent = localized(content.site.sections.education);
  $("#experience-title").textContent = localized(content.site.sections.experience);
  $("#contact-title").textContent = localized(content.site.sections.contact);
  $("#footer-copyright").textContent = localized(content.footer.copyright);
  $("#footer-update").textContent = localized(content.footer.updated);
  $("#language-toggle").textContent = state.lang === "zh" ? "EN" : "中";
  $("#language-toggle").setAttribute(
    "aria-label",
    state.lang === "zh" ? "Switch to English" : "切换到中文",
  );

  $("#contact-description").textContent = localized(content.contact.description);
  $("#contact-privacy").textContent = localized(content.contact.privacy);
  $("#name-label").textContent = localized(content.contact.fields.name.label);
  $("#visitor-name").placeholder = localized(content.contact.fields.name.placeholder);
  $("#message-label").textContent = localized(content.contact.fields.message.label);
  $("#visitor-message").placeholder = localized(content.contact.fields.message.placeholder);
  $("#message-submit").textContent = localized(content.contact.submit);
  $("#message-subject").value = localized(content.contact.subject);
}

function render() {
  renderText();
  renderProfile();
  renderActivities();
  renderPublications();
  renderTimeline("#education-list", content.education);
  renderTimeline("#experience-list", content.experience);
  renderHonors();
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  $("#theme-toggle").setAttribute(
    "aria-label",
    state.theme === "dark" ? "切换到明亮模式" : "切换到深色模式",
  );
  $("#theme-toggle span").textContent = state.theme === "dark" ? "☀" : "☾";
}

$("#language-toggle").addEventListener("click", () => {
  state.lang = state.lang === "zh" ? "en" : "zh";
  render();
});

$("#theme-toggle").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
});

applyTheme();
render();

const videoDialog = $("#project-video-dialog");
const fullVideo = $("#project-full-video");

$("#publication-list").addEventListener("click", (event) => {
  const trigger = event.target.closest(".video-preview");
  if (!trigger) return;
  const item = content.publications[Number(trigger.dataset.videoIndex)];
  if (item?.media?.type !== "video") return;
  $("#project-video-title").textContent = localized(item.title);
  $("#project-video-close").setAttribute("aria-label", state.lang === "zh" ? "关闭视频" : "Close video");
  document.querySelectorAll(".video-preview video").forEach((video) => video.pause());
  fullVideo.src = item.media.src;
  fullVideo.poster = item.media.poster || "";
  fullVideo.muted = false;
  fullVideo.loop = false;
  videoDialog.showModal();
  document.body.classList.add("video-dialog-open");
  fullVideo.play().catch(() => {});
});

$("#project-video-close").addEventListener("click", () => videoDialog.close());
videoDialog.addEventListener("click", (event) => {
  if (event.target !== videoDialog) return;
  const bounds = videoDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) videoDialog.close();
});
videoDialog.addEventListener("close", () => {
  fullVideo.pause();
  fullVideo.removeAttribute("src");
  fullVideo.load();
  document.body.classList.remove("video-dialog-open");
  document.querySelectorAll(".video-preview video").forEach((video) => video.play().catch(() => {}));
});

const honorsDialog = $("#honors-dialog");
const stage = $("#honors-stage");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentHonor = 0;
let rotationTimer;

function showHonor(index) {
  const count = certificates.length;
  currentHonor = (index + count) % count;
  const item = certificates[currentHonor];
  const issuer = item.issuer || {
    zh: "南京信息工程大学",
    en: "Nanjing University of Information Science and Technology",
  };
  $("#honor-name").textContent = localized(item.title);
  $("#honor-detail").textContent = `${item.year} · ${localized(issuer)}`;
  $("#honors-count").textContent = `${currentHonor + 1} / ${count}`;

  // Keep each slide in place so it can move between the center and the wings.
  certificates.forEach((cert, i) => {
    const distance = (i - currentHonor + count) % count;
    const offset = distance > count / 2 ? distance - count : distance;
    let image = stage.children[i];
    if (!image) {
      image = document.createElement("img");
      image.draggable = false;
      stage.append(image);
    }
    if (Math.abs(offset) <= 1 && !image.hasAttribute("src")) {
      image.src = "assets/honors/" + cert.file;
    }
    image.alt = offset === 0 ? `${localized(cert.title)} · ${cert.year}` : "";
    image.dataset.offset = offset;
  });
}

function setRotation(playing) {
  clearInterval(rotationTimer);
  rotationTimer = playing ? setInterval(() => showHonor(currentHonor + 1), 5500) : null;
  const play = $("#honors-play");
  play.textContent = playing ? "Ⅱ" : "▶";
  play.setAttribute("aria-label", playing
    ? localized({ zh: "暂停轮播", en: "Pause slideshow" })
    : localized({ zh: "开始轮播", en: "Play slideshow" }));
  $(".honors-caption").setAttribute("aria-live", playing ? "off" : "polite");
}

function openHonors(index) {
  showHonor(index);
  honorsDialog.showModal();
  setRotation(!reducedMotion.matches);
}

function stepHonor(direction) {
  setRotation(false);
  showHonor(currentHonor + direction);
}

$("#view-honors").addEventListener("click", () => openHonors(0));
$("#honors-list").addEventListener("click", event => {
  const row = event.target.closest(".honor-row");
  if (row) openHonors(Number(row.dataset.start));
});
$("#honors-prev").addEventListener("click", () => stepHonor(-1));
$("#honors-next").addEventListener("click", () => stepHonor(1));
$("#honors-play").addEventListener("click", () => setRotation(!rotationTimer));
$("#honors-close").addEventListener("click", () => honorsDialog.close());
honorsDialog.addEventListener("close", () => setRotation(false));
honorsDialog.addEventListener("keydown", event => {
  if (event.key === "ArrowRight") stepHonor(1);
  if (event.key === "ArrowLeft") stepHonor(-1);
});
honorsDialog.addEventListener("click", event => {
  if (event.target !== honorsDialog) return;
  const rect = honorsDialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) honorsDialog.close();
});

let touchStart;
stage.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  touchStart = event.clientX;
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener("pointercancel", () => { touchStart = undefined; });
stage.addEventListener("pointerup", event => {
  if (!event.isPrimary || touchStart === undefined) return;
  const delta = touchStart - event.clientX;
  touchStart = undefined;
  if (Math.abs(delta) > 36) return stepHonor(Math.sign(delta));
  const center = stage.querySelector('[data-offset="0"]').getBoundingClientRect();
  if (event.clientX < center.left) stepHonor(-1);
  else if (event.clientX > center.right) stepHonor(1);
  else setRotation(!rotationTimer);
});
let lastWheel = 0;
stage.addEventListener("wheel", event => {
  if (event.ctrlKey) return;
  event.preventDefault();
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (Math.abs(delta) < 2 || event.timeStamp - lastWheel < 400) return;
  lastWheel = event.timeStamp;
  stepHonor(Math.sign(delta));
}, { passive: false });

const messageForm = $("#message-form");
const submitButton = $("#message-submit");
const formStatus = $("#form-status");

function setFormStatus(message, type = "") {
  formStatus.textContent = message;
  formStatus.dataset.type = type;
}

messageForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!messageForm.reportValidity()) return;

  const endpoint = content.contact.endpoint.trim();
  if (!endpoint || endpoint.includes("your-form-id") || endpoint.includes("你的表单ID")) {
    setFormStatus(localized(content.contact.setup), "setup");
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = localized(content.contact.sending);
  setFormStatus("");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: new FormData(messageForm),
      headers: { Accept: "application/json" },
    });

    if (!response.ok) throw new Error(`Submission failed: ${response.status}`);

    messageForm.reset();
    setFormStatus(localized(content.contact.success), "success");
  } catch (error) {
    console.error(error);
    setFormStatus(localized(content.contact.error), "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = localized(content.contact.submit);
  }
});
