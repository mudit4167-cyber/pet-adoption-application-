/* =========================================================
   PawHaven — application controller
   Hash router, event delegation, modals and toasts.
   ========================================================= */
(function () {
  "use strict";

  var S = window.Store;
  var V = window.Views;
  var I = window.Icon;

  var main = document.getElementById("main");
  var header = document.getElementById("siteHeader");
  var headerActions = document.getElementById("headerActions");
  var modalRoot = document.getElementById("modalRoot");
  var toastRoot = document.getElementById("toastRoot");
  var navToggle = document.getElementById("navToggle");

  var lastFocus = null;

  /* ---------------- utils ---------------- */
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function parseHash() {
    var raw = (location.hash || "#/").replace(/^#/, "");
    if (!raw) raw = "/";
    var parts = raw.split("?");
    var path = parts[0] || "/";
    var query = {};
    if (parts[1]) {
      parts[1].split("&").forEach(function (kv) {
        if (!kv) return;
        var i = kv.indexOf("=");
        var k = i === -1 ? kv : kv.slice(0, i);
        var v = i === -1 ? "" : kv.slice(i + 1);
        query[decodeURIComponent(k)] = decodeURIComponent(v);
      });
    }
    var segs = path.split("/").filter(Boolean);
    return { path: path, segs: segs, query: query };
  }

  function navigate(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function setQuery(key, value) {
    var cur = parseHash();
    var q = cur.query;
    if (value === "" || value === "All" && key !== "species") delete q[key];
    else if (value === "") delete q[key];
    else q[key] = value;
    var qs = Object.keys(q).map(function (k) {
      return encodeURIComponent(k) + "=" + encodeURIComponent(q[k]);
    }).join("&");
    var base = "#" + cur.path;
    navigate(base + (qs ? "?" + qs : ""));
  }

  /* ---------------- toasts ---------------- */
  function toast(message, type) {
    var el = document.createElement("div");
    el.className = "toast" + (type === "error" ? " toast--error" : "");
    el.innerHTML = I(type === "error" ? "alert" : "check-circle") + "<span>" + esc(message) + "</span>";
    toastRoot.appendChild(el);
    setTimeout(function () {
      el.classList.add("is-leaving");
      setTimeout(function () { el.remove(); }, 320);
    }, 4200);
  }

  /* ---------------- header ---------------- */
  function renderHeader() {
    var user = S.currentUser();
    var route = parseHash();
    var active = "home";
    if (route.segs[0] === "pets") active = "pets";
    else if (route.segs[0] === "how-it-works") active = "how";
    else if (route.segs[0] === "about") active = "about";

    document.querySelectorAll(".main-nav a").forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-nav") === active);
    });

    if (user) {
      headerActions.innerHTML =
        '<a class="btn btn--ghost btn--sm btn--hide-sm" href="#/dashboard/saved" aria-label="Saved pets">' + I("heart") + "Saved</a>" +
        '<a class="btn btn--ink btn--sm" href="#/dashboard/overview">' + I("grid") + "Dashboard</a>" +
        '<a class="btn btn--primary btn--sm" href="#/dashboard/listings">' + I("plus") + '<span class="hide-xs">List a pet</span></a>';
    } else {
      headerActions.innerHTML =
        '<a class="btn btn--ghost btn--sm btn--hide-sm" href="#/auth">Sign in</a>' +
        '<a class="btn btn--primary btn--sm" href="#/auth?mode=register">Get started</a>';
    }
  }

  /* ---------------- router ---------------- */
  function render() {
    var route = parseHash();
    var seg0 = route.segs[0] || "";
    var html = "";

    var y = document.getElementById("footerYear");
    if (y) y.textContent = new Date().getFullYear();

    try {
      if (seg0 === "" || seg0 === "home") html = V.home();
      else if (seg0 === "pets") {
        html = route.segs[1] ? V.petDetail(route.segs[1]) : V.browse(route.query);
      } else if (seg0 === "how-it-works") html = V.howItWorks();
      else if (seg0 === "about") html = V.about();
      else if (seg0 === "auth") html = V.auth(route.query);
      else if (seg0 === "dashboard") html = V.dashboard({ section: route.segs[1] || "overview" });
      else html = notFound();
    } catch (err) {
      console.error(err);
      html = '<section class="section"><div class="shell"><div class="panel"><div class="panel-body">' +
        '<h2>Something went wrong</h2><p class="muted">' + esc(err.message) + "</p>" +
        '<a class="btn btn--primary" href="#/">Back to home</a></div></div></div></section>';
    }

    main.innerHTML = html;
    // reflect the configured platform name across chrome
    try {
      var cfg = S.settings();
      document.title = ((route.segs[0] ? prettyRoute(route) : "Home") + " · " + cfg.platformName + " — Find your new best friend");
      document.querySelectorAll(".brand-name").forEach(function (el) {
        var parts = (cfg.platformName || "PawHaven").split(" ");
        if (parts.length > 1) {
          el.innerHTML = esc(parts[0]) + "<em>" + esc(parts.slice(1).join(" ")) + "</em>";
        } else {
          el.textContent = cfg.platformName;
        }
      });
    } catch (e) { /* non-fatal */ }

    main.classList.remove("page-fade");
    void main.offsetWidth;
    renderHeader();
    setupReveal();
    ensureMobileFilterButton();
    window.scrollTo({ top: 0, behavior: "auto" });
    main.focus({ preventScroll: true });
  }

  function prettyRoute(route) {
    var seg = route.segs[0];
    var map = {
      pets: route.segs[1] ? "Pet profile" : "Find a pet",
      "how-it-works": "How it works",
      about: "About",
      auth: "Account",
      dashboard: "Dashboard"
    };
    return map[seg] || "PawHaven";
  }

  function notFound() {
    return '<section class="section"><div class="shell">' +
      '<div class="empty-state" style="padding:90px 20px">' +
      '<div class="empty-art">' + I("paw") + "</div>" +
      "<h2>This page wandered off</h2>" +
      '<p>The link you followed does not exist — but there are still plenty of pets waiting for a hello.</p>' +
      '<a class="btn btn--primary" href="#/">Back to home</a>' +
      "</div></div></section>";
  }

  /* ---------------- reveal on scroll ---------------- */
  var revealObserver = null;
  function setupReveal() {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 3, 2) * 60 + "ms";
      revealObserver.observe(el);
    });
  }

  var keepFilterPanelOpen = false;

  function ensureMobileFilterButton() {
    var btn = document.querySelector('[data-action="toggle-filters-mobile"]');
    if (!btn) return;
    var panel = document.querySelector(".filter-panel");
    function apply() {
      if (window.innerWidth <= 940) {
        btn.style.display = "inline-flex";
        if (panel) panel.style.display = panel.dataset.open === "1" ? "" : "none";
      } else {
        btn.style.display = "none";
        if (panel) panel.style.display = "";
      }
    }
    if (panel) panel.dataset.open = keepFilterPanelOpen ? "1" : "0";
    apply();
    window.__applyFilterPanel = apply;
    if (keepFilterPanelOpen) {
      btn.innerHTML = I("filter") + "Hide filters";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  /* ---------------- modals ---------------- */
  function openModal(html, opts) {
    opts = opts || {};
    lastFocus = document.activeElement;
    modalRoot.innerHTML =
      '<div class="modal-overlay" data-role="overlay">' +
        '<div class="modal' + (opts.size === "sm" ? " modal--sm" : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.label || "Dialog") + '">' +
          html +
        "</div>" +
      "</div>";
    document.body.style.overflow = "hidden";
    var overlay = modalRoot.querySelector('[data-role="overlay"]');
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeModal();
    });
    var focusable = modalRoot.querySelector("input, select, textarea, button");
    if (focusable) setTimeout(function () { focusable.focus(); }, 40);
  }

  function closeModal() {
    modalRoot.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function modalShell(title, sub, bodyHtml, footHtml, opts) {
    return (
      '<div class="modal-head">' +
        "<div><h2>" + esc(title) + "</h2>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</div>" +
        '<button class="modal-close" type="button" data-action="close-modal" aria-label="Close dialog">' + I("x") + "</button>" +
      "</div>" +
      '<div class="modal-body">' + bodyHtml + "</div>" +
      (footHtml ? '<div class="modal-foot">' + footHtml + "</div>" : "")
    );
  }

  /* ---------------- apply modal ---------------- */
  function openApplyModal(petId) {
    var pet = S.petById(petId);
    var user = S.currentUser();
    if (!pet) return;
    if (!user) {
      navigate("#/auth?next=" + encodeURIComponent("#/pets/" + petId));
      toast("Sign in first — it takes a minute.", "error");
      return;
    }
    if (user.id === pet.listedBy) {
      toast("You cannot apply for a pet you listed.", "error");
      return;
    }
    if (pet.status !== "Available") {
      toast("This pet already has an adoption in progress.", "error");
      return;
    }

    var body =
      '<div class="modal-media"><img src="' + esc(pet.image) + '" alt="" /></div>' +
      '<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">' +
        '<span class="avatar" style="width:44px;height:44px">' + esc(S.petInitials(pet.name)) + "</span>" +
        "<div><b style='color:var(--ink);display:block;font-size:1.02rem'>" + esc(pet.name) + "</b>" +
        "<small class='muted'>" + esc(pet.breed) + " · " + esc(S.ageLabel(pet)) + " · " + esc(pet.city) + "</small></div>" +
        '<span class="chip chip--sage" style="margin-left:auto">' + I("shield") + "Free to apply</span>" +
      "</div>" +
      '<form data-role="apply-form" data-pet="' + esc(pet.id) + '" novalidate>' +
        '<div class="field"><label for="applyHome">Where will ' + esc(pet.name) + ' live? <span class="hint">required</span></label>' +
          '<input class="input" id="applyHome" name="home" placeholder="e.g. 2BHK flat with a balcony, Sector 62" required /></div>' +
        '<div class="field-row">' +
          '<div class="field"><label for="applyHousehold">Household</label>' +
            '<input class="input" id="applyHousehold" name="household" placeholder="2 adults + 1 child" /></div>' +
          '<div class="field"><label for="applyOccupation">Occupation</label>' +
            '<input class="input" id="applyOccupation" name="occupation" placeholder="Teacher, designer…" /></div>' +
        "</div>" +
        '<div class="field"><label for="applyExperience">Experience with pets</label>' +
          '<input class="input" id="applyExperience" name="experience" placeholder="First-time adopter, grew up with dogs…" /></div>' +
        '<div class="field"><label for="applyReason">Why ' + esc(pet.name) + "? <span class='hint'>at least 40 characters</span></label>" +
          '<textarea class="textarea" id="applyReason" name="reason" placeholder="Tell the shelter about your routine, your home and why this pet feels like a match." required></textarea>' +
          '<span class="field-error" data-role="reason-error" hidden>Please write at least 40 characters.</span></div>' +
        '<label class="checkbox"><input type="checkbox" name="agree" />' +
          "<span>I confirm I can care for " + esc(pet.name) + " for their lifetime, including food, vet care and time.</span></label>" +
        '<div class="form-error" data-role="form-error" hidden>' + I("alert") + "<span></span></div>" +
        '<div class="apply-note" style="margin-top:14px">' + I("info") +
          "<span>The shelter reviews your application and usually replies in 2–4 days. You can track it from your dashboard.</span></div>" +
      "</form>";

    var foot =
      '<button class="btn btn--ghost" type="button" data-action="close-modal">Cancel</button>' +
      '<button class="btn btn--primary" type="button" data-action="submit-apply">' + I("send") + "Send application</button>";

    openModal(modalShell("Apply to adopt " + pet.name, "A few details help the shelter decide with care.", body, foot), { label: "Apply to adopt" });
  }

  /* ---------------- listing modal ---------------- */
  function openListingModal(petId) {
    var user = S.currentUser();
    if (!user) {
      navigate("#/auth?next=" + encodeURIComponent("#/dashboard/listings"));
      return;
    }
    var pet = petId ? S.petById(petId) : null;
    var isEdit = !!pet;
    pet = pet || {};

    var imageChoices = [
      { value: "assets/images/pets/coco.jpg", label: "Beagle" },
      { value: "assets/images/pets/bruno.jpg", label: "Golden" },
      { value: "assets/images/pets/max.jpg", label: "Labrador" },
      { value: "assets/images/pets/rocky.jpg", label: "Shepherd" },
      { value: "assets/images/pets/simba.jpg", label: "Ginger cat" },
      { value: "assets/images/pets/whiskers.jpg", label: "Persian" },
      { value: "assets/images/pets/luna.jpg", label: "Tabby" },
      { value: "assets/images/pets/thumper.jpg", label: "Rabbit" }
    ];

    var body =
      '<form data-role="listing-form" data-pet="' + esc(pet.id || "") + '" novalidate>' +
        '<div class="field-row">' +
          '<div class="field"><label for="lName">Pet name <span class="hint">required</span></label>' +
            '<input class="input" id="lName" name="name" value="' + esc(pet.name || "") + '" placeholder="Coco" required /></div>' +
          '<div class="field"><label for="lSpecies">Species <span class="hint">required</span></label>' +
            '<select class="select" id="lSpecies" name="species">' +
              S.SPECIES.map(function (s) { return '<option value="' + s + '"' + (pet.species === s ? " selected" : "") + ">" + s + "</option>"; }).join("") +
            "</select></div>" +
        "</div>" +
        '<div class="field-row">' +
          '<div class="field"><label for="lBreed">Breed</label>' +
            '<input class="input" id="lBreed" name="breed" value="' + esc(pet.breed || "") + '" placeholder="Indie mix" /></div>' +
          '<div class="field"><label for="lCity">City</label>' +
            '<input class="input" id="lCity" name="city" value="' + esc(pet.city || (user.city || "Greater Noida")) + '" /></div>' +
        "</div>" +
        '<div class="field-row">' +
          '<div class="field"><label for="lAgeY">Age <span class="hint">years</span></label>' +
            '<input class="input" id="lAgeY" name="ageYears" type="number" min="0" max="30" value="' + esc(pet.ageYears != null ? pet.ageYears : 1) + '" /></div>' +
          '<div class="field"><label for="lAgeM">Months</label>' +
            '<input class="input" id="lAgeM" name="ageMonths" type="number" min="0" max="11" value="' + esc(pet.ageMonths || 0) + '" /></div>' +
        "</div>" +
        '<div class="field-row">' +
          '<div class="field"><label for="lGender">Gender</label>' +
            '<select class="select" id="lGender" name="gender">' +
              S.GENDERS.map(function (g) { return '<option value="' + g + '"' + (pet.gender === g ? " selected" : "") + ">" + g + "</option>"; }).join("") +
            "</select></div>" +
          '<div class="field"><label for="lSize">Size</label>' +
            '<select class="select" id="lSize" name="size">' +
              S.SIZES.map(function (s) { return '<option value="' + s + '"' + (pet.size === s ? " selected" : "") + ">" + s + "</option>"; }).join("") +
            "</select></div>" +
        "</div>" +
        '<div class="field"><span class="field-label">Photo</span>' +
          '<div class="image-picker" data-role="image-picker">' +
            imageChoices.map(function (c, i) {
              var selected = pet.image ? pet.image === c.value : i === 0;
              return '<button type="button" data-action="pick-image" data-value="' + esc(c.value) + '" ' +
                'class="pick-image' + (selected ? " is-selected" : "") + '" ' +
                'aria-label="Use a photo of a ' + esc(c.label) + '" aria-pressed="' + (selected ? "true" : "false") + '">' +
                '<img src="' + c.value + '" alt="" />' +
              "</button>";
            }).join("") +
          "</div></div>" +
        '<div class="field"><label for="lDescription">Their story <span class="hint">at least 30 characters</span></label>' +
          '<textarea class="textarea" id="lDescription" name="description" placeholder="Temperament, routine, what kind of home suits them…" required>' + esc(pet.description || "") + "</textarea></div>" +
        '<div class="field"><span class="field-label">Good with / care</span>' +
          '<div style="display:flex;flex-wrap:wrap;gap:14px">' +
            ["vaccinated", "neutered", "houseTrained", "goodWithKids", "goodWithPets"].map(function (k) {
              var labels = { vaccinated: "Vaccinated", neutered: "Neutered", houseTrained: "House trained", goodWithKids: "Good with kids", goodWithPets: "Good with pets" };
              return '<label class="checkbox" style="font-size:0.86rem"><input type="checkbox" name="' + k + '"' + (pet[k] ? " checked" : "") + " /><span>" + labels[k] + "</span></label>";
            }).join("") +
          "</div></div>" +
        '<div class="form-error" data-role="form-error" hidden>' + I("alert") + "<span></span></div>" +
      "</form>";

    var foot =
      '<button class="btn btn--ghost" type="button" data-action="close-modal">Cancel</button>' +
      '<button class="btn btn--primary" type="button" data-action="submit-listing">' + I(isEdit ? "check" : "plus") + (isEdit ? "Save changes" : "Publish listing") + "</button>";

    openModal(modalShell(
      isEdit ? "Edit " + pet.name : "List a pet for adoption",
      isEdit ? "Update the profile — changes go live immediately." : "Complete profiles get 3× more applications.",
      body, foot
    ), { label: "Pet listing", size: "lg" });
  }

  /* ---------------- forms ---------------- */
  function formValues(form) {
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = typeof v === "string" ? v : v; });
    form.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
      data[cb.name] = cb.checked;
    });
    return data;
  }

  function showFormError(container, message) {
    var box = container.querySelector('[data-role="form-error"]');
    if (!box) { toast(message, "error"); return; }
    box.hidden = false;
    var span = box.querySelector("span");
    if (span) span.textContent = message;
    else box.textContent = message;
  }

  function hideFormError(container) {
    var box = container.querySelector('[data-role="form-error"]');
    if (box) box.hidden = true;
  }

  /* ---------------- events ---------------- */
  document.addEventListener("click", function (e) {
    var target = e.target.closest("[data-action]");
    if (!target) return;
    var action = target.getAttribute("data-action");

    /* navigation helpers */
    if (action === "close-modal") { closeModal(); return; }

    if (action === "save-pet") {
      e.preventDefault();
      var user = S.currentUser();
      if (!user) {
        navigate("#/auth?next=" + encodeURIComponent(location.hash.slice(1)));
        toast("Sign in to save pets to your shortlist.", "error");
        return;
      }
      var petId = target.getAttribute("data-pet");
      var nowSaved = S.toggleSaved(user.id, petId);
      toast(nowSaved ? "Saved to your shortlist." : "Removed from your shortlist.");
      render();
      return;
    }

    if (action === "filter" || action === "toggle-filter") {
      if (window.innerWidth <= 940) keepFilterPanelOpen = true;
    }

    if (action === "filter") {
      e.preventDefault();
      var key = target.getAttribute("data-key");
      var value = target.getAttribute("data-value");
      var route = parseHash();
      var q = route.query;
      if (value === "All" || value === "") delete q[key];
      else q[key] = value;
      q.page = "";
      delete q.page;
      var qs = Object.keys(q).filter(function (k) { return q[k]; }).map(function (k) {
        return encodeURIComponent(k) + "=" + encodeURIComponent(q[k]);
      }).join("&");
      navigate("#/pets" + (qs ? "?" + qs : ""));
      return;
    }

    if (action === "toggle-filter") {
      e.preventDefault();
      var tkey = target.getAttribute("data-key");
      var r = parseHash();
      var qq = r.query;
      if (qq[tkey] === "1") delete qq[tkey];
      else qq[tkey] = "1";
      var s2 = Object.keys(qq).filter(function (k) { return qq[k]; }).map(function (k) {
        return encodeURIComponent(k) + "=" + encodeURIComponent(qq[k]);
      }).join("&");
      navigate("#/pets" + (s2 ? "?" + s2 : ""));
      return;
    }

    if (action === "clear-filters") {
      e.preventDefault();
      navigate("#/pets");
      return;
    }

    if (action === "toggle-filters-mobile") {
      var panel = document.querySelector(".filter-panel");
      if (panel) {
        panel.dataset.open = panel.dataset.open === "1" ? "0" : "1";
        if (window.__applyFilterPanel) window.__applyFilterPanel();
        target.innerHTML = I("filter") + (panel.dataset.open === "1" ? "Hide filters" : "Filters");
      }
      return;
    }

    if (action === "close-filters") {
      var p2 = document.querySelector(".filter-panel");
      if (p2 && window.innerWidth <= 940) {
        p2.dataset.open = "0";
        if (window.__applyFilterPanel) window.__applyFilterPanel();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (action === "auth-tab") {
      var mode = target.getAttribute("data-mode");
      var next = document.getElementById("authNext");
      var n = next ? next.value : "";
      navigate("#/auth?mode=" + mode + (n ? "&next=" + encodeURIComponent(n) : ""));
      return;
    }

    if (action === "demo-login") {
      var email = target.getAttribute("data-email");
      var password = target.getAttribute("data-password");
      var res = S.login(email, password);
      if (res.ok) {
        var nn = document.getElementById("authNext");
        var dest = nn && nn.value ? nn.value : "#/dashboard/overview";
        toast("Welcome back, " + res.user.name.split(" ")[0] + "!");
        navigate(dest);
      } else {
        toast(res.error, "error");
      }
      return;
    }

    if (action === "logout") {
      S.logout();
      toast("Signed out. See you soon!");
      navigate("#/");
      return;
    }

    if (action === "open-apply") {
      openApplyModal(target.getAttribute("data-pet"));
      return;
    }

    if (action === "submit-apply") {
      var formEl = modalRoot.querySelector('[data-role="apply-form"]');
      if (!formEl) return;
      var pId = formEl.getAttribute("data-pet");
      var v = formValues(formEl);
      var u = S.currentUser();
      hideFormError(formEl);
      var reasonErr = formEl.querySelector('[data-role="reason-error"]');
      if (reasonErr) reasonErr.hidden = true;

      if (v.home.trim().length < 4) {
        showFormError(formEl, "Tell us where the pet will live.");
        return;
      }
      if (v.reason.trim().length < 40) {
        if (reasonErr) reasonErr.hidden = false;
        formEl.querySelector('[name="reason"]').classList.add("has-error");
        return;
      }
      if (!v.agree) {
        showFormError(formEl, "Please confirm you can care for this pet long-term.");
        return;
      }
      var out = S.submitApplication({
        petId: pId, home: v.home, occupation: v.occupation,
        household: v.household, experience: v.experience,
        reason: v.reason, agree: v.agree
      }, u.id);
      if (!out.ok) { showFormError(formEl, out.error); return; }
      closeModal();
      toast("Application sent! Track its progress in your dashboard.");
      navigate("#/dashboard/applications");
      return;
    }

    if (action === "open-listing") {
      if (!S.currentUser()) {
        navigate("#/auth?next=" + encodeURIComponent("#/dashboard/listings"));
        toast("Sign in to list a pet.", "error");
        return;
      }
      openListingModal();
      return;
    }

    if (action === "edit-listing") {
      openListingModal(target.getAttribute("data-pet"));
      return;
    }

    if (action === "pick-image") {
      var wrap = target.closest('[data-role="image-picker"]');
      if (!wrap) return;
      wrap.querySelectorAll("[data-action='pick-image']").forEach(function (b) {
        b.classList.remove("is-selected");
        b.setAttribute("aria-pressed", "false");
      });
      target.classList.add("is-selected");
      target.setAttribute("aria-pressed", "true");
      return;
    }

    if (action === "submit-listing") {
      var lf = modalRoot.querySelector('[data-role="listing-form"]');
      if (!lf) return;
      var vals = formValues(lf);
      var selected = lf.querySelector("[data-action='pick-image'].is-selected");
      vals.image = selected ? selected.getAttribute("data-value") : "";
      hideFormError(lf);
      var editId = lf.getAttribute("data-pet");
      var userNow = S.currentUser();
      if (!userNow) return;

      if (editId) {
        var patch = {
          name: vals.name, species: vals.species, breed: vals.breed, city: vals.city,
          ageYears: Number(vals.ageYears) || 0, ageMonths: Number(vals.ageMonths) || 0,
          gender: vals.gender, size: vals.size, description: vals.description,
          vaccinated: !!vals.vaccinated, neutered: !!vals.neutered,
          houseTrained: !!vals.houseTrained, goodWithKids: !!vals.goodWithKids,
          goodWithPets: !!vals.goodWithPets
        };
        if (vals.image) patch.image = vals.image;
        if (!patch.name || !patch.name.trim()) { showFormError(lf, "Give your pet a name."); return; }
        if (!patch.description || patch.description.trim().length < 30) { showFormError(lf, "Please write at least 30 characters about them."); return; }
        S.updatePet(editId, patch);
        closeModal();
        toast("Listing updated.");
        render();
        return;
      }

      var created = S.addPet(vals, userNow.id);
      if (!created.ok) { showFormError(lf, created.error); return; }
      closeModal();
      toast(created.pet.name + " is now listed — good luck finding their family!");
      navigate("#/pets/" + created.pet.id);
      return;
    }

    if (action === "delete-listing") {
      var delId = target.getAttribute("data-pet");
      var delPet = S.petById(delId);
      confirmModal(
        "Delete listing?",
        "This removes " + (delPet ? delPet.name : "this pet") + " and every application attached to them. This cannot be undone.",
        "Delete listing",
        function () {
          S.deletePet(delId);
          closeModal();
          toast("Listing deleted.");
          render();
        }
      );
      return;
    }

    if (action === "delete-user") {
      var uid = target.getAttribute("data-user");
      var uu = S.userById(uid);
      confirmModal(
        "Remove this member?",
        "This removes " + (uu ? uu.name : "this account") + " and their applications from PawHaven.",
        "Remove member",
        function () {
          var out2 = S.deleteUser(uid);
          closeModal();
          if (out2.ok) { toast("Member removed."); render(); }
          else toast(out2.error, "error");
        }
      );
      return;
    }

    if (action === "toggle-app") {
      var item = target.closest(".app-item");
      if (!item) return;
      var isOpen = item.classList.toggle("is-open");
      target.setAttribute("aria-expanded", isOpen ? "true" : "false");
      return;
    }

    if (action === "app-approve") {
      var aId = target.getAttribute("data-app");
      S.setApplicationStatus(aId, "Approved", "Congratulations! The shelter approved this application. We will message you to arrange a meet-and-greet.");
      toast("Application approved. The adopter has been notified.");
      render();
      return;
    }

    if (action === "app-reject") {
      var rId = target.getAttribute("data-app");
      confirmModal(
        "Decline this application?",
        "The applicant will see a note explaining the decision. Kindness goes a long way here.",
        "Decline application",
        function () {
          var note = window.__confirmNote;
          window.__confirmNote = "";
          S.setApplicationStatus(
            rId, "Rejected",
            note || "The shelter felt this was not the right match right now. You are welcome to apply for other pets.",
            "admin"
          );
          closeModal();
          toast("Application declined.");
          render();
        },
        true
      );
      return;
    }

    if (action === "app-review") {
      S.setApplicationStatus(target.getAttribute("data-app"), "In review", "Shelter is reviewing your details.");
      toast("Marked as in review.");
      render();
      return;
    }

    if (action === "app-complete") {
      var cId = target.getAttribute("data-app");
      S.completeAdoption(cId, "Adoption completed — went home with their new family 🎉");
      toast("Adoption recorded. Congratulations all round!");
      render();
      return;
    }

    if (action === "withdraw-app") {
      var wId = target.getAttribute("data-app");
      confirmModal(
        "Withdraw this application?",
        "You can always apply again later, but the shelter will be notified.",
        "Withdraw",
        function () {
          S.setApplicationStatus(wId, "Withdrawn", "Withdrawn by the adopter.", "applicant");
          closeModal();
          toast("Application withdrawn.");
          render();
        }
      );
      return;
    }

    if (action === "app-filter") {
      var val = target.getAttribute("data-value");
      var r3 = parseHash();
      navigate("#/dashboard/applications" + (val === "All" ? "" : "?status=" + encodeURIComponent(val)));
      return;
    }

    if (action === "save-rules") {
      var limitEl = document.getElementById("setLimit");
      var winEl = document.getElementById("setWindow");
      var auto = document.getElementById("setAutoApprove");
      var guest = document.getElementById("setGuest");
      S.updateSettings({
        maxListingsPerUser: Math.max(1, Number(limitEl && limitEl.value) || 10),
        responseWindowHours: Math.max(1, Number(winEl && winEl.value) || 48),
        autoApproveListings: !!(auto && auto.checked),
        allowGuestBrowsing: !!(guest && guest.checked)
      });
      toast("Adoption rules updated.");
      render();
      return;
    }

    if (action === "handle-inquiry") {
      var iid = target.getAttribute("data-id");
      S.inquiries().forEach(function (q) { if (q.id === iid) q.handled = true; });
      S.save();
      toast("Marked as handled.");
      render();
      return;
    }

    if (action === "open-inquiry") {
      openInquiryModal();
      return;
    }

    if (action === "submit-inquiry") {
      var ifm = modalRoot.querySelector('[data-role="inquiry-form"]');
      if (!ifm) return;
      var iv = formValues(ifm);
      hideFormError(ifm);
      var ires = S.addInquiry(iv);
      if (!ires.ok) { showFormError(ifm, ires.error); return; }
      closeModal();
      toast("Thanks! We will reply as soon as we can.");
      return;
    }

    if (action === "reset-demo") {
      confirmModal(
        "Reset demo data?",
        "Every listing, application and account returns to its starting state. Your saved pets will be cleared too.",
        "Reset everything",
        function () {
          S.reset();
          closeModal();
          toast("Demo data restored.");
          navigate("#/");
          render();
        }
      );
      return;
    }
  });

  /* ---------------- submit handlers (forms) ---------------- */
  document.addEventListener("submit", function (e) {
    var form = e.target;
    var role = form.getAttribute("data-role");

    if (role === "hero-search") {
      e.preventDefault();
      var fd = new FormData(form);
      var params = [];
      var sp = fd.get("species");
      var city = fd.get("city");
      if (sp && sp !== "All") params.push("species=" + encodeURIComponent(sp));
      if (city && city !== "All") params.push("city=" + encodeURIComponent(city));
      navigate("#/pets" + (params.length ? "?" + params.join("&") : ""));
      return;
    }

    if (role === "login-form") {
      e.preventDefault();
      var f = e.target;
      var data = {};
      new FormData(f).forEach(function (v, k) { data[k] = v; });
      var res = S.login(data.email, data.password);
      if (!res.ok) { showFormError(f, res.error); return; }
      var nextEl = document.getElementById("authNext");
      var dest = nextEl && nextEl.value ? nextEl.value : "#/dashboard/overview";
      toast("Signed in. Welcome back, " + res.user.name.split(" ")[0] + "!");
      navigate(dest);
      return;
    }

    if (role === "register-form") {
      e.preventDefault();
      var rf = e.target;
      var rd = formValues(rf);
      if (!rd.terms) { showFormError(rf, "Please accept the adoption guidelines to continue."); return; }
      var rr = S.register({ name: rd.name, email: rd.email, password: rd.password, city: rd.city });
      if (!rr.ok) { showFormError(rf, rr.error); return; }
      var nx = document.getElementById("authNext");
      var d2 = nx && nx.value ? nx.value : "#/dashboard/overview";
      toast("Account created. Welcome to PawHaven, " + rr.user.name.split(" ")[0] + "!");
      navigate(d2);
      return;
    }

    if (role === "profile-form") {
      e.preventDefault();
      var pf = e.target;
      var pdata = formValues(pf);
      var cu = S.currentUser();
      if (!cu) return;
      var patch = { name: pdata.name, email: pdata.email, city: pdata.city, phone: pdata.phone };
      if (pdata.password) {
        if (pdata.password.length < 6) { showFormError(pf, "New password needs at least 6 characters."); return; }
        patch.password = pdata.password;
      }
      var pr = S.updateProfile(cu.id, patch);
      if (!pr.ok) { showFormError(pf, pr.error); return; }
      toast("Profile updated.");
      render();
      return;
    }

    if (role === "settings-form") {
      e.preventDefault();
      var sf = e.target;
      var sv = formValues(sf);
      if (!sv.platformName || !sv.platformName.trim()) { showFormError(sf, "Platform name cannot be empty."); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sv.contactEmail || "")) { showFormError(sf, "Enter a valid contact email."); return; }
      S.updateSettings({
        platformName: sv.platformName.trim(),
        contactEmail: sv.contactEmail.trim(),
        supportPhone: (sv.supportPhone || "").trim()
      });
      toast("Settings saved.");
      render();
      navigate("#/dashboard/settings");
      return;
    }

    if (role === "message-form") {
      e.preventDefault();
      var mf = e.target;
      var appId = mf.getAttribute("data-app");
      var input = mf.querySelector('[name="body"]');
      var user = S.currentUser();
      if (!input || !input.value.trim()) return;
      var isShelterSide = user.role === "admin";
      S.sendMessage(appId, isShelterSide ? "shelter" : "adopter", input.value);
      input.value = "";
      // reopen the same row after re-render
      var openedId = appId;
      render();
      var row = document.querySelector('[data-app-item="' + openedId + '"]');
      if (row) {
        row.classList.add("is-open");
        var btn = row.querySelector(".app-summary");
        if (btn) btn.setAttribute("aria-expanded", "true");
        if (row.scrollIntoView) row.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      toast("Message sent.");
      return;
    }
  });

  /* ---------------- input handlers ---------------- */
  var searchTimer = null;
  document.addEventListener("input", function (e) {
    var el = e.target;

    if (el.getAttribute("data-role") === "search") {
      clearTimeout(searchTimer);
      var val = el.value;
      searchTimer = setTimeout(function () {
        var r = parseHash();
        var q = r.query;
        if (val.trim()) q.q = val.trim();
        else delete q.q;
        var qs = Object.keys(q).filter(function (k) { return q[k]; }).map(function (k) {
          return encodeURIComponent(k) + "=" + encodeURIComponent(q[k]);
        }).join("&");
        navigate("#/pets" + (qs ? "?" + qs : ""));
        // restore focus to the search box after re-render
        setTimeout(function () {
          var box = document.querySelector('[data-role="search"]');
          if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
        }, 20);
      }, 380);
    }

    if (el.getAttribute("data-role") === "admin-pet-search") {
      var term = el.value.trim().toLowerCase();
      document.querySelectorAll("#adminPetRows tr").forEach(function (tr) {
        var hay = tr.getAttribute("data-pet-search") || "";
        tr.style.display = !term || hay.indexOf(term) !== -1 ? "" : "none";
      });
    }
  });

  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el.getAttribute("data-role") === "filter-select") {
      var key = el.getAttribute("data-key");
      var val = el.value;
      var r = parseHash();
      var q = r.query;
      if (key === "sort" && val === "adopted") {
        q.status = "Adopted";
        delete q.sort;
      } else if (key === "sort" && r.query.status === "Adopted") {
        delete q.status;
        if (val && val !== "newest") q.sort = val; else delete q.sort;
      } else if (!val || val === "All") delete q[key];
      else q[key] = val;
      var qs = Object.keys(q).filter(function (k) { return q[k]; }).map(function (k) {
        return encodeURIComponent(k) + "=" + encodeURIComponent(q[k]);
      }).join("&");
      var base = key === "sort" ? "#/pets" : "#/pets";
      navigate(base + (qs ? "?" + qs : ""));
    }
  });

  /* ---------------- keyboard + misc ---------------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (modalRoot.innerHTML) closeModal();
      else if (header.classList.contains("nav-open")) {
        header.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    }
    if (e.key === "Enter" && e.target.getAttribute && e.target.getAttribute("data-role") === "search") {
      e.preventDefault();
    }
  });

  navToggle.addEventListener("click", function () {
    var open = header.classList.toggle("nav-open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  document.addEventListener("click", function (e) {
    var link = e.target.closest("a[href^='#/']");
    if (!link) return;
    var href = link.getAttribute("href");
    if (href.indexOf("#/pets") !== 0) keepFilterPanelOpen = false;
  }, true);

  document.getElementById("mainNav").addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      header.classList.remove("nav-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });

  window.addEventListener("scroll", function () {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }, { passive: true });

  window.addEventListener("resize", function () {
    if (window.__applyFilterPanel) window.__applyFilterPanel();
  });

  window.addEventListener("hashchange", render);

  /* ---------------- confirm modal ---------------- */
  function confirmModal(title, message, confirmLabel, onConfirm, withInput) {
    var body = "<p style='color:var(--ink-soft);font-size:0.94rem'>" + esc(message) + "</p>" +
      (withInput
        ? '<div class="field" style="margin-top:16px"><label for="declineNote">Note to applicant <span class="hint">optional</span></label>' +
          '<textarea class="textarea" id="declineNote" placeholder="e.g. A calmer, adult-only home would suit them better." style="min-height:80px"></textarea></div>'
        : "");
    var foot =
      '<button class="btn btn--ghost" type="button" data-action="close-modal">Cancel</button>' +
      '<button class="btn btn--danger" type="button" data-role="confirm-yes">' + esc(confirmLabel) + "</button>";
    openModal(modalShell(title, "", body, foot, { size: "sm" }), { size: "sm", label: title });
    var btn = modalRoot.querySelector('[data-role="confirm-yes"]');
    btn.addEventListener("click", function () {
      var note = modalRoot.querySelector("#declineNote");
      if (note && note.value.trim()) {
        // handled by caller through Store directly when needed
        window.__confirmNote = note.value.trim();
      }
      onConfirm();
    });
  }

  /* ---------------- inquiry modal ---------------- */
  function openInquiryModal() {
    var body =
      '<form data-role="inquiry-form" novalidate>' +
        '<div class="field-row">' +
          '<div class="field"><label for="qName">Your name</label><input class="input" id="qName" name="name" required /></div>' +
          '<div class="field"><label for="qEmail">Email</label><input class="input" id="qEmail" name="email" type="email" required /></div>' +
        "</div>" +
        '<div class="field"><label for="qSubject">Topic</label>' +
          '<select class="select" id="qSubject" name="subject">' +
            '<option>General enquiry</option><option>Adopting</option><option>Listing a pet</option>' +
            '<option>Volunteering</option><option>Donations</option>' +
          "</select></div>" +
        '<div class="field"><label for="qBody">Message</label><textarea class="textarea" id="qBody" name="body" placeholder="How can we help?" required></textarea></div>' +
        '<div class="form-error" data-role="form-error" hidden>' + I("alert") + "<span></span></div>" +
      "</form>";
    var foot =
      '<button class="btn btn--ghost" type="button" data-action="close-modal">Cancel</button>' +
      '<button class="btn btn--primary" type="button" data-action="submit-inquiry">' + I("send") + "Send message</button>";
    openModal(modalShell("Send an enquiry", "We read every message and usually reply within two working days.", body, foot), { label: "Enquiry" });
  }

  /* ---------------- boot ---------------- */
  S.load();
  if (!location.hash) location.hash = "#/";
  render();
})();
