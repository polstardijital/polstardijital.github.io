(function () {
  "use strict";

  var topNav = document.getElementById("top-nav");
  var navToggle = document.getElementById("nav-toggle");
  var mobileMenu = document.getElementById("mobile-menu");
  var trainToggle = document.getElementById("train-motion-toggle");
  var routeDock = document.getElementById("route-dock");
  var dockPrev = document.getElementById("dock-prev");
  var dockNext = document.getElementById("dock-next");
  var dockLabel = document.getElementById("dock-label");

  var stations = Array.prototype.slice.call(document.querySelectorAll(".station"));
  var ttStops = Array.prototype.slice.call(document.querySelectorAll(".tt-stop"));
  var dockDots = Array.prototype.slice.call(document.querySelectorAll(".dock-dot"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[data-nav-stations]"));

  var sectorTabs = Array.prototype.slice.call(document.querySelectorAll(".sector-tab[role='tab']"));
  var sectorPanels = Array.prototype.slice.call(document.querySelectorAll(".carriage-panel[role='tabpanel']"));
  var carriagePrev = document.getElementById("carriage-prev");
  var carriageNext = document.getElementById("carriage-next");

  var reelsTabs = Array.prototype.slice.call(document.querySelectorAll(".reels-tab[role='tab']"));
  var reelsPanels = Array.prototype.slice.call(document.querySelectorAll(".reels-panel[role='tabpanel']"));
  var reelsPrev = document.getElementById("reels-prev");
  var reelsNext = document.getElementById("reels-next");
  var reelsVideos = Array.prototype.slice.call(document.querySelectorAll("#reels video"));

  var activeStation = 0;
  var activeSector = 0;
  var activeReelsGroup = 0;

  function setMenuOpen(open) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    if (open) {
      mobileMenu.removeAttribute("hidden");
      if (topNav) topNav.classList.add("is-scrolled");
    } else {
      mobileMenu.setAttribute("hidden", "");
      updateNavBar();
    }
  }

  function updateNavBar() {
    if (!topNav) return;
    var menuOpen = mobileMenu && !mobileMenu.hasAttribute("hidden");
    if (window.scrollY > 40 || menuOpen) {
      topNav.classList.add("is-scrolled");
    } else {
      topNav.classList.remove("is-scrolled");
    }
  }

  function updateActiveStationUI(index) {
    activeStation = index;
    var labelText = stations[index] ? stations[index].getAttribute("data-label") : "";
    var numStr = (index + 1 < 10 ? "0" : "") + (index + 1);
    var totalStr = "0" + stations.length;

    if (dockLabel) {
      dockLabel.textContent = numStr + " / " + totalStr + " · " + labelText;
    }

    if (routeDock) {
      if (index === 0) {
        routeDock.setAttribute("hidden", "");
      } else {
        routeDock.removeAttribute("hidden");
      }
    }

    if (dockPrev) dockPrev.disabled = index <= 0;
    if (dockNext) dockNext.disabled = index >= stations.length - 1;

    ttStops.forEach(function (btn) {
      var target = Number(btn.getAttribute("data-go"));
      btn.classList.toggle("is-active", target === index);
    });

    dockDots.forEach(function (dot) {
      var target = Number(dot.getAttribute("data-go"));
      dot.classList.toggle("is-active", target === index);
      dot.setAttribute("aria-selected", String(target === index));
    });

    navLinks.forEach(function (link) {
      var targets = (link.getAttribute("data-nav-stations") || "").split(",").map(Number);
      link.classList.toggle("is-current", targets.indexOf(index) !== -1);
    });
  }

  function goToStation(index) {
    if (index < 0 || index >= stations.length) return;
    var target = stations[index];
    if (!target) return;
    updateActiveStationUI(index);
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  }

  function detectStationOnScroll() {
    updateNavBar();
    var midpoint = window.scrollY + window.innerHeight * 0.45;
    var matched = 0;

    for (var i = 0; i < stations.length; i++) {
      var top = stations[i].offsetTop;
      var bottom = top + stations[i].offsetHeight;
      if (midpoint >= top && midpoint < bottom) {
        matched = i;
        break;
      }
      if (midpoint >= top) {
        matched = i;
      }
    }

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      matched = stations.length - 1;
    }

    if (matched !== activeStation) {
      updateActiveStationUI(matched);
    }
  }

  function selectSector(idx, moveFocus) {
    activeSector = (idx + sectorTabs.length) % sectorTabs.length;
    sectorTabs.forEach(function (tab, i) {
      var selected = i === activeSector;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    });
    sectorPanels.forEach(function (panel, i) {
      if (i === activeSector) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
    });
  }

  function pauseAllReelsVideos(except) {
    reelsVideos.forEach(function (video) {
      if (video !== except && !video.paused) {
        video.pause();
      }
    });
  }

  function selectReelsGroup(idx, moveFocus) {
    if (!reelsTabs.length) return;
    pauseAllReelsVideos(null);
    activeReelsGroup = (idx + reelsTabs.length) % reelsTabs.length;
    reelsTabs.forEach(function (tab, i) {
      var selected = i === activeReelsGroup;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    });
    reelsPanels.forEach(function (panel, i) {
      if (i === activeReelsGroup) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
    });
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") !== "true";
      setMenuOpen(open);
    });
  }

  if (mobileMenu) {
    mobileMenu.addEventListener("click", function (e) {
      if (e.target && e.target.tagName === "A") {
        setMenuOpen(false);
      }
    });
  }

  if (trainToggle) {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      document.body.classList.add("train-paused");
      trainToggle.setAttribute("aria-pressed", "false");
      trainToggle.textContent = "Treni hareket ettir";
    }
    trainToggle.addEventListener("click", function () {
      var paused = document.body.classList.toggle("train-paused");
      trainToggle.setAttribute("aria-pressed", String(!paused));
      trainToggle.textContent = paused ? "Treni hareket ettir" : "Treni durdur";
    });
  }

  ttStops.forEach(function (btn) {
    btn.addEventListener("click", function () {
      goToStation(Number(btn.getAttribute("data-go")));
    });
  });

  dockDots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      goToStation(Number(dot.getAttribute("data-go")));
    });
  });

  if (dockPrev) {
    dockPrev.addEventListener("click", function () {
      goToStation(activeStation - 1);
    });
  }

  if (dockNext) {
    dockNext.addEventListener("click", function () {
      goToStation(activeStation + 1);
    });
  }

  sectorTabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      selectSector(i, false);
    });
    tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        selectSector(i + 1, true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectSector(i - 1, true);
      }
    });
  });

  if (carriagePrev) {
    carriagePrev.addEventListener("click", function () {
      selectSector(activeSector - 1, false);
    });
  }

  if (carriageNext) {
    carriageNext.addEventListener("click", function () {
      selectSector(activeSector + 1, false);
    });
  }

  reelsTabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      selectReelsGroup(i, false);
    });
    tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        selectReelsGroup(i + 1, true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectReelsGroup(i - 1, true);
      }
    });
  });

  if (reelsPrev) {
    reelsPrev.addEventListener("click", function () {
      selectReelsGroup(activeReelsGroup - 1, false);
    });
  }

  if (reelsNext) {
    reelsNext.addEventListener("click", function () {
      selectReelsGroup(activeReelsGroup + 1, false);
    });
  }

  reelsVideos.forEach(function (video) {
    video.addEventListener("play", function () {
      pauseAllReelsVideos(video);
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && mobileMenu && !mobileMenu.hasAttribute("hidden")) {
      setMenuOpen(false);
      if (navToggle) navToggle.focus();
      return;
    }

    var activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === "VIDEO" || activeEl.getAttribute("role") === "tab" || activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA")) {
      return;
    }

    if (e.key === "ArrowRight") {
      goToStation(activeStation + 1);
    } else if (e.key === "ArrowLeft") {
      goToStation(activeStation - 1);
    }
  });

  var scrollTick = false;
  window.addEventListener("scroll", function () {
    if (!scrollTick) {
      scrollTick = true;
      window.requestAnimationFrame(function () {
        detectStationOnScroll();
        scrollTick = false;
      });
    }
  }, { passive: true });

  window.addEventListener("resize", function () {
    if (window.innerWidth >= 768) {
      setMenuOpen(false);
    }
  });

  updateActiveStationUI(0);
  detectStationOnScroll();
})();
