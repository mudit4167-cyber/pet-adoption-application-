/* =========================================================
   PawHaven — views (pure HTML builders)
   Each view returns a string. Interactivity is wired in app.js
   through data-action / data-route attributes.
   ========================================================= */
(function () {
  "use strict";

  var S = window.Store;
  var I = window.Icon;

  /* ---------------- small helpers ---------------- */
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function statusClass(status) {
    var map = {
      Available: "status--available",
      Pending: "status--pending",
      Adopted: "status--adopted",
      Draft: "status--withdrawn",
      New: "status--new",
      "In review": "status--pending",
      Approved: "status--approved",
      Rejected: "status--rejected",
      Withdrawn: "status--withdrawn"
    };
    return map[status] || "status--available";
  }

  function statusBadge(status) {
    return '<span class="status ' + statusClass(status) + '">' + esc(status) + "</span>";
  }

  function speciesTag(species) {
    return (
      '<span class="species-tag">' +
      I(S.SPECIES_ICON[species] || "paw") +
      esc(species) +
      "</span>"
    );
  }

  function avatar(user, admin) {
    if (!user) return "";
    var initials = S.petInitials(user.name);
    return '<span class="avatar' + (admin && user.role === "admin" ? " avatar--admin" : "") + '">' + esc(initials) + "</span>";
  }

  function petCard(pet, opts) {
    opts = opts || {};
    var viewer = opts.viewer;
    var saved = viewer && S.isSaved(viewer.id, pet.id);
    var isAdopted = pet.status === "Adopted";
    return (
      '<article class="pet-card reveal">' +
        '<div class="pet-media-wrap">' +
          '<a class="pet-media" href="#/pets/' + esc(pet.id) + '" aria-label="View ' + esc(pet.name) + '">' +
            '<img src="' + esc(pet.image) + '" alt="' + esc(pet.name) + ", " + esc(pet.breed) + '" loading="lazy" />' +
            speciesTag(pet.species) +
            statusBadge(pet.status) +
          "</a>" +
          (viewer
            ? '<button class="save-btn' + (saved ? " is-saved" : "") + '" type="button" data-action="save-pet" data-pet="' +
              esc(pet.id) + '" aria-pressed="' + (saved ? "true" : "false") + '" aria-label="' +
              (saved ? "Remove " + esc(pet.name) + " from saved" : "Save " + esc(pet.name)) + '">' +
              I(saved ? "heart-fill" : "heart") +
              "</button>"
            : "") +
        "</div>" +
        '<div class="pet-body">' +
          '<div class="pet-title"><h3>' + esc(pet.name) + "</h3>" +
            '<span class="pet-age">' + esc(S.ageLabel(pet)) + "</span></div>" +
          '<p class="pet-meta">' + esc(pet.breed) + " · " + esc(pet.gender || "") + "</p>" +
          '<div class="pet-foot">' +
            '<span class="pet-loc">' + I("location") + esc(pet.city) + "</span>" +
            (isAdopted
              ? '<span class="chip chip--clay">' + I("heart-fill") + "Adopted</span>"
              : '<a class="link-arrow" href="#/pets/' + esc(pet.id) + '">Meet ' + esc(pet.name.split(" ")[0]) + I("arrow-right") + "</a>") +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function emptyState(opts) {
    return (
      '<div class="empty-state">' +
        '<div class="empty-art">' + I(opts.icon || "paw") + "</div>" +
        "<h3>" + esc(opts.title) + "</h3>" +
        "<p>" + esc(opts.text) + "</p>" +
        (opts.cta
          ? '<a class="btn btn--primary" href="' + esc(opts.cta.href) + '">' + I(opts.cta.icon || "arrow-right") + esc(opts.cta.label) + "</a>"
          : "") +
      "</div>"
    );
  }

  function statCard(opts) {
    return (
      '<div class="stat-card' + (opts.tone ? " stat-card--" + opts.tone : "") + '">' +
        '<div class="stat-icon">' + I(opts.icon) + "</div>" +
        '<div class="stat-value">' + esc(opts.value) + "</div>" +
        '<div class="stat-label">' + esc(opts.label) + "</div>" +
        (opts.delta ? '<div class="stat-delta' + (opts.muted ? " stat-delta--muted" : "") + '">' + esc(opts.delta) + "</div>" : "") +
      "</div>"
    );
  }

  /* =========================================================
     HOME
     ========================================================= */
  function home() {
    var viewer = S.currentUser();
    var featured = S.sortPets(
      S.pets().filter(function (p) { return p.status === "Available"; }),
      "newest"
    ).slice(0, 3);
    var st = S.stats();

    var cards = featured.map(function (p) { return petCard(p, { viewer: viewer }); }).join("");

    return (
      '<section class="hero">' +
        '<div class="shell hero-grid">' +
          '<div class="hero-copy">' +
            '<span class="eyebrow">Online pet adoption platform</span>' +
            "<h1>Every paw deserves a <em>person</em> to come home to.</h1>" +
            '<p class="hero-lede">PawHaven connects verified shelters with families who are ready to adopt. Browse real listings, apply in minutes, and follow every step from first hello to homecoming.</p>' +
            '<form class="search-card" data-role="hero-search">' +
              '<div class="field"><label for="heroSpecies">Species</label>' +
                '<select id="heroSpecies" name="species">' +
                  '<option value="All">Any species</option>' +
                  S.SPECIES.map(function (sp) { return '<option value="' + sp + '">' + sp + "s</option>"; }).join("") +
                "</select></div>" +
              '<div class="field"><label for="heroCity">City</label>' +
                '<select id="heroCity" name="city">' +
                  '<option value="All">Anywhere</option>' +
                  S.cities().map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + "</option>"; }).join("") +
                "</select></div>" +
              '<button class="btn btn--primary" type="submit">' + I("search") + "Find a pet</button>" +
            "</form>" +
            '<div class="hero-proof">' +
              '<div class="avatar-stack" aria-hidden="true"><span>R</span><span>A</span><span>I</span><span>+</span></div>' +
              "<span><strong>" + (st.adopted + 1280) + " families</strong> found their companion through PawHaven — and " +
                "<strong>" + st.available + " pets</strong> are waiting right now.</span>" +
            "</div>" +
          "</div>" +
          '<div class="hero-art">' +
            '<div class="hero-blob" aria-hidden="true"></div>' +
            '<figure class="hero-photo">' +
              '<img src="assets/images/hero-adoption.jpg" alt="A smiling adopter hugging her newly adopted dog on a sunny porch" />' +
            "</figure>" +
            '<div class="float-card float-card--stats">' +
              '<span class="float-icon">' + I("shield") + "</span>" +
              "<div><b>100% verified</b><small>Shelters &amp; foster homes</small></div>" +
            "</div>" +
            '<div class="float-card float-card--match">' +
              '<span class="float-icon float-icon--clay">' + I("heart-fill") + "</span>" +
              "<div><b>Matched in 3 days</b><small>Average application review</small></div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section--tight">' +
        '<div class="shell">' +
          '<div class="trust-strip">' +
            "<span>" + I("check-circle") + "<strong>Free to apply</strong> — always</span>" +
            '<span class="dot"></span><span><strong>' + st.users + " verified members</strong> in our community</span>" +
            '<span class="dot"></span><span><strong>Home checks</strong> handled by shelters</span>' +
            '<span class="dot"></span><span><strong>Lifetime support</strong> after adoption</span>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section" id="featured-pets">' +
        '<div class="shell">' +
          '<div class="section-head">' +
            "<div>" +
              '<span class="eyebrow">Waiting for you</span>' +
              "<h2>Meet your next best friend</h2>" +
              "<p>Every pet below is listed by a verified shelter or foster home. New faces arrive every week.</p>" +
            "</div>" +
            '<a class="btn btn--ghost" href="#/pets">' + I("grid") + "Browse all " + st.listings + " listings</a>" +
          "</div>" +
          '<div class="pet-grid">' + cards + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section" style="padding-top:0">' +
        '<div class="shell">' +
          '<div class="section-head section-head--center">' +
            "<div>" +
              '<span class="eyebrow">How it works</span>' +
              "<h2>Three gentle steps to a new companion</h2>" +
              "<p>No cold visits, no pressure. Just a clear path from browsing to bringing them home.</p>" +
            "</div>" +
          "</div>" +
          '<div class="steps-grid">' +
            '<article class="step-card reveal"><span class="step-num">Step 01</span>' +
              '<div class="step-icon">' + I("search") + "</div>" +
              "<h3>Browse and shortlist</h3>" +
              "<p>Filter by species, age, size and city. Save the pets that tug at your heart — and read their full story before you decide.</p>" +
            "</article>" +
            '<article class="step-card reveal"><span class="step-num">Step 02</span>' +
              '<div class="step-icon">' + I("file") + "</div>" +
              "<h3>Apply and chat</h3>" +
              "<p>Send a short application with your home details. The shelter reviews it and can message you directly through PawHaven.</p>" +
            "</article>" +
            '<article class="step-card reveal"><span class="step-num">Step 03</span>' +
              '<div class="step-icon">' + I("home") + "</div>" +
              "<h3>Meet and go home</h3>" +
              "<p>Once approved, you meet in person, sign the adoption papers and get a starter pack. We check in after a week.</p>" +
            "</article>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section" style="padding-top:0">' +
        '<div class="shell">' +
          '<div class="impact-band reveal">' +
            "<div>" +
              '<span class="eyebrow eyebrow--light">Why PawHaven</span>' +
              "<h2>Adoption that respects the animal and the adopter.</h2>" +
              "<p>We are a not-for-profit collective of shelters, foster carers and volunteers. Every listing is home-checked, every application is read by a human, and nothing is decided by a first click.</p>" +
            "</div>" +
            '<div class="impact-stats">' +
              "<div><b>1,284</b><span>pets welcomed home</span></div>" +
              "<div><b>96%</b><span>adoptions still thriving after a year</span></div>" +
              "<div><b>34</b><span>partner shelters &amp; foster homes</span></div>" +
              "<div><b>0</b><span>cost to apply, ever</span></div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section" style="padding-top:0">' +
        '<div class="shell">' +
          '<div class="section-head section-head--center">' +
            "<div>" +
              '<span class="eyebrow">Kind words</span>' +
              "<h2>Families who found their match</h2>" +
            "</div>" +
          "</div>" +
          '<div class="testimonial-grid">' +
            '<blockquote class="testimonial reveal">' +
              '<div class="stars">' + I("star") + I("star") + I("star") + I("star") + I("star") + "</div>" +
              "<p>“The shelter replied within a day and asked real questions. Two weeks later Bruno was asleep at my feet. It never felt like a transaction.”</p>" +
              "<footer>" + '<span class="avatar">RK</span>' + "<div><b>Ravi Kumar</b><small>Adopted Bruno, May 2026</small></div></footer>" +
            "</blockquote>" +
            '<blockquote class="testimonial reveal">' +
              '<div class="stars">' + I("star") + I("star") + I("star") + I("star") + I("star") + "</div>" +
              "<p>“I loved that I could follow every step — reviewed, home visit, approved. As a first-time adopter that clarity meant everything.”</p>" +
              "<footer>" + '<span class="avatar">AS</span>' + "<div><b>Ananya Sharma</b><small>Adopted Max, March 2026</small></div></footer>" +
            "</blockquote>" +
            '<blockquote class="testimonial reveal">' +
              '<div class="stars">' + I("star") + I("star") + I("star") + I("star") + I("star") + "</div>" +
              "<p>“Whiskers was listed by a foster home, not a store. You can tell the difference in how much they know and care about each animal.”</p>" +
              "<footer>" + '<span class="avatar">IQ</span>' + "<div><b>Imran Qureshi</b><small>Adopted Whiskers, June 2026</small></div></footer>" +
            "</blockquote>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section" style="padding-top:0">' +
        '<div class="shell">' +
          '<div class="cta-band reveal">' +
            "<div>" +
              "<h2>Have room in your home and your heart?</h2>" +
              "<p>Start with a browse, or list a pet you are fostering. Both take less than three minutes.</p>" +
            "</div>" +
            '<div class="cta-actions">' +
              '<a class="btn btn--primary" href="#/pets">' + I("paw") + "Find a pet</a>" +
              '<a class="btn btn--ghost" href="#/dashboard/listings">' + I("plus") + "List a pet</a>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* =========================================================
     BROWSE
     ========================================================= */
  function browse(params) {
    var viewer = S.currentUser();
    var filters = {
      q: params.q || "",
      species: params.species || "All",
      size: params.size || "All",
      age: params.age || "All",
      gender: params.gender || "All",
      city: params.city || "All",
      status: params.status || "Available",
      goodWithKids: params.kids === "1",
      goodWithPets: params.pets === "1",
      vaccinated: params.vaccinated === "1"
    };
    var sort = params.sort || "newest";

    var results = S.sortPets(S.browse(filters), sort);

    var speciesButtons = ["All"].concat(S.SPECIES).map(function (sp) {
      return '<button type="button" class="filter-option' + (filters.species === sp ? " is-selected" : "") +
        '" data-action="filter" data-key="species" data-value="' + esc(sp) + '">' + esc(sp) + "</button>";
    }).join("");

    var sizeButtons = ["All"].concat(S.SIZES).map(function (sz) {
      return '<button type="button" class="filter-option' + (filters.size === sz ? " is-selected" : "") +
        '" data-action="filter" data-key="size" data-value="' + esc(sz) + '">' + esc(sz) + "</button>";
    }).join("");

    var ageButtons = ["All"].concat(S.AGE_GROUPS).map(function (ag) {
      return '<button type="button" class="filter-option' + (filters.age === ag ? " is-selected" : "") +
        '" data-action="filter" data-key="age" data-value="' + esc(ag) + '">' + esc(ag) + "</button>";
    }).join("");

    var genderButtons = ["All"].concat(S.GENDERS).map(function (g) {
      return '<button type="button" class="filter-option' + (filters.gender === g ? " is-selected" : "") +
        '" data-action="filter" data-key="gender" data-value="' + esc(g) + '">' + esc(g) + "</button>";
    }).join("");

    var cityOptions = ['<option value="All">All cities</option>'].concat(
      S.cities().map(function (c) {
        return '<option value="' + esc(c) + '"' + (filters.city === c ? " selected" : "") + ">" + esc(c) + "</option>";
      })
    ).join("");

    var activeTags = [];
    function tag(key, value, label) {
      activeTags.push(
        '<span class="filter-tag">' + esc(label) +
        '<button type="button" data-action="filter" data-key="' + key + '" data-value="' + esc(key === "size" || key === "age" || key === "gender" || key === "species" ? "All" : "") + '" aria-label="Remove filter">' +
        I("x") + "</button></span>"
      );
    }
    if (filters.q) tag("q", "", "“" + filters.q + "”");
    if (filters.species !== "All") tag("species", filters.species, filters.species);
    if (filters.size !== "All") tag("size", filters.size, filters.size + " size");
    if (filters.age !== "All") tag("age", filters.age, filters.age);
    if (filters.gender !== "All") tag("gender", filters.gender, filters.gender);
    if (filters.city !== "All") tag("city", filters.city, filters.city);
    if (filters.status !== "Available") tag("status", filters.status, filters.status + " only");
    if (filters.goodWithKids) tag("kids", "", "Good with kids");
    if (filters.goodWithPets) tag("pets", "", "Good with pets");
    if (filters.vaccinated) tag("vaccinated", "", "Vaccinated");

    var resultsHtml = results.length
      ? results.map(function (p) { return petCard(p, { viewer: viewer }); }).join("")
      : emptyState({
          icon: "search",
          title: "No pets match those filters",
          text: "Try widening your search — or clear the filters to see every pet who is waiting.",
          cta: { href: "#/pets", label: "Clear all filters", icon: "refresh" }
        });

    return (
      '<section class="section section--tight page-fade">' +
        '<div class="shell">' +
          '<div class="page-hero" style="padding:12px 0 26px;max-width:none">' +
            '<span class="eyebrow">Find a pet</span>' +
            "<h1>Someone here is waiting for you.</h1>" +
            "<p>Browse verified listings from shelters and foster homes. Filter gently, read their stories, and apply when it feels right.</p>" +
          "</div>" +
          '<div class="browse-layout">' +
            '<aside class="filter-panel" aria-label="Filters">' +
              '<h3>Filters' +
                '<button type="button" class="btn btn--sm btn--soft" data-action="clear-filters">' + I("refresh") + "Reset</button>" +
              "</h3>" +
              '<div class="filter-group"><h4>Species</h4><div class="filter-options">' + speciesButtons + "</div></div>" +
              '<div class="filter-group"><h4>Age</h4><div class="filter-options">' + ageButtons + "</div></div>" +
              '<div class="filter-group"><h4>Size</h4><div class="filter-options">' + sizeButtons + "</div></div>" +
              '<div class="filter-group"><h4>Gender</h4><div class="filter-options">' + genderButtons + "</div></div>" +
              '<div class="filter-group"><h4>City</h4><select class="select" data-role="filter-select" data-key="city">' + cityOptions + "</select></div>" +
              '<div class="filter-group"><h4>Good with</h4><div class="filter-options">' +
                '<button type="button" class="filter-option' + (filters.goodWithKids ? " is-selected" : "") + '" data-action="toggle-filter" data-key="kids">Children</button>' +
                '<button type="button" class="filter-option' + (filters.goodWithPets ? " is-selected" : "") + '" data-action="toggle-filter" data-key="pets">Other pets</button>' +
                '<button type="button" class="filter-option' + (filters.vaccinated ? " is-selected" : "") + '" data-action="toggle-filter" data-key="vaccinated">Vaccinated</button>' +
              "</div></div>" +
              '<button class="btn btn--ink btn--block" type="button" data-action="close-filters">' + I("check") + "Show results</button>" +
            "</aside>" +
            "<div>" +
              '<div class="browse-toolbar">' +
                '<div class="search-inline">' + I("search") +
                  '<input type="search" placeholder="Search name, breed or city" value="' + esc(filters.q) + '" data-role="search" aria-label="Search pets" />' +
                "</div>" +
                '<div class="toolbar-right">' +
                  '<span class="result-count"><strong>' + results.length + "</strong> " + (results.length === 1 ? "pet" : "pets") + "</span>" +
                  '<div class="select-wrap">' +
                    '<select data-role="filter-select" data-key="sort" aria-label="Sort by">' +
                      '<option value="newest"' + (sort === "newest" ? " selected" : "") + ">Newest first</option>" +
                      '<option value="oldest"' + (sort === "oldest" ? " selected" : "") + ">Longest waiting</option>" +
                      '<option value="age-asc"' + (sort === "age-asc" ? " selected" : "") + ">Youngest first</option>" +
                      '<option value="age-desc"' + (sort === "age-desc" ? " selected" : "") + ">Oldest first</option>" +
                      '<option value="name"' + (sort === "name" ? " selected" : "") + ">Name A–Z</option>" +
                      '<option value="adopted"' + (params.status === "Adopted" ? " selected" : "") + ">Show adopted pets</option>" +
                    "</select>" +
                  "</div>" +
                  '<button class="btn btn--ghost btn--sm" type="button" data-action="toggle-filters-mobile" style="display:none">' + I("filter") + "Filters</button>" +
                "</div>" +
              "</div>" +
              (activeTags.length ? '<div class="active-filters">' + activeTags.join("") + "</div>" : "") +
              '<div class="pet-grid' + (results.length === 2 ? "" : "") + '">' + resultsHtml + "</div>" +
              (results.length
                ? '<p class="muted" style="margin-top:26px;font-size:0.86rem">Showing ' + results.length + " " +
                  (results.length === 1 ? "pet" : "pets") + ". Every listing is reviewed by our shelter partners.</p>"
                : "") +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* =========================================================
     PET DETAIL
     ========================================================= */
  function petDetail(id) {
    var pet = S.petById(id);
    if (!pet) {
      return (
        '<section class="section"><div class="shell">' +
        emptyState({
          icon: "alert",
          title: "This listing has moved on",
          text: "The pet you were looking for is no longer on PawHaven. They may have already gone home — but plenty of others are still waiting.",
          cta: { href: "#/pets", label: "Browse available pets", icon: "search" }
        }) +
        "</div></section>"
      );
    }

    var viewer = S.currentUser();
    var owner = S.userById(pet.listedBy);
    var isOwner = viewer && viewer.id === pet.listedBy;
    var isAdmin = viewer && viewer.role === "admin";
    var saved = viewer ? S.isSaved(viewer.id, pet.id) : false;
    var openApp = viewer ? S.activeApplicationFor(viewer.id, pet.id) : null;
    var allApps = S.appsForPet(pet.id);
    var shelterName = pet.shelter || (owner ? owner.name : "PawHaven");
    var contact = pet.contact || (owner ? owner.email : "hello@pawhaven.in");

    var related = S.pets().filter(function (p) {
      return p.id !== pet.id && p.species === pet.species && p.status !== "Draft";
    }).slice(0, 3);

    /* CTA block inside apply card */
    var cta;
    if (pet.status === "Adopted") {
      cta =
        '<div class="apply-note" style="background:var(--clay-soft)">' + I("heart-fill") +
        "<span>" + esc(pet.name) + " has already been adopted. Their listing stays up so shelters can show a full history.</span></div>" +
        '<a class="btn btn--primary btn--block" href="#/pets">' + I("search") + "Find another pet</a>";
    } else if (pet.status === "Pending" && !isOwner) {
      cta =
        '<div class="apply-note" style="background:var(--honey-soft)">' + I("clock") +
        "<span>An adoption for " + esc(pet.name) + " is in progress. If it falls through, this listing reopens automatically.</span></div>" +
        '<a class="btn btn--ghost btn--block" href="#/pets">' + I("arrow-left") + "See other pets</a>";
    } else if (!viewer) {
      cta =
        '<a class="btn btn--primary btn--block" href="#/auth?next=' + encodeURIComponent("#/pets/" + pet.id) + '">' + I("heart") + "Sign in to apply</a>" +
        '<a class="btn btn--ghost btn--block" href="#/auth?mode=register&next=' + encodeURIComponent("#/pets/" + pet.id) + '">Create an account</a>' +
        '<div class="apply-note">' + I("lock") + "<span>You need a free account so the shelter can reach you and track your application.</span></div>";
    } else if (isOwner) {
      cta =
        '<div class="apply-note">' + I("user") + "<span>This is your listing. Manage enquiries and status from your dashboard.</span></div>" +
        '<a class="btn btn--ink btn--block" href="#/dashboard/listings">' + I("edit") + "Manage listing</a>";
    } else if (openApp) {
      cta =
        '<div class="apply-note" style="background:var(--success-soft)">' + I("check-circle") +
        "<span>Your application is <strong>" + esc(openApp.status.toLowerCase()) + "</strong>. We'll message you here when the shelter responds.</span></div>" +
        '<a class="btn btn--ink btn--block" href="#/dashboard/applications">' + I("inbox") + "Track application</a>" +
        '<button class="btn btn--ghost btn--block" type="button" data-action="withdraw-app" data-app="' + esc(openApp.id) + '">Withdraw application</button>';
    } else {
      cta =
        '<button class="btn btn--primary btn--block btn--lg" type="button" data-action="open-apply" data-pet="' + esc(pet.id) + '">' +
        I("heart") + "Apply to adopt " + esc(pet.name) + "</button>" +
        '<div class="apply-meta">' +
          '<div><small>Review time</small><b>2–4 days</b></div>' +
          '<div><small>Fee</small><b>Free to apply</b></div>' +
        "</div>" +
        '<div class="apply-note">' + I("shield") + "<span>Applications are reviewed by the shelter, not by PawHaven. You can message them directly after applying.</span></div>";
    }

    /* admin owner panel */
    var ownerPanel = (isOwner || isAdmin)
      ? '<section class="detail-section"><h2>Applications for ' + esc(pet.name) + " (" + allApps.length + ")</h2>" +
          (allApps.length
            ? '<div class="panel"><div class="panel-body panel-body--flush"><div class="table-scroll"><table class="data-table"><thead><tr><th>Applicant</th><th>Submitted</th><th>Status</th><th></th></tr></thead><tbody>' +
              allApps.map(function (a) {
                var u = S.userById(a.userId);
                return "<tr><td><div class='cell-main'><span class='avatar'>" + esc(S.petInitials(u ? u.name : "?")) + "</span>" +
                  "<div><b>" + esc(u ? u.name : "Deleted account") + "</b><small>" + esc(u ? u.email : "") + "</small></div></div></td>" +
                  "<td>" + esc(S.fmtDate(a.submittedOn)) + "</td><td>" + statusBadge(a.status) + "</td>" +
                  "<td><div class='table-actions'><a class='icon-btn' href='#/dashboard/applications' aria-label='Open application'>" + I("arrow-right") + "</a></div></td></tr>";
              }).join("") +
              "</tbody></table></div></div></div>"
            : '<div class="panel"><div class="panel-body"><p class="muted" style="margin:0">No applications yet. Promote the listing from your dashboard to get more eyes on it.</p></div></div>') +
        "</section>"
      : "";

    return (
      '<div class="page-fade">' +
      '<section class="detail-head"><div class="shell">' +
        '<nav class="breadcrumb" aria-label="Breadcrumb">' +
          '<a href="#/">Home</a>' + I("chevron-right") +
          '<a href="#/pets">Pets</a>' + I("chevron-right") +
          '<a href="#/pets?species=' + encodeURIComponent(pet.species) + '">' + esc(pet.species) + "s</a>" + I("chevron-right") +
          "<span>" + esc(pet.name) + "</span>" +
        "</nav>" +
      "</div></section>" +

      '<div class="shell">' +
        '<div class="detail-grid">' +
          "<div>" +
            '<figure class="detail-media">' +
              '<img src="' + esc(pet.image) + '" alt="' + esc(pet.name) + ", " + esc(pet.breed) + '" />' +
              speciesTag(pet.species) +
              statusBadge(pet.status) +
            "</figure>" +
            '<div class="detail-title" style="margin-top:26px">' +
              "<h1>" + esc(pet.name) + "</h1>" +
              (viewer
                ? '<button class="btn btn--ghost btn--sm" type="button" data-action="save-pet" data-pet="' + esc(pet.id) + '" aria-pressed="' + (saved ? "true" : "false") + '">' +
                  I(saved ? "heart-fill" : "heart") + (saved ? "Saved" : "Save") + "</button>"
                : "") +
            "</div>" +
            '<div class="detail-sub">' +
              "<span>" + esc(pet.breed) + "</span><span class='dot'></span>" +
              "<span>" + esc(S.ageLabel(pet)) + "</span><span class='dot'></span>" +
              "<span>" + esc(pet.gender) + "</span><span class='dot'></span>" +
              "<span>" + I("location") + esc(pet.city) + "</span>" +
              "<span class='dot'></span><span>Listed " + esc(S.fmtRelative(pet.listedOn)) + "</span>" +
            "</div>" +

            '<div class="trait-grid">' +
              '<div class="trait"><span class="trait-icon">' + I("paw") + "</span><div><small>Size</small><b>" + esc(pet.size || "Medium") + "</b></div></div>" +
              '<div class="trait"><span class="trait-icon">' + I("calendar") + "</span><div><small>Age group</small><b>" + esc(S.ageGroupOf(pet)) + "</b></div></div>" +
              '<div class="trait"><span class="trait-icon">' + I("vaccine") + "</span><div><small>Vaccinated</small><b>" + (pet.vaccinated ? "Yes, up to date" : "Not yet") + "</b></div></div>" +
              '<div class="trait"><span class="trait-icon">' + I("scissors") + "</span><div><small>Neutered</small><b>" + (pet.neutered ? "Yes" : "Not yet") + "</b></div></div>" +
              '<div class="trait"><span class="trait-icon">' + I("home") + "</span><div><small>House trained</small><b>" + (pet.houseTrained ? "Yes" : "In training") + "</b></div></div>" +
              '<div class="trait"><span class="trait-icon">' + I("users") + "</span><div><small>Good with kids</small><b>" + (pet.goodWithKids ? "Yes" : "Older kids") + "</b></div></div>" +
            "</div>" +

            '<div class="detail-bio">' +
              "<h3>" + esc(pet.name) + "'s story</h3>" +
              "<p>" + esc(pet.description) + "</p>" +
            "</div>" +

            (pet.highlights && pet.highlights.length
              ? '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:-6px">' +
                pet.highlights.map(function (h) { return '<span class="chip chip--sage">' + I("sparkles") + esc(h) + "</span>"; }).join("") +
                "</div>"
              : "") +

            '<section class="detail-section">' +
              '<h2>Listed by</h2>' +
              '<div class="shelter-card">' +
                '<span class="shelter-avatar">' + esc(S.petInitials(shelterName)) + "</span>" +
                "<div><h3>" + esc(shelterName) + "</h3><p>" + I("shield") +
                  "Verified listing · " + esc(pet.city) + " · " + esc(contact) + "</p></div>" +
                '<a class="btn btn--ghost btn--sm" href="mailto:' + esc(contact) + '">' + I("mail") + "Contact</a>" +
              "</div>" +
            "</section>" +

            ownerPanel +
          "</div>" +

          '<aside class="apply-card">' +
            '<div class="apply-card-top">' +
              '<div class="shelter-line">' +
                '<span class="shelter-avatar">' + esc(S.petInitials(shelterName)) + "</span>" +
                "<div><b>" + esc(shelterName) + "</b><small>Responds within 1–2 days</small></div>" +
              "</div>" +
              "<h3>Bring " + esc(pet.name) + " home</h3>" +
              '<p class="muted">Adoption is handled directly by the shelter. PawHaven keeps you updated at every stage.</p>' +
            "</div>" +
            '<div class="apply-card-body">' + cta + "</div>" +
          "</aside>" +
        "</div>" +

        (related.length
          ? '<section class="detail-section"><div class="section-head" style="margin-bottom:22px">' +
              "<div><h2>More " + esc(pet.species.toLowerCase()) + "s waiting</h2></div>" +
              '<a class="link-arrow" href="#/pets?species=' + encodeURIComponent(pet.species) + '">See all' + I("arrow-right") + "</a></div>" +
              '<div class="pet-grid">' + related.map(function (p) { return petCard(p, { viewer: viewer }); }).join("") + "</div>" +
            "</section>"
          : "") +
      "</div></div>"
    );
  }

  /* =========================================================
     HOW IT WORKS
     ========================================================= */
  function howItWorks() {
    return (
      '<section class="section page-fade"><div class="shell">' +
        '<div class="page-hero">' +
          '<span class="eyebrow">How it works</span>' +
          "<h1>Adopting should feel like meeting, not shopping.</h1>" +
          "<p>Here is exactly what happens between the first browse and the day your new companion walks through the door.</p>" +
        "</div>" +

        '<div class="steps-grid" style="margin-top:44px">' +
          '<article class="step-card reveal"><span class="step-num">Step 01</span>' +
            '<div class="step-icon">' + I("search") + "</div><h3>Browse thoughtfully</h3>" +
            "<p>Every pet has a full profile with their story, medical status and the kind of home they need. Use filters for species, age, size, city and temperament — then save the ones you keep thinking about.</p>" +
            '<ul style="margin:14px 0 0;padding-left:18px;font-size:0.88rem;color:var(--ink-mist);line-height:1.8">' +
              "<li>Real photos and honest bios</li><li>Medical and vaccination status</li><li>Save pets to your shortlist</li></ul>" +
          "</article>" +
          '<article class="step-card reveal"><span class="step-num">Step 02</span>' +
            '<div class="step-icon">' + I("file") + "</div><h3>Apply and meet</h3>" +
            "<p>Send an application describing your home, your routine and why this pet fits. The shelter reviews it, may ask follow-up questions over chat, and arranges a meet-and-greet or a home visit.</p>" +
            '<ul style="margin:14px 0 0;padding-left:18px;font-size:0.88rem;color:var(--ink-mist);line-height:1.8">' +
              "<li>Application takes ~3 minutes</li><li>Direct chat with the shelter</li><li>Status updates at every step</li></ul>" +
          "</article>" +
          '<article class="step-card reveal"><span class="step-num">Step 03</span>' +
            '<div class="step-icon">' + I("home") + "</div><h3>Go home together</h3>" +
            "<p>Once approved, you sign the adoption papers at the shelter, pay any nominal shelter fee directly to them, and take your new friend home with a starter pack and a follow-up check-in.</p>" +
            '<ul style="margin:14px 0 0;padding-left:18px;font-size:0.88rem;color:var(--ink-mist);line-height:1.8">' +
              "<li>Papers and microchip transfer</li><li>Starter pack and care guide</li><li>Check-in call after 7 days</li></ul>" +
          "</article>" +
        "</div>" +

        '<div class="impact-band" style="margin-top:56px">' +
          "<div>" +
            '<span class="eyebrow eyebrow--light">Our promise</span>' +
            "<h2>No fees to apply. No pressure to decide.</h2>" +
            '<p>PawHaven is free for adopters. Anything you pay goes directly to the shelter and covers food, medical care and transport. If an application is rejected, shelters explain why — and most welcome a reapplication later.</p>' +
          "</div>" +
          '<div class="impact-stats">' +
            "<div><b>2–4 days</b><span>typical review time</span></div>" +
            "<div><b>1 meet</b><span>before any decision</span></div>" +
            "<div><b>7 days</b><span>post-adoption check-in</span></div>" +
            "<div><b>Always</b><span>a human reads your form</span></div>" +
          "</div>" +
        "</div>" +

        '<section style="margin-top:56px">' +
          '<div class="section-head"><div><span class="eyebrow">Questions</span><h2>Good things to know</h2></div></div>' +
          '<div class="faq-list">' +
            '<details class="faq-item"><summary>Does it cost anything to adopt?</summary><p>Applying on PawHaven is completely free. Shelters may charge a small adoption fee to cover vaccinations, sterilisation and microchipping — they will tell you the exact amount before you commit.</p></details>' +
            '<details class="faq-item"><summary>Can I adopt a pet listed by another user?</summary><p>Yes. Both shelters and individual foster homes can list pets. Look for the “Verified listing” badge and contact details on each profile.</p></details>' +
            '<details class="faq-item"><summary>What if I rent my home?</summary><p>That is fine — many adopters rent. Shelters usually ask for confirmation that your lease allows pets. Add that detail to your application and it speeds things up.</p></details>' +
            '<details class="faq-item"><summary>What happens if my application is rejected?</summary><p>The shelter will explain their reasoning in the app — often it is about space, another pet in the home, or a better-suited applicant. You can apply for other pets right away.</p></details>' +
            '<details class="faq-item"><summary>Can I list a pet I found or am fostering?</summary><p>Yes. Create a listing from your dashboard with photos, medical status and a description. PawHaven admins check new listings for the safety of both the animal and adopters.</p></details>' +
          "</div>" +
        "</section>" +

        '<div class="cta-band" style="margin-top:52px">' +
          "<div><h2>Ready to say hello?</h2><p>Browse pets who are waiting near you — no account needed to look.</p></div>" +
          '<div class="cta-actions"><a class="btn btn--primary" href="#/pets">' + I("search") + "Find a pet</a></div>" +
        "</div>" +
      "</div></section>"
    );
  }

  /* =========================================================
     ABOUT
     ========================================================= */
  function about() {
    return (
      '<section class="section page-fade"><div class="shell">' +
        '<div class="page-hero">' +
          '<span class="eyebrow">About PawHaven</span>' +
          "<h1>Built by people who kept asking, “who is looking after them?”</h1>" +
          "<p>PawHaven started as a weekend spreadsheet shared between three shelters in Noida. Today it is an adoption platform used across Delhi NCR — still not-for-profit, still written by volunteers.</p>" +
        "</div>" +

        '<div class="about-grid" style="margin-top:44px">' +
          "<div>" +
            '<span class="eyebrow">The mission</span>' +
            "<h2>Fewer animals waiting. Better matches when they do.</h2>" +
            '<p style="margin-top:16px">Every year thousands of healthy pets in India are surrendered or abandoned, while thousands of families search online and fall through a maze of unverified listings. PawHaven sits in the middle: one clean place where shelters list honestly and adopters apply carefully.</p>' +
            '<p style="color:var(--ink-mist)">We do not sell animals. We do not rank pets by popularity. We do not let anyone pay to appear first. The platform earns nothing from an adoption succeeding — which is precisely why you can trust what you read here.</p>' +
            '<div class="inline-actions" style="margin-top:22px">' +
              '<a class="btn btn--ink" href="#/pets">' + I("paw") + "Browse pets</a>" +
              '<a class="btn btn--ghost" href="#/how-it-works">How adoption works</a>' +
            "</div>" +
          "</div>" +
          '<div class="value-grid">' +
            '<div class="value-card"><span class="trait-icon">' + I("shield") + "</span><h3>Verified first</h3><p>Every shelter account and listing is checked by our admin team before it goes live.</p></div>" +
            '<div class="value-card"><span class="trait-icon">' + I("message") + "</span><h3>Human decisions</h3><p>Applications are read by shelter staff who know the animal, not ranked by an algorithm.</p></div>" +
            '<div class="value-card"><span class="trait-icon">' + I("leaf") + "</span><h3>Open by default</h3><p>Free for adopters and shelters. No promoted listings, no hidden fees, no animal sales.</p></div>" +
            '<div class="value-card"><span class="trait-icon">' + I("heart-fill") + "</span><h3>Support after</h3><p>A check-in call a week after adoption, plus lifelong advice from the shelter that matched you.</p></div>" +
          "</div>" +
        "</div>" +

        '<section style="margin-top:60px">' +
          '<div class="section-head section-head--center"><div><span class="eyebrow">The team</span><h2>Small team, stubbornly volunteer-run</h2><p>Housed at a co-working space in Greater Noida. Paid for by donations and a very committed bake sale.</p></div></div>' +
          '<div class="team-grid">' +
            '<div class="team-card"><div class="team-avatar">MK</div><h3>Meera Kulkarni</h3><p>Founder &amp; shelter liaison</p></div>' +
            '<div class="team-card"><div class="team-avatar">RS</div><h3>Rohit Sharma</h3><p>Platform engineering</p></div>' +
            '<div class="team-card"><div class="team-avatar">NP</div><h3>Nadia Patel</h3><p>Adoption counselling</p></div>' +
            '<div class="team-card"><div class="team-avatar">AV</div><h3>Arjun Verma</h3><p>Home visits &amp; follow-up</p></div>' +
          "</div>" +
        "</section>" +

        '<div class="impact-band" style="margin-top:52px">' +
          "<div><span class='eyebrow eyebrow--light'>Contact</span><h2>Come say hello. Volunteers welcome.</h2>" +
            "<p>We run adoption drives on the first Sunday of every month at Sector 62, Noida. Bring a friend, walk a dog, or just bring questions.</p>" +
            '<div class="inline-actions" style="margin-top:20px">' +
              '<a class="btn btn--light" href="mailto:hello@pawhaven.in">' + I("mail") + "hello@pawhaven.in</a>" +
              '<button class="btn btn--ghost" type="button" data-action="open-inquiry" style="color:#f3ecdc;border-color:rgba(243,236,220,.4)">' + I("send") + "Send an enquiry</button>" +
            "</div>" +
          "</div>" +
          '<div class="impact-stats">' +
            "<div><b>2019</b><span>started as a spreadsheet</span></div>" +
            "<div><b>34</b><span>shelter partners</span></div>" +
            "<div><b>212</b><span>active volunteers</span></div>" +
            "<div><b>₹0</b><span>raised from adoptions</span></div>" +
          "</div>" +
        "</div>" +
      "</div></section>"
    );
  }

  /* =========================================================
     AUTH
     ========================================================= */
  function auth(params) {
    var mode = params.mode === "register" ? "register" : "login";
    var next = params.next || "";

    var aside =
      '<aside class="auth-aside">' +
        '<span class="brand brand--footer" style="color:#fdf8ee">' +
          '<span class="brand-mark" aria-hidden="true">' + I("paw") + "</span>" +
          '<span class="brand-name" style="color:#fdf8ee">Paw<em>Haven</em></span>' +
        "</span>" +
        "<h2 style='margin-top:32px'>A better way to meet your next best friend.</h2>" +
        "<p>One account keeps your applications, saved pets and shelter conversations in one place.</p>" +
        '<ul class="auth-aside-list">' +
          "<li>" + I("check-circle") + "<span>Save pets and pick up where you left off</span></li>" +
          "<li>" + I("check-circle") + "<span>Track every application stage in real time</span></li>" +
          "<li>" + I("check-circle") + "<span>Message shelters directly, no phone tag</span></li>" +
          "<li>" + I("check-circle") + "<span>List a foster pet in under three minutes</span></li>" +
        "</ul>" +
        '<p class="quote">“The application was the easy part. What I remember is the shelter asking how I planned to handle the first week.”<small>Ravi K. · adopter</small></p>' +
      "</aside>";

    var loginForm =
      '<form data-role="login-form" novalidate>' +
        '<div class="field"><label for="loginEmail">Email address</label>' +
          '<input class="input" id="loginEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required />' +
        "</div>" +
        '<div class="field"><label for="loginPassword">Password <span class="hint">at least 6 characters</span></label>' +
          '<input class="input" id="loginPassword" name="password" type="password" autocomplete="current-password" placeholder="••••••••" required />' +
        "</div>" +
        '<div class="form-error" data-role="form-error" hidden>' + I("alert") + "<span></span></div>" +
        '<button class="btn btn--primary btn--block btn--lg" type="submit">' + I("arrow-right") + "Sign in</button>" +
      "</form>";

    var registerForm =
      '<form data-role="register-form" novalidate>' +
        '<div class="field"><label for="regName">Full name</label>' +
          '<input class="input" id="regName" name="name" type="text" autocomplete="name" placeholder="Asha Verma" required />' +
        "</div>" +
        '<div class="field-row">' +
          '<div class="field"><label for="regEmail">Email</label>' +
            '<input class="input" id="regEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required /></div>' +
          '<div class="field"><label for="regCity">City</label>' +
            '<input class="input" id="regCity" name="city" type="text" placeholder="Greater Noida" /></div>' +
        "</div>" +
        '<div class="field"><label for="regPassword">Password <span class="hint">6+ characters</span></label>' +
          '<input class="input" id="regPassword" name="password" type="password" autocomplete="new-password" placeholder="Create a password" required />' +
        "</div>" +
        '<label class="checkbox" style="margin:4px 0 18px"><input type="checkbox" name="terms" required />' +
          "<span>I agree to PawHaven's adoption guidelines and understand that shelters make the final decision.</span></label>" +
        '<div class="form-error" data-role="form-error" hidden>' + I("alert") + "<span></span></div>" +
        '<button class="btn btn--primary btn--block btn--lg" type="submit">' + I("paw") + "Create account</button>" +
      "</form>";

    return (
      '<section class="auth-wrap page-fade"><div class="shell">' +
        '<div class="auth-card">' + aside +
          '<div class="auth-main">' +
            '<div class="auth-tabs" role="tablist">' +
              '<button type="button" role="tab" class="' + (mode === "login" ? "is-active" : "") + '" data-action="auth-tab" data-mode="login">Sign in</button>' +
              '<button type="button" role="tab" class="' + (mode === "register" ? "is-active" : "") + '" data-action="auth-tab" data-mode="register">Create account</button>' +
            "</div>" +
            (mode === "login"
              ? "<h1>Welcome back</h1><p class='sub'>Sign in to continue your adoption journey.</p>" + loginForm
              : "<h1>Join PawHaven</h1><p class='sub'>Create a free account — it takes about a minute.</p>" + registerForm) +
            '<p class="auth-switch">' +
              (mode === "login" ? "New here?" : "Already have an account?") +
              ' <button type="button" data-action="auth-tab" data-mode="' + (mode === "login" ? "register" : "login") + '">' +
              (mode === "login" ? "Create an account" : "Sign in") + "</button>" +
            "</p>" +
            '<div class="demo-logins">' +
              "<span>Explore with a demo account</span>" +
              '<div class="demo-buttons">' +
                '<button type="button" class="demo-btn" data-action="demo-login" data-email="ravi@example.com" data-password="user123">' + I("user") + "Adopter · Ravi</button>" +
                '<button type="button" class="demo-btn" data-action="demo-login" data-email="admin@pawhaven.in" data-password="admin123">' + I("shield") + "Admin · Admin Desk</button>" +
                '<button type="button" class="demo-btn" data-action="demo-login" data-email="ananya@example.com" data-password="user123">' + I("heart") + "Adopter · Ananya</button>" +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div></section>" +
      '<input type="hidden" id="authNext" value="' + esc(next) + '" />'
    );
  }

  /* =========================================================
     DASHBOARD
     ========================================================= */
  var USER_NAV = [
    { key: "overview", label: "Overview", icon: "grid" },
    { key: "applications", label: "My applications", icon: "inbox" },
    { key: "saved", label: "Saved pets", icon: "heart" },
    { key: "listings", label: "My listings", icon: "paw" },
    { key: "profile", label: "Profile", icon: "user" }
  ];
  var ADMIN_NAV = [
    { key: "overview", label: "Overview", icon: "grid" },
    { key: "applications", label: "All applications", icon: "inbox" },
    { key: "pets", label: "Pet listings", icon: "paw" },
    { key: "users", label: "Users", icon: "users" },
    { key: "inquiries", label: "Enquiries", icon: "message" },
    { key: "settings", label: "System settings", icon: "settings" },
    { key: "profile", label: "Profile", icon: "user" }
  ];

  function dashShell(user, section, body) {
    var isAdmin = user.role === "admin";
    var nav = isAdmin ? ADMIN_NAV : USER_NAV;
    var myApps = S.appsForUser(user.id).filter(function (a) { return a.status === "New" || a.status === "In review"; });
    var st = S.stats();

    var navHtml = nav.map(function (item) {
      var count = "";
      if (item.key === "applications" && isAdmin && st.newApplications) count = '<span class="count">' + st.newApplications + "</span>";
      if (item.key === "applications" && !isAdmin && myApps.length) count = '<span class="count">' + myApps.length + "</span>";
      if (item.key === "inquiries" && st.enquiries) count = '<span class="count">' + st.enquiries + "</span>";
      return '<a href="#/dashboard/' + item.key + '" class="' + (section === item.key ? "is-active" : "") + '">' +
        I(item.icon) + item.label + count + "</a>";
    }).join("");

    return (
      '<section class="dash-wrap page-fade"><div class="shell">' +
        '<div class="dash-layout">' +
          '<aside class="dash-side">' +
            '<div class="dash-user">' + avatar(user) +
              "<div><b>" + esc(user.name) + "</b><small>" + (isAdmin ? "Administrator" : "Adopter") + "</small></div>" +
            "</div>" +
            '<nav class="dash-nav" aria-label="Dashboard">' + navHtml + "</nav>" +
            '<button class="btn btn--ghost btn--block btn--sm" type="button" data-action="logout">' + I("logout") + "Sign out</button>" +
          "</aside>" +
          "<div>" + body + "</div>" +
        "</div>" +
      "</div></section>"
    );
  }

  function dashboard(params) {
    var user = S.currentUser();
    if (!user) {
      return (
        '<section class="section"><div class="shell">' +
          emptyState({
            icon: "lock",
            title: "Sign in to open your dashboard",
            text: "Your saved pets, applications and shelter messages live behind a free account.",
            cta: { href: "#/auth?next=" + encodeURIComponent("#/dashboard/overview"), label: "Sign in", icon: "arrow-right" }
          }) +
        "</div></section>"
      );
    }
    var section = params.section || "overview";
    if (user.role === "admin") return dashboardAdmin(user, section);
    return dashboardUser(user, section);
  }

  /* ----- adopter dashboard ----- */
  function dashboardUser(user, section) {
    var st = S.stats();
    var myApps = S.appsForUser(user.id);
    var savedIds = S.savedFor(user.id);
    var myPets = S.pets().filter(function (p) { return p.listedBy === user.id; });
    var openApps = myApps.filter(function (a) { return a.status === "New" || a.status === "In review"; });

    var body = "";

    if (section === "overview") {
      var recent = myApps.slice().sort(function (a, b) { return String(b.submittedOn).localeCompare(String(a.submittedOn)); }).slice(0, 3);
      body =
        '<div class="dash-head"><div><h1>Hello, ' + esc(user.name.split(" ")[0]) + " 👋</h1>" +
          "<p>Here is where your adoption journey stands today.</p></div>" +
          '<a class="btn btn--primary" href="#/pets">' + I("search") + "Find a pet</a></div>" +
        '<div class="stats-grid">' +
          statCard({ icon: "inbox", value: myApps.length, label: "Applications sent", tone: "clay", delta: openApps.length ? openApps.length + " awaiting a reply" : "All reviewed" }) +
          statCard({ icon: "heart", value: savedIds.length, label: "Saved pets", tone: "honey", delta: savedIds.length ? "Ready when you are" : "Tap the heart to save" }) +
          statCard({ icon: "paw", value: myPets.length, label: "Pets you listed", tone: "", delta: myPets.filter(function (p) { return p.status === "Available"; }).length + " still available" }) +
          statCard({ icon: "check-circle", value: myApps.filter(function (a) { return a.status === "Approved"; }).length, label: "Approved adoptions", tone: "blue", delta: "Congrats!" }) +
        "</div>" +

        '<div class="panel"><div class="panel-head"><div><h2>Recent applications</h2><p>Tap any application to see its full timeline.</p></div>' +
          '<a class="link-arrow" href="#/dashboard/applications">View all' + I("arrow-right") + "</a></div>" +
          (recent.length
            ? '<div class="panel-body panel-body--flush"><div class="table-scroll"><table class="data-table"><thead><tr><th>Pet</th><th>Submitted</th><th>Status</th></tr></thead><tbody>' +
              recent.map(function (a) {
                var p = S.petById(a.petId);
                return '<tr><td><div class="cell-main">' +
                  (p ? '<img src="' + esc(p.image) + '" alt="" />' : "") +
                  "<div><b>" + esc(p ? p.name : "Listing removed") + "</b><small>" + esc(p ? p.breed : "") + "</small></div></div></td>" +
                  "<td>" + esc(S.fmtRelative(a.submittedOn)) + "</td><td>" + statusBadge(a.status) + "</td></tr>";
              }).join("") + "</tbody></table></div></div>"
            : '<div class="panel-body">' + emptyState({
                icon: "search", title: "No applications yet",
                text: "When you apply for a pet, it will show up here with live status updates.",
                cta: { href: "#/pets", label: "Browse pets", icon: "paw" }
              }) + "</div>") +
        "</div>" +

        '<div class="panel"><div class="panel-head"><div><h2>Recommended for you</h2><p>Based on the pets you viewed and saved.</p></div></div>' +
          '<div class="panel-body"><div class="pet-grid">' +
            S.sortPets(S.pets().filter(function (p) { return p.status === "Available"; }), "newest").slice(0, 3)
              .map(function (p) { return petCard(p, { viewer: user }); }).join("") +
          "</div></div></div>";
    }

    if (section === "applications") {
      body =
        '<div class="dash-head"><div><h1>My applications</h1><p>' + myApps.length + " total · " + openApps.length + " awaiting a decision</p></div>" +
          '<a class="btn btn--ghost" href="#/pets">' + I("plus") + "Apply for another pet</a></div>" +
        '<div class="panel"><div class="panel-head"><div><h2>Application tracker</h2><p>Expand a row to chat with the shelter and follow the timeline.</p></div></div>' +
        (myApps.length ? '<div class="panel-body panel-body--flush"><div class="app-list">' +
          myApps.slice().sort(function (a, b) { return String(b.submittedOn).localeCompare(String(a.submittedOn)); })
            .map(function (a) { return applicationRow(a, user, false); }).join("") +
          "</div></div>" : '<div class="panel-body">' + emptyState({
            icon: "file", title: "You haven't applied yet",
            text: "Find a pet you connect with and send your first application — it takes about three minutes.",
            cta: { href: "#/pets", label: "Find a pet", icon: "search" }
          }) + "</div>") +
        "</div>" +

        (function () {
          var myPets = S.pets().filter(function (p) { return p.listedBy === user.id; });
          var incoming = S.applications().filter(function (a) {
            return myPets.some(function (p) { return p.id === a.petId; });
          });
          if (!incoming.length) return "";
          return '<div class="panel"><div class="panel-head"><div><h2>Applications to my listings</h2>' +
            "<p>" + incoming.filter(function (a) { return a.status === "New" || a.status === "In review"; }).length +
            " waiting for your review.</p></div></div>" +
            '<div class="panel-body panel-body--flush"><div class="app-list">' +
            incoming.map(function (a) { return applicationRow(a, user, true); }).join("") +
            "</div></div></div>";
        })();
    }

    if (section === "saved") {
      var savedPets = savedIds.map(function (id) { return S.petById(id); }).filter(Boolean);
      body =
        '<div class="dash-head"><div><h1>Saved pets</h1><p>' + savedPets.length + " pet" + (savedPets.length === 1 ? "" : "s") + " on your shortlist.</p></div>" +
          '<a class="btn btn--ghost" href="#/pets">' + I("search") + "Keep browsing</a></div>" +
        (savedPets.length
          ? '<div class="pet-grid">' + savedPets.map(function (p) { return petCard(p, { viewer: user }); }).join("") + "</div>"
          : '<div class="panel"><div class="panel-body">' + emptyState({
              icon: "heart", title: "Your shortlist is empty",
              text: "Tap the heart on any listing to save it here and compare pets side by side.",
              cta: { href: "#/pets", label: "Browse pets", icon: "paw" }
            }) + "</div></div>");
    }

    if (section === "listings") {
      body =
        '<div class="dash-head"><div><h1>My listings</h1><p>List a foster pet, or manage the ones you have already posted.</p></div>' +
          '<button class="btn btn--primary" type="button" data-action="open-listing">' + I("plus") + "List a pet</button></div>" +
        (myPets.length
          ? '<div class="panel"><div class="panel-head"><div><h2>Your pets (' + myPets.length + ")</h2><p>Applications for your listings appear below each pet.</p></div></div>" +
            '<div class="panel-body panel-body--flush"><div class="table-scroll"><table class="data-table"><thead><tr><th>Pet</th><th>Listed</th><th>Apps</th><th>Status</th><th></th></tr></thead><tbody>' +
            myPets.map(function (p) {
              var count = S.appsForPet(p.id).length;
              return "<tr><td><div class='cell-main'><img src='" + esc(p.image) + "' alt='' />" +
                "<div><b>" + esc(p.name) + "</b><small>" + esc(p.breed) + " · " + esc(S.ageLabel(p)) + "</small></div></div></td>" +
                "<td>" + esc(S.fmtRelative(p.listedOn)) + "</td>" +
                "<td>" + (count ? "<a href='#/pets/" + esc(p.id) + "'>" + count + " application" + (count === 1 ? "" : "s") + "</a>" : "—") + "</td>" +
                "<td>" + statusBadge(p.status) + "</td>" +
                "<td><div class='table-actions'>" +
                  '<a class="icon-btn" href="#/pets/' + esc(p.id) + '" aria-label="View listing">' + I("eye") + "</a>" +
                  '<button class="icon-btn" type="button" data-action="edit-listing" data-pet="' + esc(p.id) + '" aria-label="Edit listing">' + I("edit") + "</button>" +
                  '<button class="icon-btn icon-btn--danger" type="button" data-action="delete-listing" data-pet="' + esc(p.id) + '" aria-label="Delete listing">' + I("trash") + "</button>" +
                "</div></td></tr>";
            }).join("") + "</tbody></table></div></div></div>"
          : '<div class="panel"><div class="panel-body">' + emptyState({
              icon: "paw", title: "You haven't listed a pet yet",
              text: "Fostering? Post a complete profile with photos and medical details so the right family can find them.",
              cta: { href: "#/dashboard/listings", label: "List a pet", icon: "plus" }
            }) + "</div></div>") +
        '<div class="panel" id="listingFormPanel" hidden></div>';
    }

    if (section === "profile") {
      body =
        '<div class="dash-head"><div><h1>Profile &amp; settings</h1><p>Keep your contact details current so shelters can reach you.</p></div></div>' +
        '<div class="panel" style="max-width:680px"><div class="panel-head"><div><h2>Your details</h2><p>You can change these at any time.</p></div></div>' +
          '<div class="panel-body">' +
            '<form data-role="profile-form">' +
              '<div class="field"><label for="pName">Full name</label><input class="input" id="pName" name="name" value="' + esc(user.name) + '" required /></div>' +
              '<div class="field-row">' +
                '<div class="field"><label for="pEmail">Email</label><input class="input" id="pEmail" name="email" type="email" value="' + esc(user.email) + '" required /></div>' +
                '<div class="field"><label for="pPhone">Phone</label><input class="input" id="pPhone" name="phone" type="tel" value="' + esc(user.phone || "") + '" placeholder="+91 98xxx xxxxx" /></div>' +
              "</div>" +
              '<div class="field"><label for="pCity">City</label><input class="input" id="pCity" name="city" value="' + esc(user.city || "") + '" /></div>' +
              '<div class="field"><label for="pPassword">New password <span class="hint">leave blank to keep current</span></label><input class="input" id="pPassword" name="password" type="password" placeholder="••••••••" autocomplete="new-password" /></div>' +
              '<div class="form-error" data-role="form-error" hidden>' + I("alert") + "<span></span></div>" +
              '<div class="inline-actions"><button class="btn btn--primary" type="submit">' + I("check") + "Save changes</button>" +
                '<button class="btn btn--ghost" type="button" data-action="reset-demo">' + I("refresh") + "Reset demo data</button></div>" +
            "</form>" +
          "</div>" +
        "</div>" +
        '<div class="panel" style="max-width:680px"><div class="panel-head"><div><h2>Notifications</h2><p>Demo preferences — saved locally.</p></div></div>' +
          '<div class="panel-body" style="display:flex;flex-direction:column;gap:14px">' +
            '<label class="checkbox"><input type="checkbox" checked /><span><strong>Application updates</strong><br /><span class="muted">Email me when a shelter reviews or approves my application.</span></span></label>' +
            '<label class="checkbox"><input type="checkbox" checked /><span><strong>New matches</strong><br /><span class="muted">A weekly summary of pets that fit my saved preferences.</span></span></label>' +
            '<label class="checkbox"><input type="checkbox" /><span><strong>Adoption events</strong><br /><span class="muted">Invitations to local adoption drives and volunteer days.</span></span></label>' +
          "</div>" +
        "</div>";
    }

    return dashShell(user, section, body);
  }

  function applicationRow(app, viewer, isShelter) {
    var pet = S.petById(app.petId);
    var applicant = S.userById(app.userId);
    var msgs = S.msgsForApp(app.id);
    var timeline = (app.timeline || []).map(function (t, i, arr) {
      var isLast = i === arr.length - 1;
      var done = !!t.date;
      var cls = done ? (isLast ? "is-current" : "is-done") : "";
      return "<li class='" + cls + "'><b>" + esc(t.label) + "</b>" +
        (t.date ? "<small>" + esc(S.fmtDate(t.date)) + "</small>" : "<small>Pending</small>") +
        (t.note ? "<p>" + esc(t.note) + "</p>" : "") + "</li>";
    }).join("");

    var chat = msgs.length
      ? msgs.map(function (m) {
          var isShelterMsg = m.from === "shelter";
          var rowStyle = "display:flex;gap:9px;margin-bottom:10px;" + (isShelterMsg ? "" : "flex-direction:row-reverse;text-align:right");
          var who = isShelterMsg ? "SH" : S.petInitials(viewer.name);
          var bubbleStyle = "background:" + (isShelterMsg ? "var(--sage-soft)" : "var(--clay-soft)") +
            ";padding:8px 12px;border-radius:12px;font-size:0.84rem;color:var(--ink-soft);display:inline-block;text-align:left";
          return '<div style="' + rowStyle + '">' +
            '<span class="avatar" style="width:28px;height:28px;font-size:0.68rem">' + esc(who) + "</span>" +
            '<div style="max-width:78%"><div style="' + bubbleStyle + '">' + esc(m.body) + "</div>" +
            '<div style="font-size:0.7rem;color:var(--ink-mist);margin-top:3px">' + esc(S.fmtDate(m.sentOn)) + "</div></div></div>";
        }).join("")
      : '<p class="muted" style="font-size:0.84rem;margin:0 0 10px">No messages yet. Say hello to the shelter below.</p>';

    var actions = "";
    if (isShelter) {
      if (app.status === "New" || app.status === "In review") {
        actions =
          '<button class="btn btn--sm btn--ink" type="button" data-action="app-approve" data-app="' + esc(app.id) + '">' + I("check") + "Approve</button>" +
          '<button class="btn btn--sm btn--danger" type="button" data-action="app-reject" data-app="' + esc(app.id) + '">' + I("x") + "Decline</button>" +
          (app.status === "New" ? '<button class="btn btn--sm btn--ghost" type="button" data-action="app-review" data-app="' + esc(app.id) + '">' + I("eye") + "Mark in review</button>" : "");
      } else if (app.status === "Approved" && pet && pet.status !== "Adopted") {
        actions = '<button class="btn btn--sm btn--primary" type="button" data-action="app-complete" data-app="' + esc(app.id) + '">' + I("home") + "Mark as adopted</button>";
      }
    } else {
      if (app.status === "New" || app.status === "In review" || app.status === "Approved") {
        actions = '<button class="btn btn--sm btn--ghost" type="button" data-action="withdraw-app" data-app="' + esc(app.id) + '">' + I("x") + "Withdraw application</button>";
      }
    }

    return (
      '<div class="app-item" data-app-item="' + esc(app.id) + '">' +
        '<button class="app-summary" type="button" data-action="toggle-app" data-app="' + esc(app.id) + '" aria-expanded="false">' +
          (pet ? '<img src="' + esc(pet.image) + '" alt="" />' : '<span class="avatar">?</span>') +
          '<div class="app-main"><b>' + esc(pet ? pet.name : "Listing removed") + "</b>" +
            "<small>" + (isShelter && applicant ? esc(applicant.name) + " · " : "") + esc(pet ? pet.breed : "—") + "</small></div>" +
          '<span class="app-date">' + esc(S.fmtRelative(app.submittedOn)) + "</span>" +
          statusBadge(app.status) +
          '<span class="app-chevron">' + I("chevron-down") + "</span>" +
        "</button>" +
        '<div class="app-detail">' +
          '<div class="app-detail-grid">' +
            '<div class="app-block">' +
              "<h4>Application details</h4>" +
              "<dl>" +
                (isShelter && applicant ? "<dt>Applicant</dt><dd>" + esc(applicant.name) + "</dd><dt>Email</dt><dd>" + esc(applicant.email) + "</dd><dt>Phone</dt><dd>" + esc(applicant.phone || "—") + "</dd>" : "") +
                "<dt>Home</dt><dd>" + esc(app.home || "—") + "</dd>" +
                "<dt>Household</dt><dd>" + esc(app.household || "—") + "</dd>" +
                "<dt>Occupation</dt><dd>" + esc(app.occupation || "—") + "</dd>" +
                "<dt>Experience</dt><dd>" + esc(app.experience || "—") + "</dd>" +
              "</dl>" +
              '<div class="app-quote">“' + esc(app.reason) + '”</div>' +
              (app.shelterNote ? '<div class="app-quote" style="border-left-color:var(--clay)"><strong>Shelter note:</strong> ' + esc(app.shelterNote) + "</div>" : "") +
              '<div class="app-actions">' + actions + "</div>" +
            "</div>" +
            "<div>" +
              '<div class="app-block" style="margin-bottom:12px"><h4>Progress</h4><ul class="timeline">' + timeline + "</ul></div>" +
              '<div class="app-block"><h4>Messages</h4>' + chat +
                '<form data-role="message-form" data-app="' + esc(app.id) + '" style="display:flex;gap:7px;margin-top:8px">' +
                  '<input class="input" name="body" placeholder="Write a message…" style="padding:9px 12px;font-size:0.86rem" aria-label="Message" />' +
                  '<button class="icon-btn" type="submit" aria-label="Send message">' + I("send") + "</button>" +
                "</form>" +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ----- admin dashboard ----- */
  function dashboardAdmin(user, section) {
    var st = S.stats();
    var body = "";

    if (section === "overview") {
      var recentApps = S.applications().slice().sort(function (a, b) { return String(b.submittedOn).localeCompare(String(a.submittedOn)); }).slice(0, 5);
      var pending = S.applications().filter(function (a) { return a.status === "New" || a.status === "In review"; });
      body =
        '<div class="dash-head"><div><h1>Admin overview</h1><p>Listing health, applications and community at a glance.</p></div>' +
          '<div class="inline-actions"><button class="btn btn--ghost" type="button" data-action="reset-demo">' + I("refresh") + "Reset demo</button>" +
          '<button class="btn btn--primary" type="button" data-action="open-listing">' + I("plus") + "New listing</button></div></div>" +
        '<div class="stats-grid">' +
          statCard({ icon: "paw", value: st.available, label: "Available pets", tone: "", delta: st.pending + " with adoption pending" }) +
          statCard({ icon: "heart-fill", value: st.adopted, label: "Adopted this cycle", tone: "clay", delta: "Recorded listings" }) +
          statCard({ icon: "inbox", value: st.applications, label: "Applications", tone: "honey", delta: st.newApplications + " new · " + st.inReview + " in review" }) +
          statCard({ icon: "users", value: st.adopters, label: "Registered adopters", tone: "blue", delta: st.users + " total accounts" }) +
        "</div>" +

        '<div class="admin-grid">' +
          '<div class="panel"><div class="panel-head"><div><h2>Needs your attention</h2><p>' + pending.length + " applications awaiting review</p></div></div>" +
            (pending.length ? '<div class="panel-body panel-body--flush"><div class="table-scroll"><table class="data-table"><tbody>' +
              pending.slice(0, 5).map(function (a) {
                var p = S.petById(a.petId);
                var u = S.userById(a.userId);
                return "<tr><td><div class='cell-main'><img src='" + esc(p ? p.image : "") + "' alt='' />" +
                  "<div><b>" + esc(u ? u.name : "Unknown") + "</b><small>for " + esc(p ? p.name : "—") + "</small></div></div></td>" +
                  "<td>" + statusBadge(a.status) + "</td></tr>";
              }).join("") +
              "</tbody></table></div></div>" : '<div class="panel-body"><p class="muted" style="margin:0">Nothing pending. The queue is clear 🎉</p></div>') +
          "</div>" +
          '<div class="panel"><div class="panel-head"><div><h2>Recent listings</h2><p>Latest pets added to the platform</p></div></div>' +
            '<div class="panel-body panel-body--flush"><div class="table-scroll"><table class="data-table"><tbody>' +
              S.sortPets(S.pets(), "newest").slice(0, 5).map(function (p) {
                return "<tr><td><div class='cell-main'><img src='" + esc(p.image) + "' alt='' />" +
                  "<div><b>" + esc(p.name) + "</b><small>" + esc(p.species) + " · " + esc(p.city) + "</small></div></div></td>" +
                  "<td>" + statusBadge(p.status) + "</td></tr>";
              }).join("") +
            "</tbody></table></div></div></div>" +
        "</div>" +

        '<div class="panel"><div class="panel-head"><div><h2>Latest applications</h2><p>Across every listing on PawHaven.</p></div>' +
          '<a class="link-arrow" href="#/dashboard/applications">Manage all' + I("arrow-right") + "</a></div>" +
          '<div class="panel-body panel-body--flush"><div class="table-scroll"><table class="data-table"><thead><tr><th>Applicant</th><th>Pet</th><th>Submitted</th><th>Status</th></tr></thead><tbody>' +
          recentApps.map(function (a) {
            var p = S.petById(a.petId);
            var u = S.userById(a.userId);
            return "<tr><td><div class='cell-main'><span class='avatar'>" + esc(S.petInitials(u ? u.name : "?")) + "</span>" +
              "<div><b>" + esc(u ? u.name : "Unknown") + "</b><small>" + esc(u ? u.email : "") + "</small></div></div></td>" +
              "<td>" + esc(p ? p.name : "—") + "</td><td>" + esc(S.fmtRelative(a.submittedOn)) + "</td><td>" + statusBadge(a.status) + "</td></tr>";
          }).join("") +
          "</tbody></table></div></div></div>";
    }

    if (section === "applications") {
      var all = S.applications().slice().sort(function (a, b) { return String(b.submittedOn).localeCompare(String(a.submittedOn)); });
      var filter = paramsFilter();
      if (filter !== "All") all = all.filter(function (a) { return a.status === filter; });
      body =
        '<div class="dash-head"><div><h1>All applications</h1><p>Review, approve or decline adoption requests across all listings.</p></div></div>' +
        '<div class="panel"><div class="panel-head"><div><h2>Application queue</h2><p>' + all.length + " shown</p></div>" +
          '<div class="filter-options">' +
            ["All", "New", "In review", "Approved", "Rejected"].map(function (s) {
              return '<button type="button" class="filter-option' + (filter === s ? " is-selected" : "") + '" data-action="app-filter" data-value="' + esc(s) + '">' + esc(s) + "</button>";
            }).join("") +
          "</div></div>" +
          (all.length ? '<div class="panel-body panel-body--flush"><div class="app-list">' +
            all.map(function (a) { return applicationRow(a, user, true); }).join("") +
            "</div></div>" : '<div class="panel-body">' + emptyState({ icon: "inbox", title: "No applications in this view", text: "Try another filter or wait for new requests to arrive." }) + "</div>") +
        "</div>";
    }

    if (section === "pets") {
      var allPets = S.pets();
      body =
        '<div class="dash-head"><div><h1>Pet listings</h1><p>' + allPets.length + " listings · " + st.available + " available · " + st.adopted + " adopted</p></div>" +
          '<button class="btn btn--primary" type="button" data-action="open-listing">' + I("plus") + "Add listing</button></div>" +
        '<div class="panel"><div class="panel-head"><div><h2>All pets</h2><p>Admins can edit or remove any listing on the platform.</p></div>' +
          '<div class="search-inline" style="max-width:280px">' + I("search") + '<input type="search" placeholder="Search listings" data-role="admin-pet-search" /></div></div>' +
          '<div class="panel-body panel-body--flush"><div class="table-scroll"><table class="data-table"><thead><tr><th>Pet</th><th>Listed by</th><th>Applications</th><th>Status</th><th></th></tr></thead><tbody id="adminPetRows">' +
          allPets.map(function (p) {
            var owner = S.userById(p.listedBy);
            var count = S.appsForPet(p.id).length;
            return "<tr data-pet-search='" + esc((p.name + " " + p.breed + " " + p.city).toLowerCase()) + "'><td><div class='cell-main'><img src='" + esc(p.image) + "' alt='' />" +
              "<div><b>" + esc(p.name) + "</b><small>" + esc(p.breed) + " · " + esc(p.city) + "</small></div></div></td>" +
              "<td>" + esc(owner ? owner.name : "Deleted user") + "</td>" +
              "<td>" + count + "</td><td>" + statusBadge(p.status) + "</td>" +
              "<td><div class='table-actions'>" +
                '<a class="icon-btn" href="#/pets/' + esc(p.id) + '" aria-label="View">' + I("eye") + "</a>" +
                '<button class="icon-btn" type="button" data-action="edit-listing" data-pet="' + esc(p.id) + '" aria-label="Edit">' + I("edit") + "</button>" +
                '<button class="icon-btn icon-btn--danger" type="button" data-action="delete-listing" data-pet="' + esc(p.id) + '" aria-label="Delete">' + I("trash") + "</button>" +
              "</div></td></tr>";
          }).join("") +
          "</tbody></table></div></div></div>";
    }

    if (section === "users") {
      var users = S.users();
      body =
        '<div class="dash-head"><div><h1>Users</h1><p>' + users.length + " accounts · " + st.adopters + " adopters · " + (users.length - st.adopters) + " admins</p></div></div>" +
        '<div class="panel"><div class="panel-head"><div><h2>Community members</h2><p>Removing a user also removes their applications.</p></div></div>' +
          '<div class="panel-body panel-body--flush"><div class="table-scroll"><table class="data-table"><thead><tr><th>Member</th><th>City</th><th>Joined</th><th>Applications</th><th>Role</th><th></th></tr></thead><tbody>' +
          users.map(function (u) {
            var count = S.appsForUser(u.id).length;
            return "<tr><td><div class='cell-main'><span class='avatar" + (u.role === "admin" ? " avatar--admin" : "") + "'>" + esc(S.petInitials(u.name)) + "</span>" +
              "<div><b>" + esc(u.name) + "</b><small>" + esc(u.email) + "</small></div></div></td>" +
              "<td>" + esc(u.city || "—") + "</td><td>" + esc(S.fmtDate(u.createdAt)) + "</td><td>" + count + "</td>" +
              "<td>" + (u.role === "admin" ? '<span class="chip chip--sage">Admin</span>' : '<span class="chip">Adopter</span>') + "</td>" +
              "<td><div class='table-actions'>" +
                (u.role === "admin" ? "" : '<button class="icon-btn icon-btn--danger" type="button" data-action="delete-user" data-user="' + esc(u.id) + '" aria-label="Delete user">' + I("trash") + "</button>") +
              "</div></td></tr>";
          }).join("") +
          "</tbody></table></div></div></div>";
    }

    if (section === "inquiries") {
      var qs = S.inquiries();
      body =
        '<div class="dash-head"><div><h1>Enquiries</h1><p>Messages from the public contact form.</p></div></div>' +
        '<div class="panel"><div class="panel-head"><div><h2>Inbox</h2><p>' + qs.filter(function (q) { return !q.handled; }).length + " unread</p></div></div>" +
          (qs.length ? '<div class="panel-body"><div style="display:flex;flex-direction:column;gap:12px">' +
            qs.map(function (q) {
              return '<div class="app-block" style="' + (q.handled ? "opacity:0.6" : "") + '">' +
                '<div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap">' +
                  '<div><h4 style="margin:0">' + esc(q.subject) + "</h4>" +
                  '<small class="muted">' + esc(q.name) + " · " + esc(q.email) + " · " + esc(S.fmtRelative(q.sentOn)) + "</small></div>" +
                  (q.handled ? '<span class="chip chip--sage">' + I("check") + "Handled</span>" : '<span class="chip chip--honey">New</span>') +
                "</div>" +
                '<p style="font-size:0.88rem;margin:10px 0 0">' + esc(q.body) + "</p>" +
                '<div class="inline-actions" style="margin-top:12px">' +
                  '<a class="btn btn--sm btn--ghost" href="mailto:' + esc(q.email) + '">' + I("mail") + "Reply</a>" +
                  (q.handled ? "" : '<button class="btn btn--sm btn--soft" type="button" data-action="handle-inquiry" data-id="' + esc(q.id) + '">' + I("check") + "Mark handled</button>") +
                "</div>" +
              "</div>";
            }).join("") + "</div></div>"
          : '<div class="panel-body">' + emptyState({ icon: "message", title: "No enquiries yet", text: "Messages sent from the About page contact form land here." }) + "</div>") +
        "</div>";
    }

    if (section === "settings") {
      var cfg = S.settings();
      body =
        '<div class="dash-head"><div><h1>System settings</h1><p>Platform-wide defaults for listings, applications and contact details.</p></div></div>' +
        '<div class="admin-grid">' +
          '<div class="panel"><div class="panel-head"><div><h2>Platform identity</h2><p>Shown in emails and shelter notifications.</p></div></div>' +
            '<div class="panel-body"><form data-role="settings-form">' +
              '<div class="field"><label for="setName">Platform name</label>' +
                '<input class="input" id="setName" name="platformName" value="' + esc(cfg.platformName) + '" /></div>' +
              '<div class="field"><label for="setEmail">Contact email</label>' +
                '<input class="input" id="setEmail" name="contactEmail" type="email" value="' + esc(cfg.contactEmail) + '" /></div>' +
              '<div class="field"><label for="setPhone">Support phone</label>' +
                '<input class="input" id="setPhone" name="supportPhone" value="' + esc(cfg.supportPhone) + '" /></div>' +
              '<div class="form-error" data-role="form-error" hidden>' + I("alert") + "<span></span></div>" +
              '<button class="btn btn--primary" type="submit">' + I("check") + "Save settings</button>" +
            "</form></div>" +
          "</div>" +
          '<div class="panel"><div class="panel-head"><div><h2>Adoption rules</h2><p>Applied to new listings and applications.</p></div></div>' +
            '<div class="panel-body">' +
              '<div class="field"><label for="setLimit">Max active listings per user</label>' +
                '<input class="input" id="setLimit" name="maxListingsPerUser" type="number" min="1" max="99" value="' + esc(cfg.maxListingsPerUser) + '" /></div>' +
              '<div class="field"><label for="setWindow">Shelter response window <span class="hint">hours</span></label>' +
                '<input class="input" id="setWindow" name="responseWindowHours" type="number" min="1" max="336" value="' + esc(cfg.responseWindowHours) + '" /></div>' +
              '<label class="checkbox" style="margin-bottom:12px"><input type="checkbox" id="setAutoApprove"' + (cfg.autoApproveListings ? " checked" : "") + ' />' +
                "<span><strong>Auto-publish new listings</strong><br /><span class='muted'>Skip admin review for trusted shelter accounts.</span></span></label>" +
              '<label class="checkbox"><input type="checkbox" id="setGuest"' + (cfg.allowGuestBrowsing ? " checked" : "") + ' />' +
                "<span><strong>Allow guest browsing</strong><br /><span class='muted'>Visitors can browse pets before creating an account.</span></span></label>" +
              '<div style="margin-top:18px"><button class="btn btn--soft" type="button" data-action="save-rules">' + I("check") + "Apply rules</button></div>" +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="panel"><div class="panel-head"><div><h2>Danger zone</h2><p>Demo tools — these only affect your browser.</p></div></div>' +
          '<div class="panel-body"><div class="inline-actions">' +
            '<button class="btn btn--danger" type="button" data-action="reset-demo">' + I("refresh") + "Reset all demo data</button>" +
            '<span class="pill-note">' + I("info") + "Stored locally in this browser only</span>" +
          "</div></div></div>";
    }

    if (section === "profile") {
      body =
        '<div class="dash-head"><div><h1>Admin profile</h1><p>Your account details and platform tools.</p></div></div>' +
        '<div class="panel" style="max-width:680px"><div class="panel-head"><div><h2>Your details</h2><p>Changes apply immediately.</p></div></div>' +
          '<div class="panel-body"><form data-role="profile-form">' +
            '<div class="field"><label for="pName">Full name</label><input class="input" id="pName" name="name" value="' + esc(user.name) + '" required /></div>' +
            '<div class="field-row">' +
              '<div class="field"><label for="pEmail">Email</label><input class="input" id="pEmail" name="email" type="email" value="' + esc(user.email) + '" required /></div>' +
              '<div class="field"><label for="pPhone">Phone</label><input class="input" id="pPhone" name="phone" value="' + esc(user.phone || "") + '" /></div>' +
            "</div>" +
            '<div class="field"><label for="pPassword">New password <span class="hint">leave blank to keep current</span></label><input class="input" id="pPassword" name="password" type="password" autocomplete="new-password" /></div>' +
            '<div class="form-error" data-role="form-error" hidden>' + I("alert") + "<span></span></div>" +
            '<div class="inline-actions"><button class="btn btn--primary" type="submit">' + I("check") + "Save changes</button>" +
              '<button class="btn btn--ghost" type="button" data-action="reset-demo">' + I("refresh") + "Reset demo data</button></div>" +
          "</form></div>" +
        "</div>";
    }

    return dashShell(user, section, body);
  }

  function paramsFilter() {
    var hash = (location.hash || "").split("?")[1] || "";
    var m = /(?:^|&)status=([^&]*)/.exec(hash);
    return m ? decodeURIComponent(m[1]) : "All";
  }

  window.Views = {
    home: home,
    browse: browse,
    petDetail: petDetail,
    howItWorks: howItWorks,
    about: about,
    auth: auth,
    dashboard: dashboard
  };
})();
