/* =========================================================
   PawHaven — data layer
   Persists to localStorage so demo data survives a refresh.
   All domain rules live here so views stay presentational.
   ========================================================= */
(function () {
  "use strict";

  var STORAGE_KEY = "pawhaven.v1";
  var SESSION_KEY = "pawhaven.session.v1";

  var SPECIES = ["Dog", "Cat", "Rabbit", "Bird"];
  var SIZES = ["Small", "Medium", "Large"];
  var GENDERS = ["Male", "Female"];
  var AGE_GROUPS = ["Baby", "Young", "Adult", "Senior"];
  var LISTING_STATUSES = ["Available", "Pending", "Adopted", "Draft"];
  var APP_STATUSES = ["New", "In review", "Approved", "Rejected", "Withdrawn"];

  var SPECIES_ICON = { Dog: "dog", Cat: "cat", Rabbit: "rabbit", Bird: "bird" };
  var SPECIES_IMAGE = {
    Dog: "assets/images/pets/bruno.jpg",
    Cat: "assets/images/pets/simba.jpg",
    Rabbit: "assets/images/pets/thumper.jpg",
    Bird: "assets/images/pets/luna.jpg"
  };

  /* ---------------- helpers ---------------- */
  function uid(prefix) {
    return (prefix || "id") + "-" + Math.random().toString(36).slice(2, 9);
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function daysAgoISO(days) {
    var d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
  }

  function fmtDate(iso) {
    if (!iso) return "—";
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function fmtRelative(iso) {
    if (!iso) return "—";
    var then = new Date(iso + "T00:00:00").getTime();
    var diff = Math.round((Date.now() - then) / 86400000);
    if (isNaN(diff)) return "—";
    if (diff <= 0) return "Today";
    if (diff === 1) return "Yesterday";
    if (diff < 7) return diff + " days ago";
    if (diff < 30) return Math.floor(diff / 7) + " week" + (diff >= 14 ? "s" : "") + " ago";
    return Math.floor(diff / 30) + " month" + (diff >= 60 ? "s" : "") + " ago";
  }

  function ageLabel(pet) {
    if (!pet || !pet.ageYears) return "Age unknown";
    var y = Number(pet.ageYears);
    var m = Number(pet.ageMonths || 0);
    if (y === 0) return m + (m === 1 ? " month old" : " months old");
    if (m) return y + (y === 1 ? " yr " : " yrs ") + m + " mo";
    return y + (y === 1 ? " year old" : " years old");
  }

  function ageGroupOf(pet) {
    var total = Number(pet.ageYears || 0) * 12 + Number(pet.ageMonths || 0);
    if (total < 12) return "Baby";
    if (total < 36) return "Young";
    if (total < 96) return "Adult";
    return "Senior";
  }

  function petInitials(name) {
    return (name || "?")
      .split(/\s+/)
      .slice(0, 2)
      .map(function (w) { return w.charAt(0).toUpperCase(); })
      .join("");
  }

  function slugify(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  /* ---------------- seed ---------------- */
  function seed() {
    var users = [
      {
        id: "u-admin", name: "Admin Desk", email: "admin@pawhaven.in", password: "admin123",
        role: "admin", createdAt: daysAgoISO(400), city: "Greater Noida", phone: "+91 98100 11111"
      },
      {
        id: "u-ravi", name: "Ravi Kumar", email: "ravi@example.com", password: "user123",
        role: "user", createdAt: daysAgoISO(120), city: "Greater Noida", phone: "+91 98100 22222"
      },
      {
        id: "u-ananya", name: "Ananya Sharma", email: "ananya@example.com", password: "user123",
        role: "user", createdAt: daysAgoISO(96), city: "Delhi", phone: "+91 98100 33333"
      },
      {
        id: "u-imran", name: "Imran Qureshi", email: "imran@example.com", password: "user123",
        role: "user", createdAt: daysAgoISO(74), city: "Noida", phone: "+91 98100 44444"
      },
      {
        id: "u-sneha", name: "Sneha Patil", email: "sneha@example.com", password: "user123",
        role: "user", createdAt: daysAgoISO(52), city: "Ghaziabad", phone: "+91 98100 55555"
      },
      {
        id: "u-meera", name: "Meera Nair", email: "meera@example.com", password: "user123",
        role: "user", createdAt: daysAgoISO(31), city: "Greater Noida", phone: "+91 98100 66666"
      }
    ];

    var pets = [
      {
        id: "p-bruno", name: "Bruno", species: "Dog", breed: "Labrador Retriever",
        ageYears: 2, ageMonths: 0, gender: "Male", size: "Large",
        city: "Greater Noida", listedBy: "u-admin",
        status: "Available", image: "assets/images/pets/bruno.jpg", listedOn: daysAgoISO(24),
        vaccinated: true, neutered: true, houseTrained: true,
        goodWithKids: true, goodWithPets: true,
        description:
          "Bruno is a sunshine-with-a-tail kind of dog. He was rescued from a construction site as a puppy and has been living with our shelter family ever since. He greets every visitor at the gate, knows sit and paw, and will happily fetch until your arm gives out — not his. He is looking for an active family who can give him long morning walks and a soft spot on the floor near the sofa.",
        highlights: ["Knows sit & paw", "Great on leash", "Loves water"],
        shelter: "Haven House Noida", contact: "hello@pawhaven.in"
      },
      {
        id: "p-whiskers", name: "Whiskers", species: "Cat", breed: "Persian",
        ageYears: 1, ageMonths: 4, gender: "Female", size: "Small",
        city: "Delhi", listedBy: "u-ananya",
        status: "Available", image: "assets/images/pets/whiskers.jpg", listedOn: daysAgoISO(18),
        vaccinated: true, neutered: true, houseTrained: true,
        goodWithKids: true, goodWithPets: false,
        description:
          "Whiskers is a cloud that decided to become a cat. Calm, affectionate and spectacularly unbothered, she spends her days rotating between sunny windowsills. She is gentle with children and needs a daily brush — which she considers a spa appointment. Best suited to a quiet home where she can be the only feline royalty.",
        highlights: ["Loves being brushed", "Lap cat", "Quiet household"],
        shelter: "Ananya's Foster Home", contact: "ananya@example.com"
      },
      {
        id: "p-simba", name: "Simba", species: "Cat", breed: "Indie Longhair",
        ageYears: 3, ageMonths: 0, gender: "Male", size: "Small",
        city: "Greater Noida", listedBy: "u-ravi",
        status: "Available", image: "assets/images/pets/simba.jpg", listedOn: daysAgoISO(12),
        vaccinated: true, neutered: true, houseTrained: true,
        goodWithKids: true, goodWithPets: true,
        description:
          "Simba runs this household and he knows it. He talks back a little, follows you room to room, and insists on supervising every meal prep. He has lived with a dog before and handled it with dignity. We are relocating abroad and cannot take him with us, so we are looking for someone who will spoil him exactly as much as we do.",
        highlights: ["Very social", "Talks a lot", "Dog-friendly"],
        shelter: "Ravi Kumar", contact: "ravi@example.com"
      },
      {
        id: "p-coco", name: "Coco", species: "Dog", breed: "Beagle",
        ageYears: 0, ageMonths: 7, gender: "Female", size: "Medium",
        city: "Noida", listedBy: "u-admin",
        status: "Available", image: "assets/images/pets/coco.jpg", listedOn: daysAgoISO(9),
        vaccinated: true, neutered: false, houseTrained: false,
        goodWithKids: true, goodWithPets: true,
        description:
          "Coco is seven months of pure, unbothered joy. Her nose is her GPS and every walk is a new adventure. She is still learning not to chew slippers, so expect a playful puppy who needs gentle training and plenty of patience. She sleeps in a perfect little curl and snores like a tiny tractor.",
        highlights: ["Playful puppy", "Needs training", "Nose-led explorer"],
        shelter: "Second Chance Shelter", contact: "hello@pawhaven.in"
      },
      {
        id: "p-thumper", name: "Thumper", species: "Rabbit", breed: "Holland Lop",
        ageYears: 1, ageMonths: 1, gender: "Male", size: "Small",
        city: "Ghaziabad", listedBy: "u-sneha",
        status: "Available", image: "assets/images/pets/thumper.jpg", listedOn: daysAgoISO(7),
        vaccinated: false, neutered: false, houseTrained: true,
        goodWithKids: true, goodWithPets: false,
        description:
          "Thumper is a quiet, tidy little gentleman. He is litter-trained, loves fresh coriander, and does a full 180-degree hop when he hears the hay packet rattle. Rabbits need more space than people think, so he would love a room or a large pen with room to binky, plus someone patient to earn his trust.",
        highlights: ["Litter trained", "Very tidy", "Loves coriander"],
        shelter: "Sneha Patil", contact: "sneha@example.com"
      },
      {
        id: "p-max", name: "Max", species: "Dog", breed: "Black Labrador",
        ageYears: 4, ageMonths: 0, gender: "Male", size: "Large",
        city: "Greater Noida", listedBy: "u-admin",
        status: "Pending", image: "assets/images/pets/max.jpg", listedOn: daysAgoISO(31),
        vaccinated: true, neutered: true, houseTrained: true,
        goodWithKids: true, goodWithPets: true,
        description:
          "Max was surrendered when his family moved cities. He is a calm, old-soul Labrador who will bring you his bowl at exactly 7 pm (and 7 am). He walks beautifully on leash, is unfailingly polite to strangers, and would suit a family with a garden or a daily walking routine.",
        highlights: ["Very calm", "Routine-lover", "Gentle giant"],
        shelter: "Haven House Noida", contact: "hello@pawhaven.in"
      },
      {
        id: "p-luna", name: "Luna", species: "Cat", breed: "Domestic Shorthair",
        ageYears: 2, ageMonths: 2, gender: "Female", size: "Small",
        city: "Delhi", listedBy: "u-meera",
        status: "Available", image: "assets/images/pets/luna.jpg", listedOn: daysAgoISO(15),
        vaccinated: true, neutered: true, houseTrained: true,
        goodWithKids: false, goodWithPets: true,
        description:
          "Luna arrived at Meera's balcony one winter and refused to leave. She is independent but affectionate on her own schedule — expect a slow blink before she graces your lap. She is bonded to quiet corners, cardboard boxes and the sound of a can opener.",
        highlights: ["Independent", "Quiet home", "Indoor only"],
        shelter: "Meera Nair", contact: "meera@example.com"
      },
      {
        id: "p-rocky", name: "Rocky", species: "Dog", breed: "German Shepherd",
        ageYears: 5, ageMonths: 0, gender: "Male", size: "Large",
        city: "Noida", listedBy: "u-imran",
        status: "Adopted", image: "assets/images/pets/rocky.jpg", listedOn: daysAgoISO(60),
        vaccinated: true, neutered: true, houseTrained: true,
        goodWithKids: true, goodWithPets: false,
        description:
          "Rocky is a loyal, watchful boy who loves a job to do. He has been adopted by a family in Noida who wanted a companion for their morning runs. Listing kept for our adoption records.",
        highlights: ["Loyal", "Loves a job", "Happily rehomed"],
        shelter: "Second Chance Shelter", contact: "hello@pawhaven.in"
      },
      {
        id: "p-mochi", name: "Mochi", species: "Rabbit", breed: "Dutch",
        ageYears: 0, ageMonths: 4, gender: "Female", size: "Small",
        city: "Ghaziabad", listedBy: "u-sneha",
        status: "Available", image: "assets/images/pets/thumper.jpg", listedOn: daysAgoISO(4),
        vaccinated: false, neutered: false, houseTrained: false,
        goodWithKids: true, goodWithPets: true,
        description:
          "Mochi is a curious explorer with a permanently twitching nose. She is litter training well and enjoys shredding cardboard in a very focused, professional manner. She would love a companion home with space for a play pen.",
        highlights: ["Curious", "Chews cardboard", "Litter training"],
        shelter: "Sneha Patil", contact: "sneha@example.com"
      }
    ];

    var applications = [
      {
        id: "a-1", petId: "p-max", userId: "u-ananya", status: "Approved",
        submittedOn: daysAgoISO(22), decidedOn: daysAgoISO(19),
        home: "3BHK apartment with a balcony", occupation: "Software engineer",
        household: "2 adults + 1 child (8)", experience: "Grew up with Labradors",
        reason: "We lost our 12-year-old Lab last year and our garden feels too quiet. Max looks like the gentlest soul and we would love to give him a retirement full of walks.",
        timeline: [
          { label: "Application submitted", date: daysAgoISO(22), note: "Sent from PawHaven" },
          { label: "Reviewed by shelter", date: daysAgoISO(21), note: "Documents verified" },
          { label: "Home visit scheduled", date: daysAgoISO(20), note: "Video call completed" },
          { label: "Approved", date: daysAgoISO(19), note: "Meet-and-greet booked" },
          { label: "Awaiting pickup", date: "", note: "Owner to confirm handover date" }
        ]
      },
      {
        id: "a-2", petId: "p-coco", userId: "u-ravi", status: "In review",
        submittedOn: daysAgoISO(3), decidedOn: "",
        home: "Independent house, fenced courtyard", occupation: "Marketing lead",
        household: "2 adults", experience: "First-time dog parent",
        reason: "We have a fenced courtyard and both of us work from home. Coco's photo made my mother laugh for the first time this month — we would love to meet her.",
        timeline: [
          { label: "Application submitted", date: daysAgoISO(3), note: "Sent from PawHaven" },
          { label: "Reviewed by shelter", date: daysAgoISO(2), note: "Questions sent to applicant" },
          { label: "Meet-and-greet", date: "", note: "Not scheduled yet" },
          { label: "Decision", date: "", note: "" }
        ]
      },
      {
        id: "a-3", petId: "p-whiskers", userId: "u-imran", status: "New",
        submittedOn: daysAgoISO(1), decidedOn: "",
        home: "2BHK flat, quiet society", occupation: "Architect",
        household: "1 adult", experience: "Had cats for 15 years",
        reason: "I live alone and work from home. Whiskers seems like the calm company I am looking for, and I have previous experience with long-haired cats and daily grooming.",
        timeline: [
          { label: "Application submitted", date: daysAgoISO(1), note: "Sent from PawHaven" },
          { label: "Reviewed by shelter", date: "", note: "Pending review" }
        ]
      },
      {
        id: "a-4", petId: "p-rocky", userId: "u-ravi", status: "Approved",
        submittedOn: daysAgoISO(58), decidedOn: daysAgoISO(52),
        home: "Independent house with garden", occupation: "Teacher",
        household: "2 adults + 2 children", experience: "Experienced with large breeds",
        reason: "We are an active family and Rocky deserves space to run. Our previous dog was also a Shepherd, so we understand the breed.",
        timeline: [
          { label: "Application submitted", date: daysAgoISO(58), note: "Sent from PawHaven" },
          { label: "Home visit completed", date: daysAgoISO(56), note: "Shelter volunteer visited" },
          { label: "Approved", date: daysAgoISO(52), note: "Adoption finalised" },
          { label: "Adopted", date: daysAgoISO(50), note: "Rocky went home 🎉" }
        ]
      },
      {
        id: "a-5", petId: "p-thumper", userId: "u-meera", status: "Rejected",
        submittedOn: daysAgoISO(10), decidedOn: daysAgoISO(8),
        home: "Studio apartment", occupation: "Student",
        household: "1 adult", experience: "No rabbit experience",
        reason: "I would love a quiet companion for my study desk and have read a lot about Holland Lops.",
        timeline: [
          { label: "Application submitted", date: daysAgoISO(10), note: "Sent from PawHaven" },
          { label: "Reviewed by shelter", date: daysAgoISO(9), note: "Requested more detail on housing" },
          { label: "Not approved", date: daysAgoISO(8), note: "Listing needs a larger supervised space — encouraged to reapply after moving" }
        ],
        shelterNote: "Lovely applicant, but a studio without a pen is too small for a lop rabbit. Reapply after your move — we would be glad to revisit."
      }
    ];

    var messages = [
      { id: "m-1", applicationId: "a-1", from: "shelter", body: "Hi Ananya — Max did wonderfully at the meet-and-greet. Could you confirm a pickup date?", sentOn: daysAgoISO(19) },
      { id: "m-2", applicationId: "a-1", from: "adopter", body: "So happy to hear that! Any day after the 14th works for us — we have a crate and bed ready.", sentOn: daysAgoISO(18) },
      { id: "m-3", applicationId: "a-2", from: "shelter", body: "Thanks for applying for Coco. Could you share a photo of the fenced courtyard and confirm who walks her on weekdays?", sentOn: daysAgoISO(2) }
    ];

    return {
      users: users,
      pets: pets,
      applications: applications,
      messages: messages,
      saved: { "u-ravi": ["p-whiskers", "p-coco"] },
      settings: {
        platformName: "PawHaven",
        contactEmail: "hello@pawhaven.in",
        supportPhone: "+91 120 456 7890",
        autoApproveListings: true,
        allowGuestBrowsing: true,
        maxListingsPerUser: 10,
        responseWindowHours: 48
      },
      inquiry: [
        { id: "q-1", name: "Aarav Menon", email: "aarav@example.com", subject: "Volunteering", body: "I would like to volunteer at weekend adoption drives.", sentOn: daysAgoISO(5), handled: false },
        { id: "q-2", name: "Priya Bansal", email: "priya@example.com", subject: "Donation pickup", body: "Can you collect blankets and old toys from Sector 62?", sentOn: daysAgoISO(2), handled: false }
      ]
    };
  }

  /* ---------------- persistence ---------------- */
  var state = null;

  function load() {
    if (state) return state;
    var raw = null;
    try { raw = window.localStorage.getItem(STORAGE_KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.users && parsed.pets) {
          state = parsed;
          state.saved = state.saved || {};
          state.settings = state.settings || defaultSettings();
          state.inquiry = state.inquiry || [];
          state.messages = state.messages || [];
          state.applications = state.applications || [];
          return state;
        }
      } catch (e) { /* corrupt — reseed */ }
    }
    state = seed();
    save();
    return state;
  }

  function defaultSettings() {
    return {
      platformName: "PawHaven",
      contactEmail: "hello@pawhaven.in",
      supportPhone: "+91 120 456 7890",
      autoApproveListings: true,
      allowGuestBrowsing: true,
      maxListingsPerUser: 10,
      responseWindowHours: 48
    };
  }

  function settings() {
    var st = load();
    if (!st.settings) st.settings = defaultSettings();
    return st.settings;
  }

  function updateSettings(patch) {
    var cur = settings();
    Object.keys(patch).forEach(function (k) { cur[k] = patch[k]; });
    save();
    return cur;
  }

  function save() {
    if (!state) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* quota / private mode */ }
  }

  function reset() {
    state = seed();
    save();
    setSession(null);
  }

  /* ---------------- session ---------------- */
  function getSession() {
    try { return JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null"); }
    catch (e) { return null; }
  }
  function setSession(v) {
    try {
      if (v) window.localStorage.setItem(SESSION_KEY, JSON.stringify(v));
      else window.localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* ignore */ }
  }

  /* ---------------- lookups ---------------- */
  function users() { return load().users; }
  function pets() { return load().pets; }
  function applications() { return load().applications; }
  function messages() { return load().messages || (load().messages = []); }
  function inquiries() { return load().inquiry || (load().inquiry = []); }

  function userById(id) {
    return users().filter(function (u) { return u.id === id; })[0] || null;
  }
  function petById(id) {
    return pets().filter(function (p) { return p.id === id; })[0] || null;
  }
  function appsForPet(id) {
    return applications().filter(function (a) { return a.petId === id; });
  }
  function appsForUser(id) {
    return applications().filter(function (a) { return a.userId === id; });
  }
  function msgsForApp(id) {
    return messages().filter(function (m) { return m.applicationId === id; });
  }
  function savedFor(userId) {
    var s = load().saved || {};
    return s[userId] || [];
  }

  function isSaved(userId, petId) {
    return savedFor(userId).indexOf(petId) !== -1;
  }

  function toggleSaved(userId, petId) {
    var s = load().saved || (load().saved = {});
    var list = s[userId] || (s[userId] = []);
    var i = list.indexOf(petId);
    if (i === -1) list.push(petId);
    else list.splice(i, 1);
    save();
    return i === -1;
  }

  function activeApplicationFor(userId, petId) {
    return applications().filter(function (a) {
      return a.userId === userId && a.petId === petId &&
        (a.status === "New" || a.status === "In review" || a.status === "Approved");
    })[0] || null;
  }

  /* ---------------- auth ---------------- */
  function login(email, password) {
    var u = users().filter(function (x) {
      return x.email.toLowerCase() === String(email || "").trim().toLowerCase();
    })[0];
    if (!u || u.password !== password) return { ok: false, error: "That email and password don't match our records." };
    setSession({ userId: u.id, since: Date.now() });
    return { ok: true, user: u };
  }

  function register(payload) {
    var email = String(payload.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Please enter a valid email address." };
    if (!payload.name || payload.name.trim().length < 2) return { ok: false, error: "Please enter your full name." };
    if (!payload.password || payload.password.length < 6) return { ok: false, error: "Passwords need at least 6 characters." };
    if (users().some(function (u) { return u.email.toLowerCase() === email; })) {
      return { ok: false, error: "An account with this email already exists. Try logging in." };
    }
    var u = {
      id: uid("u"), name: payload.name.trim(), email: email,
      password: payload.password, role: "user",
      createdAt: todayISO(), city: payload.city || "", phone: payload.phone || ""
    };
    users().push(u);
    save();
    setSession({ userId: u.id, since: Date.now() });
    return { ok: true, user: u };
  }

  function logout() { setSession(null); }

  function currentUser() {
    var s = getSession();
    if (!s) return null;
    return userById(s.userId);
  }

  function updateProfile(userId, patch) {
    var u = userById(userId);
    if (!u) return { ok: false, error: "Account not found." };
    if (patch.email) {
      var email = patch.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Please enter a valid email address." };
      if (users().some(function (x) { return x.id !== userId && x.email.toLowerCase() === email; })) {
        return { ok: false, error: "That email is already in use." };
      }
      u.email = email;
    }
    if (patch.name && patch.name.trim().length >= 2) u.name = patch.name.trim();
    if (patch.password) u.password = patch.password;
    if (patch.city !== undefined) u.city = patch.city;
    if (patch.phone !== undefined) u.phone = patch.phone;
    save();
    return { ok: true, user: u };
  }

  /* ---------------- listings ---------------- */
  function addPet(payload, userId) {
    if (!payload.name || !payload.name.trim()) return { ok: false, error: "Give your pet a name." };
    if (!payload.species) return { ok: false, error: "Choose a species." };
    if (!payload.breed || !payload.breed.trim()) return { ok: false, error: "Add a breed or a short description of the mix." };
    if (!payload.description || payload.description.trim().length < 30) {
      return { ok: false, error: "Please write at least 30 characters so adopters can picture them." };
    }
    var owner = userById(userId);
    var mine = pets().filter(function (p) { return p.listedBy === userId; }).length;
    var limit = Number(settings().maxListingsPerUser) || 10;
    if (mine >= limit) {
      return { ok: false, error: "Your account has reached the limit of " + limit + " active listings. Remove one first." };
    }
    var pet = {
      id: uid("p"),
      name: payload.name.trim(),
      species: payload.species,
      breed: payload.breed.trim(),
      ageYears: Math.max(0, Number(payload.ageYears) || 0),
      ageMonths: Math.max(0, Math.min(11, Number(payload.ageMonths) || 0)),
      gender: payload.gender || "Female",
      size: payload.size || "Medium",
      city: payload.city || (owner && owner.city) || "Greater Noida",
      listedBy: userId,
      status: payload.status === "Draft" ? "Draft" : "Available",
      image: payload.image || SPECIES_IMAGE[payload.species] || SPECIES_IMAGE.Dog,
      listedOn: todayISO(),
      vaccinated: !!payload.vaccinated,
      neutered: !!payload.neutered,
      houseTrained: !!payload.houseTrained,
      goodWithKids: !!payload.goodWithKids,
      goodWithPets: !!payload.goodWithPets,
      description: payload.description.trim(),
      highlights: (payload.highlights || []).filter(Boolean),
      shelter: payload.shelter || (owner ? owner.name : "PawHaven"),
      contact: payload.contact || (owner ? owner.email : "hello@pawhaven.in")
    };
    pets().unshift(pet);
    save();
    return { ok: true, pet: pet };
  }

  function updatePet(id, patch) {
    var p = petById(id);
    if (!p) return { ok: false, error: "Listing not found." };
    Object.keys(patch).forEach(function (k) {
      if (patch[k] !== undefined) p[k] = patch[k];
    });
    save();
    return { ok: true, pet: p };
  }

  function deletePet(id) {
    var list = pets();
    var i = list.findIndex(function (p) { return p.id === id; });
    if (i === -1) return { ok: false, error: "Listing not found." };
    list.splice(i, 1);
    // remove related applications
    var apps = applications();
    for (var j = apps.length - 1; j >= 0; j--) {
      if (apps[j].petId === id) apps.splice(j, 1);
    }
    save();
    return { ok: true };
  }

  function deleteUser(id) {
    var list = users();
    var i = list.findIndex(function (u) { return u.id === id; });
    if (i === -1) return { ok: false, error: "User not found." };
    if (list[i].role === "admin") return { ok: false, error: "Admin accounts can't be removed here." };
    list.splice(i, 1);
    var apps = applications();
    for (var j = apps.length - 1; j >= 0; j--) if (apps[j].userId === id) apps.splice(j, 1);
    save();
    return { ok: true };
  }

  /* ---------------- applications ---------------- */
  function submitApplication(payload, userId) {
    var pet = petById(payload.petId);
    if (!pet) return { ok: false, error: "That pet is no longer listed." };
    if (pet.status !== "Available") return { ok: false, error: "This pet already has an adoption in progress." };
    if (activeApplicationFor(userId, pet.id)) return { ok: false, error: "You already have an open application for this pet." };
    if (!payload.reason || payload.reason.trim().length < 40) {
      return { ok: false, error: "Tell the shelter a little more (at least 40 characters) about why you're a good match." };
    }
    if (!payload.home || !payload.home.trim()) return { ok: false, error: "Let us know where the pet will live." };
    if (!payload.agree) return { ok: false, error: "Please confirm you can care for this pet long-term." };

    var app = {
      id: uid("a"),
      petId: pet.id,
      userId: userId,
      status: "New",
      submittedOn: todayISO(),
      decidedOn: "",
      home: payload.home.trim(),
      occupation: (payload.occupation || "").trim(),
      household: (payload.household || "").trim(),
      experience: (payload.experience || "").trim(),
      reason: payload.reason.trim(),
      timeline: [
        { label: "Application submitted", date: todayISO(), note: "Sent from PawHaven" },
        { label: "Reviewed by shelter", date: "", note: "Pending review" }
      ]
    };
    applications().unshift(app);
    pet.status = "Pending";
    save();
    return { ok: true, application: app };
  }

  function setApplicationStatus(id, status, note, actedBy) {
    var app = applications().filter(function (a) { return a.id === id; })[0];
    if (!app) return { ok: false, error: "Application not found." };
    var prevPetStatus = null;
    app.status = status;
    app.decidedOn = todayISO();
    if (note) app.shelterNote = note;
    if (status === "Rejected") app.timeline.push({ label: "Not approved", date: todayISO(), note: note || "Shelter chose another applicant" });
    if (status === "Approved") app.timeline.push({ label: "Approved", date: todayISO(), note: note || "Meet-and-greet to be scheduled" });
    if (status === "Withdrawn") app.timeline.push({ label: "Withdrawn by adopter", date: todayISO(), note: note || "" });
    if (status === "In review") app.timeline.push({ label: "Under review", date: todayISO(), note: note || "Shelter is reviewing details" });

    var pet = petById(app.petId);
    if (pet) {
      prevPetStatus = pet.status;
      if (status === "Approved") pet.status = "Pending";
      if (status === "Rejected" || status === "Withdrawn") {
        var stillOpen = applications().some(function (a) {
          return a.petId === pet.id && a.id !== app.id && (a.status === "New" || a.status === "In review" || a.status === "Approved");
        });
        pet.status = stillOpen ? "Pending" : "Available";
      }
    }
    save();
    return { ok: true, application: app, prevPetStatus: prevPetStatus };
  }

  function completeAdoption(appId, note) {
    var app = applications().filter(function (a) { return a.id === appId; })[0];
    if (!app) return { ok: false, error: "Application not found." };
    app.status = "Approved";
    app.decidedOn = app.decidedOn || todayISO();
    app.adoptedOn = todayISO();
    app.timeline.push({ label: "Adopted", date: todayISO(), note: note || "Went home with their new family 🎉" });
    var pet = petById(app.petId);
    if (pet) {
      pet.status = "Adopted";
      pet.adoptedBy = app.userId;
      pet.adoptedOn = todayISO();
    }
    save();
    return { ok: true, application: app };
  }

  function sendMessage(applicationId, from, body) {
    if (!body || !body.trim()) return { ok: false };
    var m = { id: uid("m"), applicationId: applicationId, from: from, body: body.trim(), sentOn: todayISO() };
    messages().push(m);
    save();
    return { ok: true, message: m };
  }

  function addInquiry(payload) {
    if (!payload.name || !payload.email || !payload.body) return { ok: false, error: "Please fill in your name, email and message." };
    inquiries().unshift({
      id: uid("q"), name: payload.name.trim(), email: payload.email.trim(),
      subject: payload.subject || "General enquiry", body: payload.body.trim(),
      sentOn: todayISO(), handled: false
    });
    save();
    return { ok: true };
  }

  /* ---------------- selectors / filters ---------------- */
  function browse(filters) {
    filters = filters || {};
    var q = (filters.q || "").trim().toLowerCase();
    return pets().filter(function (p) {
      if (p.status === "Draft") return false;
      if (filters.includeAdopted !== true && p.status === "Adopted" && filters.status !== "Adopted") {
        if (filters.status !== "All") return false;
      }
      if (filters.species && filters.species !== "All" && p.species !== filters.species) return false;
      if (filters.size && filters.size !== "All" && p.size !== filters.size) return false;
      if (filters.gender && filters.gender !== "All" && p.gender !== filters.gender) return false;
      if (filters.age && filters.age !== "All" && ageGroupOf(p) !== filters.age) return false;
      if (filters.city && filters.city !== "All" && p.city !== filters.city) return false;
      if (filters.status && filters.status !== "All" && p.status !== filters.status) return false;
      if (filters.goodWithKids && !p.goodWithKids) return false;
      if (filters.goodWithPets && !p.goodWithPets) return false;
      if (filters.vaccinated && !p.vaccinated) return false;
      if (q) {
        var hay = [p.name, p.breed, p.species, p.city, p.description, p.shelter].join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function sortPets(list, sort) {
    var copy = list.slice();
    if (sort === "age-asc") copy.sort(function (a, b) { return ageGroupOf(a).length - 1 - 0 || (a.ageYears * 12 + a.ageMonths) - (b.ageYears * 12 + b.ageMonths); });
    else if (sort === "age-desc") copy.sort(function (a, b) { return (b.ageYears * 12 + b.ageMonths) - (a.ageYears * 12 + a.ageMonths); });
    else if (sort === "name") copy.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else if (sort === "oldest") copy.sort(function (a, b) { return String(a.listedOn).localeCompare(String(b.listedOn)); });
    else copy.sort(function (a, b) { return String(b.listedOn).localeCompare(String(a.listedOn)); });
    return copy;
  }

  function cities() {
    var seen = {};
    pets().forEach(function (p) { if (p.city) seen[p.city] = true; });
    return Object.keys(seen).sort();
  }

  function stats() {
    var all = pets();
    var apps = applications();
    return {
      listings: all.filter(function (p) { return p.status !== "Draft"; }).length,
      available: all.filter(function (p) { return p.status === "Available"; }).length,
      pending: all.filter(function (p) { return p.status === "Pending"; }).length,
      adopted: all.filter(function (p) { return p.status === "Adopted"; }).length,
      applications: apps.length,
      newApplications: apps.filter(function (a) { return a.status === "New"; }).length,
      inReview: apps.filter(function (a) { return a.status === "In review"; }).length,
      approved: apps.filter(function (a) { return a.status === "Approved"; }).length,
      users: users().length,
      adopters: users().filter(function (u) { return u.role === "user"; }).length,
      enquiries: inquiries().filter(function (q) { return !q.handled; }).length
    };
  }

  window.Store = {
    SPECIES: SPECIES, SIZES: SIZES, GENDERS: GENDERS, AGE_GROUPS: AGE_GROUPS,
    LISTING_STATUSES: LISTING_STATUSES, APP_STATUSES: APP_STATUSES,
    SPECIES_ICON: SPECIES_ICON, SPECIES_IMAGE: SPECIES_IMAGE,
    uid: uid, todayISO: todayISO, daysAgoISO: daysAgoISO, fmtDate: fmtDate,
    fmtRelative: fmtRelative, ageLabel: ageLabel, ageGroupOf: ageGroupOf,
    petInitials: petInitials, slugify: slugify,
    load: load, save: save, reset: reset,
    users: users, pets: pets, applications: applications, messages: messages, inquiries: inquiries,
    userById: userById, petById: petById, appsForPet: appsForPet, appsForUser: appsForUser,
    msgsForApp: msgsForApp, savedFor: savedFor, isSaved: isSaved, toggleSaved: toggleSaved,
    activeApplicationFor: activeApplicationFor,
    login: login, register: register, logout: logout, currentUser: currentUser,
    updateProfile: updateProfile, addPet: addPet, updatePet: updatePet,
    deletePet: deletePet, deleteUser: deleteUser,
    submitApplication: submitApplication, setApplicationStatus: setApplicationStatus,
    completeAdoption: completeAdoption, sendMessage: sendMessage, addInquiry: addInquiry,
    browse: browse, sortPets: sortPets, cities: cities, stats: stats,
    settings: settings, updateSettings: updateSettings, defaultSettings: defaultSettings
  };
})();
