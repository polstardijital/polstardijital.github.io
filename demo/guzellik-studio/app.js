(function () {
  "use strict";

  var data = window.SALON_DATA;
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

  var tabsEl = document.getElementById("category-tabs");
  var boardEl = document.getElementById("menu-board");
  var serviceSelect = document.getElementById("service-select");
  var activeCategoryIndex = 0;

  if (serviceSelect) {
    data.categories.forEach(function (cat) {
      cat.items.forEach(function (item) {
        var opt = document.createElement("option");
        opt.value = item.name;
        opt.textContent = cat.label + " — " + item.name;
        serviceSelect.appendChild(opt);
      });
    });
  }

  function renderCategory(index) {
    activeCategoryIndex = index;
    var cat = data.categories[index];
    if (!cat || !boardEl) return;

    var tabButtons = tabsEl ? tabsEl.querySelectorAll(".cat-tab") : [];
    for (var i = 0; i < tabButtons.length; i++) {
      var isSel = i === index;
      tabButtons[i].classList.toggle("is-active", isSel);
      tabButtons[i].setAttribute("aria-selected", String(isSel));
      tabButtons[i].tabIndex = isSel ? 0 : -1;
    }

    boardEl.innerHTML = "";
    cat.items.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "service-row";

      var info = document.createElement("div");
      info.className = "service-info";
      var h3 = document.createElement("h3");
      h3.textContent = item.name;
      var p = document.createElement("p");
      p.textContent = item.detail;
      info.appendChild(h3);
      info.appendChild(p);

      var actions = document.createElement("div");
      actions.className = "service-actions";
      var dur = document.createElement("span");
      dur.className = "service-duration";
      dur.textContent = item.duration;

      var pickBtn = document.createElement("button");
      pickBtn.type = "button";
      pickBtn.className = "btn-pick";
      pickBtn.textContent = "Seç";
      pickBtn.setAttribute("aria-label", item.name + " işlemini randevuya ekle");
      pickBtn.addEventListener("click", function () {
        if (serviceSelect) serviceSelect.value = item.name;
        var booking = document.getElementById("randevu");
        if (booking) {
          booking.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        var nameInput = document.getElementById("guest-name");
        if (nameInput) nameInput.focus({ preventScroll: true });
      });

      actions.appendChild(dur);
      actions.appendChild(pickBtn);
      row.appendChild(info);
      row.appendChild(actions);
      boardEl.appendChild(row);
    });
  }

  if (tabsEl) {
    data.categories.forEach(function (cat, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-tab" + (idx === 0 ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(idx === 0));
      btn.tabIndex = idx === 0 ? 0 : -1;
      btn.textContent = cat.label;
      btn.addEventListener("click", function () {
        renderCategory(idx);
      });
      tabsEl.appendChild(btn);
    });
    renderCategory(0);
  }

  var faqList = document.getElementById("faq-list");
  if (faqList) {
    data.faqs.forEach(function (faq, idx) {
      var item = document.createElement("div");
      item.className = "faq-item";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "faq-btn";
      btn.setAttribute("aria-expanded", String(idx === 0));
      btn.setAttribute("aria-controls", "faq-ans-" + idx);

      var qSpan = document.createElement("span");
      qSpan.textContent = faq.q;
      var icon = document.createElement("span");
      icon.className = "faq-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = idx === 0 ? "−" : "+";

      btn.appendChild(qSpan);
      btn.appendChild(icon);

      var ans = document.createElement("div");
      ans.className = "faq-answer";
      ans.id = "faq-ans-" + idx;
      if (idx !== 0) ans.setAttribute("hidden", "");
      ans.textContent = faq.a;

      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!expanded));
        icon.textContent = expanded ? "+" : "−";
        if (expanded) ans.setAttribute("hidden", "");
        else ans.removeAttribute("hidden");
      });

      item.appendChild(btn);
      item.appendChild(ans);
      faqList.appendChild(item);
    });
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
      var serviceVal = serviceSelect ? serviceSelect.value : "";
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
        serviceVal +
        "\" işlemi için " +
        timeVal +
        " uygunluğunuzu öğrenebilir miyim?";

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
