(function () {
  "use strict";

  var data = window.MINIK_KALPLER || {};
  var waNumber = (data.school && data.school.whatsappNumber) || "905453870534";

  /* 1. Açılış animasyonu perdesi */
  function initIntroCurtain() {
    var curtain = document.getElementById("intro-curtain");
    var skipBtn = document.getElementById("intro-skip");
    if (!curtain) return;

    var reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function finishHide() {
      curtain.classList.add("is-hidden");
    }

    function closeCurtain() {
      if (curtain.classList.contains("is-closing")) return;
      curtain.classList.add("is-closing");
      window.setTimeout(finishHide, 820);
    }

    if (reduced) {
      finishHide();
      return;
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        closeCurtain();
      });
    }

    curtain.addEventListener("click", closeCurtain);
    window.setTimeout(closeCurtain, 1450);
    window.setTimeout(finishHide, 2400);
  }

  /* 2. Mobil menü çekmecesi */
  function initMobileMenu() {
    var toggle = document.getElementById("nav-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      drawer.hidden = !open;
    }

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    drawer.addEventListener("click", function (e) {
      if (e.target && e.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* 3. Etkinlik kategori filtreleme */
  function initActivityFilter() {
    var buttons = Array.prototype.slice.call(
      document.querySelectorAll(".filter-btn[data-filter]")
    );
    var cards = Array.prototype.slice.call(
      document.querySelectorAll(".activity-card[data-cat]")
    );
    var countNote = document.getElementById("activity-filter-status");
    if (!buttons.length || !cards.length) return;

    function applyFilter(filter) {
      var visible = 0;
      buttons.forEach(function (btn) {
        var active = btn.getAttribute("data-filter") === filter;
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      cards.forEach(function (card) {
        var match =
          filter === "all" || card.getAttribute("data-cat") === filter;
        card.hidden = !match;
        if (match) visible += 1;
      });
      if (countNote) {
        countNote.textContent = visible + " atölye ve etkinlik gösteriliyor.";
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-filter") || "all");
      });
    });
  }

  /* 4. İlgi alanı etiketleri */
  function initInterestChips() {
    var chips = Array.prototype.slice.call(
      document.querySelectorAll(".interest-chip")
    );
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var pressed = chip.getAttribute("aria-pressed") === "true";
        chip.setAttribute("aria-pressed", pressed ? "false" : "true");
      });
    });
  }

  /* 5. Potansiyel öğrenci WhatsApp başvuru formu */
  function initWhatsAppForm() {
    var form = document.getElementById("wa-application-form");
    var statusBox = document.getElementById("wa-status");
    if (!form) return;

    function setFieldError(inputId, errorId, message) {
      var input = document.getElementById(inputId);
      var err = document.getElementById(errorId);
      if (input) {
        if (message) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
      if (err) {
        err.textContent = message || "";
        err.hidden = !message;
      }
      return !message;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.innerHTML = "";
      }

      var parentName = (document.getElementById("wa-parent").value || "").trim();
      var phone = (document.getElementById("wa-phone").value || "").trim();
      var childName = (document.getElementById("wa-child").value || "").trim();
      var childAge = (document.getElementById("wa-age").value || "").trim();
      var appType = (document.getElementById("wa-type").value || "").trim();
      var note = (document.getElementById("wa-note").value || "").trim();

      var digits = phone.replace(/\D/g, "");
      var okParent = setFieldError(
        "wa-parent",
        "wa-parent-err",
        parentName.length >= 2 ? "" : "Görüşme kaydı için veli adı soyadını yazın."
      );
      var okPhone = setFieldError(
        "wa-phone",
        "wa-phone-err",
        digits.length >= 10
          ? ""
          : "Geçerli bir telefon numarası yazın (ör. 05XX XXX XX XX)."
      );
      var okChild = setFieldError(
        "wa-child",
        "wa-child-err",
        childName.length >= 2 ? "" : "Öğrencinin adını yazın."
      );
      var okAge = setFieldError(
        "wa-age",
        "wa-age-err",
        childAge ? "" : "Çocuğun yaş grubunu seçin."
      );
      var okType = setFieldError(
        "wa-type",
        "wa-type-err",
        appType ? "" : "Başvuru türünü seçin."
      );

      if (!(okParent && okPhone && okChild && okAge && okType)) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var interests = Array.prototype.slice
        .call(form.querySelectorAll('.interest-chip[aria-pressed="true"]'))
        .map(function (el) {
          return el.textContent.trim();
        });

      var lines = [
        "Merhaba Özel Aliağa Minik Kalpler Anaokulu,",
        "Web siteniz üzerinden ön başvuru talebi iletiyorum.",
        "",
        "Veli Adı Soyadı: " + parentName,
        "Telefon Numarası: " + phone,
        "Öğrenci Adı: " + childName,
        "Çocuğun Yaşı: " + childAge,
        "Başvuru Türü: " + appType
      ];

      if (interests.length) {
        lines.push("İlgi Duyulan Alanlar: " + interests.join(", "));
      }
      if (note) {
        lines.push("Not: " + note);
      }

      var message = lines.join("\n");
      var waUrl =
        "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(message);

      window.open(waUrl, "_blank", "noopener,noreferrer");

      if (statusBox) {
        statusBox.hidden = false;
        var summary = document.createElement("div");
        summary.textContent =
          "Başvuru mesajınız WhatsApp için hazırlandı. Yeni sekme otomatik açılmadıysa aşağıdaki bağlantıdan doğrudan gönderebilirsiniz:";
        var link = document.createElement("a");
        link.className = "wa-status__link";
        link.href = waUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "WhatsApp ile Gönder (" + parentName + ") →";
        statusBox.appendChild(summary);
        statusBox.appendChild(link);
      }
    });
  }

  /* 6. Kaydırma görünürlüğü ve aktif bölüm takibi */
  function initScrollAndNavObserver() {
    var reveals = Array.prototype.slice.call(
      document.querySelectorAll("[data-reveal]")
    );
    if ("IntersectionObserver" in window && reveals.length) {
      var revObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revObs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
      );
      reveals.forEach(function (el) {
        revObs.observe(el);
      });
    } else {
      reveals.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }

    var sections = Array.prototype.slice.call(
      document.querySelectorAll("main section[id]")
    );
    var navLinks = Array.prototype.slice.call(
      document.querySelectorAll(
        '.nav-links a[href^="#"], .page-dots a[href^="#"]'
      )
    );

    if ("IntersectionObserver" in window && sections.length && navLinks.length) {
      var secObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var hash = "#" + entry.target.id;
            navLinks.forEach(function (link) {
              if (link.getAttribute("href") === hash) {
                link.setAttribute("aria-current", "page");
              } else {
                link.removeAttribute("aria-current");
              }
            });
          });
        },
        { rootMargin: "-28% 0px -52% 0px", threshold: 0.05 }
      );
      sections.forEach(function (sec) {
        secObs.observe(sec);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initIntroCurtain();
    initMobileMenu();
    initActivityFilter();
    initInterestChips();
    initWhatsAppForm();
    initScrollAndNavObserver();
  });
})();
