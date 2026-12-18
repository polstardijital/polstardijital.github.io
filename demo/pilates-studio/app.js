(function () {
  "use strict";

  var data = window.STUDIO_DATA;
  if (!data) return;

  function setTextByPath(root, path, value) {
    var els = root.querySelectorAll('[data-bind="' + path + '"]');
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = value;
    }
  }

  setTextByPath(document, "brand", data.brand);
  setTextByPath(document, "subtitle", data.subtitle);
  setTextByPath(document, "district", data.district);
  setTextByPath(document, "hours", data.hours);
  setTextByPath(document, "email", data.email);
  setTextByPath(document, "hero.eyebrow", data.hero.eyebrow);
  setTextByPath(document, "hero.title", data.hero.title);
  setTextByPath(document, "hero.lead", data.hero.lead);

  var pillsEl = document.getElementById("hero-pills");
  if (pillsEl) {
    data.hero.highlights.forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      pillsEl.appendChild(li);
    });
  }

  var spacesGrid = document.getElementById("spaces-grid");
  if (spacesGrid) {
    data.spaces.forEach(function (space) {
      var card = document.createElement("article");
      card.className = "space-card";

      var frame = document.createElement("div");
      frame.className = "space-photo";
      var img = document.createElement("img");
      img.src = space.photo;
      img.srcset = space.photoSm + " 640w, " + space.photo + " 960w";
      img.sizes = "(max-width: 959px) calc(100vw - 32px), 370px";
      img.width = space.width;
      img.height = space.height;
      img.alt = space.alt;
      img.loading = "lazy";
      img.decoding = "async";
      frame.appendChild(img);

      var copy = document.createElement("div");
      copy.className = "space-copy";
      var tag = document.createElement("span");
      tag.className = "space-tag";
      tag.textContent = space.tag;
      var h3 = document.createElement("h3");
      h3.textContent = space.title;
      var p = document.createElement("p");
      p.textContent = space.detail;

      copy.appendChild(tag);
      copy.appendChild(h3);
      copy.appendChild(p);
      card.appendChild(frame);
      card.appendChild(copy);
      spacesGrid.appendChild(card);
    });
  }

  var classSelect = document.getElementById("class-select");
  if (classSelect) {
    data.classes.forEach(function (cls) {
      var opt = document.createElement("option");
      opt.value = cls.name;
      opt.textContent = cls.name + " (" + cls.duration + ")";
      classSelect.appendChild(opt);
    });
  }

  var classFilters = document.getElementById("class-filters");
  var classesGrid = document.getElementById("classes-grid");
  var categories = ["Tümü"];
  data.classes.forEach(function (c) {
    if (categories.indexOf(c.category) === -1) categories.push(c.category);
  });

  function renderClasses(activeCat) {
    if (!classesGrid) return;
    classesGrid.innerHTML = "";
    var list = data.classes.filter(function (c) {
      return activeCat === "Tümü" || c.category === activeCat;
    });
    list.forEach(function (cls) {
      var card = document.createElement("article");
      card.className = "class-card";

      var top = document.createElement("div");
      top.className = "class-top";
      var badge = document.createElement("span");
      badge.className = "class-badge";
      badge.textContent = cls.category;
      var dur = document.createElement("span");
      dur.className = "class-duration";
      dur.textContent = cls.duration;
      top.appendChild(badge);
      top.appendChild(dur);

      var h3 = document.createElement("h3");
      h3.textContent = cls.name;
      var p = document.createElement("p");
      p.textContent = cls.detail;

      var foot = document.createElement("div");
      foot.className = "class-foot";
      var lvl = document.createElement("span");
      lvl.textContent = cls.level;
      var pick = document.createElement("button");
      pick.type = "button";
      pick.className = "btn-pick";
      pick.textContent = "Deneme seç";
      pick.addEventListener("click", function () {
        if (classSelect) classSelect.value = cls.name;
        var deneme = document.getElementById("deneme");
        if (deneme) deneme.scrollIntoView({ behavior: "smooth", block: "start" });
        var nameEl = document.getElementById("guest-name");
        if (nameEl) nameEl.focus({ preventScroll: true });
      });

      foot.appendChild(lvl);
      foot.appendChild(pick);
      card.appendChild(top);
      card.appendChild(h3);
      card.appendChild(p);
      card.appendChild(foot);
      classesGrid.appendChild(card);
    });
  }

  if (classFilters) {
    categories.forEach(function (cat, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn" + (idx === 0 ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(idx === 0));
      btn.textContent = cat;
      btn.addEventListener("click", function () {
        var all = classFilters.querySelectorAll(".filter-btn");
        for (var i = 0; i < all.length; i++) {
          var sel = all[i] === btn;
          all[i].classList.toggle("is-active", sel);
          all[i].setAttribute("aria-selected", String(sel));
        }
        renderClasses(cat);
      });
      classFilters.appendChild(btn);
    });
    renderClasses("Tümü");
  }

  var dayFilters = document.getElementById("day-filters");
  var scheduleBoard = document.getElementById("schedule-board");
  var days = ["Tümü", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

  function renderSchedule(activeDay) {
    if (!scheduleBoard) return;
    scheduleBoard.innerHTML = "";
    var list = data.schedule.filter(function (s) {
      return activeDay === "Tümü" || s.day === activeDay;
    });
    list.forEach(function (slot) {
      var row = document.createElement("div");
      row.className = "schedule-row";

      var d = document.createElement("span");
      d.className = "sch-day";
      d.textContent = slot.day;

      var t = document.createElement("span");
      t.className = "sch-time";
      t.textContent = slot.time;

      var title = document.createElement("span");
      title.className = "sch-title";
      title.textContent = slot.title;

      var spots = document.createElement("span");
      spots.className = "sch-spots";
      spots.textContent = slot.spots;

      row.appendChild(d);
      row.appendChild(t);
      row.appendChild(title);
      row.appendChild(spots);
      scheduleBoard.appendChild(row);
    });
  }

  if (dayFilters) {
    days.forEach(function (day, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn" + (idx === 0 ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(idx === 0));
      btn.textContent = day;
      btn.addEventListener("click", function () {
        var all = dayFilters.querySelectorAll(".filter-btn");
        for (var i = 0; i < all.length; i++) {
          var sel = all[i] === btn;
          all[i].classList.toggle("is-active", sel);
          all[i].setAttribute("aria-selected", String(sel));
        }
        renderSchedule(day);
      });
      dayFilters.appendChild(btn);
    });
    renderSchedule("Tümü");
  }

  var navToggle = document.getElementById("nav-toggle");
  var mobileMenu = document.getElementById("mobile-menu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") !== "true";
      navToggle.setAttribute("aria-expanded", String(open));
      if (open) mobileMenu.removeAttribute("hidden");
      else mobileMenu.setAttribute("hidden", "");
    });
    mobileMenu.addEventListener("click", function (e) {
      if (e.target && e.target.tagName === "A") {
        navToggle.setAttribute("aria-expanded", "false");
        mobileMenu.setAttribute("hidden", "");
      }
    });
  }

  var bookingForm = document.getElementById("booking-form");
  var formError = document.getElementById("form-error");
  var waPreview = document.getElementById("wa-preview");
  var waPreviewText = document.getElementById("wa-preview-text");
  var copyWaBtn = document.getElementById("copy-wa-btn");

  if (bookingForm) {
    bookingForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var nameVal = (document.getElementById("guest-name").value || "").trim();
      var classVal = classSelect ? classSelect.value : "";
      var timeVal = document.getElementById("time-select").value;

      if (!nameVal) {
        if (formError) formError.removeAttribute("hidden");
        return;
      }
      if (formError) formError.setAttribute("hidden", "");

      var message =
        "Merhaba " +
        data.shortName +
        ", ben " +
        nameVal +
        ". \"" +
        classVal +
        "\" için " +
        timeVal +
        " deneme dersi randevusu almak istiyorum.";

      var cleanPhone = (data.whatsappNumber || "").replace(/\D/g, "");
      if (cleanPhone) {
        window.open("https://wa.me/" + cleanPhone + "?text=" + encodeURIComponent(message), "_blank", "noopener");
      } else if (waPreview && waPreviewText) {
        waPreviewText.textContent = message;
        waPreview.removeAttribute("hidden");
      }
    });
  }

  if (copyWaBtn && waPreviewText) {
    copyWaBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(waPreviewText.textContent);
        copyWaBtn.textContent = "Kopyalandı";
        setTimeout(function () {
          copyWaBtn.textContent = "Mesajı kopyala";
        }, 1800);
      }
    });
  }

  window.requestAnimationFrame(function () {
    var enters = document.querySelectorAll("[data-enter]");
    for (var i = 0; i < enters.length; i++) {
      enters[i].classList.add("is-visible");
    }
  });
})();
