document.addEventListener("DOMContentLoaded", () => {
  // --- Inject CSS ---
  const css = `
    .people-grid {
      display: grid !important;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
      justify-items: start;
      align-items: start;
      padding: 0 4px;
    }

    .person h2,
    #alumni .person h4 {
      font-size: 21px; /* alumni and general names */
      margin: 0 0 0.1em 0;
      line-height: 1.2;
      font-weight: 700;
    }
    /* Make alumni names a bit smaller */
    #alumni .person h4 { font-size: 19px; }
    #alumni { display: block; }
    #alumni .people-grid {
      grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
    }
    .alumni-group { padding: 0; }
    .alumni-group + .alumni-group { margin-top: 1.75rem; }
    .alumni-group > h3 {
      font-size: 23px;
      color: #666;
      margin: 0 4px 0.75rem;
    }
    .person p {
      font-size: 16px;
      margin: 0;
      line-height: 1.4;
    }
    .note {
      font-size: 12px;
      color: #555;
      font-style: italic;
      margin: 0 0 0.35rem 0;
    }

    /* Circular photos */
    .person-image {
      width: 144px; height: 144px; /* 20% larger */
      border-radius: 50%;
      object-fit: cover;
      display: block;
      margin-bottom: 0.5rem;
    }

    /* Current member links in primary color */
    .person-info a {
      color: var(--primary, #0066cc);
      text-decoration: none;
      font-size:22px; /* PhD slightly larger */
    }
    .person-info a:hover { text-decoration: underline; }

    /* Extended group */
    .extended-names {
      color: black;
      text-align: left !important;
      margin: 0 auto;
      max-width: 800px;
      padding: 0 1rem;
      font-size: 20px; /* Extended group smallest but close */
    }
    
    @media (min-width: 768px) {
      .extended-names {
        padding-left: 3rem;
        padding-right: 3rem;
      }
    }
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // --- Data (add optional `note` anywhere) ---
  const data = {
    postdocs: [
      { name: "Thomas Zhang", photo: "images/member_photos/thomas_zhang.png", website: "https://thomaszh3.github.io/", interests: "", note: "co-advised with Max Simchowitz" }
    ],
    phdAdvisees: [
      { name: "Jacob Springer",  photo: "images/member_photos/jacob_springer.png",  website: "https://sprin.xyz/", interests: "", note: "" },
      { name: "Gaurav Ghosal",   photo: "images/member_photos/gaurav_ghosal.png",   website: "https://grghosal.github.io", interests: "", note: "" },
      { name: "Chen Wu",         photo: "images/member_photos/chen_wu.png",         website: "https://chenwu.io/", interests: "" },
      { name: "Ziqian Zhong",    photo: "images/member_photos/ziqian_zhong.png",    website: "https://fjzzq2002.github.io/", interests: "" },
      { name: "Jingchu Gai",    photo: "images/member_photos/jingchu_gai.png",    website: "https://scholar.google.com/citations?user=Oz9rdHUAAAAJ&hl=en", interests: "", note:"co-advised with Andrej Risteski"},
      { name: "Xingyu Dang",     photo: "images/member_photos/xingyu_dang.jpg",     website: "https://xingyudang.com", interests: "", note:"collaborator"}
    ],
    extendedGroup: [
      { name: "Shyamak Singh" },
      { name: "Saksham Rastogi" },
      { name: "Bryan Wang" },
      { name: "Olina Mukherjee" },
      { name: "Devangi Sharma" },
      { name: "Allistair Cheong" },
      { name: "Catherine Li" }
    ],
    alumni: [
      {
        title: "PhD students",
        people: [
          { name: "Sachin Goyal", prevPosition: "PhD at CMU", nextPosition: "Anthropic", note: "advised by Zico Kolter" },
          { name: "Christina Baek", prevPosition: "PhD at CMU", nextPosition: "OpenAI", interests: "", note: "co-advised by Zico Kolter" },
          { name: "Pratyush Maini", prevPosition: "PhD at CMU", nextPosition: "Founding member of DatologyAI", note: "advised by Zico Kolter" }
        ]
      },
      {
        title: "Master’s students",
        people: [
          { name: "Ishaan Watts", nextPosition: "Tesla" },
          { name: "Taeyoun Kim", prevPosition: "Masters at CMU", nextPosition: "Researcher at CMU", note: "" },
          { name: "Aman Mehra", prevPosition: "Masters at CMU", nextPosition: "ML scientist at Tesla", note: "" }
        ]
      },
      {
        title: "Undergraduates",
        people: [
          { name: "Lawrence Feng", nextPosition: "Anthropic Fellow" },
          { name: "Tanishq Kumar", prevPosition: "Undergrad at Harvard", nextPosition: "PhD at Stanford", note: "" },
          { name: "Charles Ding", prevPosition: "Undergrad at CMU", nextPosition: "Masters at Stanford", note: "" },
          { name: "Suhas Kotha", prevPosition: "Undergrad at CMU", nextPosition: "PhD at Stanford University" },
          { name: "Janet Hsieh", prevPosition: "Undergrad at CMU", nextPosition: "Software engineer at Syllo", note: "co-advised by Nihar Shah" },
          { name: "Erik Jones", prevPosition: "Undergrad at Stanford", nextPosition: "PhD at Berkeley", note: "" }
        ]
      }
    ]
  };

  // --- Utils ---
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  // --- Render helpers ---
  function createPerson(item) {
    const interests = (item.interests || "").trim();
    const note = (item.note || "").trim();
    const name = esc(item.name);
    const link = esc(item.website || "");
    const nameHtml = link
      ? `<a href="${link}" target="_blank" rel="noopener noreferrer">${name}</a>`
      : name; // if no website, stays black

    return `
      <div class="person">
        <img src="${esc(item.photo)}" alt="${name}" class="person-image" loading="lazy">
        <div class="person-info">
          <h2>${nameHtml}</h2>
          ${note ? `<p class="note">${esc(note)}</p>` : ``}
          ${interests ? `<p>${esc(interests)}</p>` : ``}
        </div>
      </div>
    `;
  }

  function createAlum(item) {
    const note = (item.note || "").trim();
    const positions = [item.prevPosition, item.nextPosition].filter(Boolean).map(esc).join(" → ");
    return `
      <div class="person">
        <div class="person-info">
          <h4>${esc(item.name)}</h4>
          ${note ? `<p class="note">${esc(note)}</p>` : ``}
          <p>${positions}</p>
        </div>
      </div>
    `;
  }

  // --- Mount points ---
  const postdocsEl = document.getElementById("postdocs");
  const phdEl = document.getElementById("phd-advisees");
  const extEl = document.getElementById("extended-group");
  const alumEl = document.getElementById("alumni");

  if (postdocsEl) {
    postdocsEl.innerHTML = `<div class="people-grid">${data.postdocs.map(createPerson).join("")}</div>`;
  }

  if (phdEl) {
    phdEl.innerHTML = `<div class="people-grid">${data.phdAdvisees.map(createPerson).join("")}</div>`;
  }

  if (extEl) {
    // Comma-separated names with inline notes in parentheses when provided
    const list = data.extendedGroup.map(p => {
      const nm = esc(p.name);
      const nt = (p.note || "").trim();
      return nt ? `${nm} (${esc(nt)})` : nm;
    }).join(", ");
    extEl.innerHTML = `<p class="extended-names">${list}</p>`;
  }

  if (alumEl) {
    alumEl.innerHTML = data.alumni.map(group => `
      <section class="alumni-group">
        <h3>${esc(group.title)}</h3>
        <div class="people-grid">${group.people.map(createAlum).join("")}</div>
      </section>
    `).join("");
  }
});
