const SITE_SCRIPT_SRC = document.currentScript?.src || "";
const SEASONAL_POPUP_CONFIG = {
  // ポップアップを非表示にする場合は false に変更してください
  enabled: true,
  storageKey: "tottori-christmas-2026-popup-hidden-date",
  imageRelativePath: "../images/christmas-2026-flyer.jpg"
};

const SEASONAL_CHRISTMAS_CONFIG = {
  // クリスマス演出をすべてオフにして通常表示に戻す場合は false に変更してください
  enabled: true,
  // 例: "2026-12-26" を指定するとその日 00:00 以降に自動で通常表示に戻ります（null で手動管理）
  autoDisableAfter: null,
  artworkRelativePath: "../images/christmas-2026-card.jpg",
  enableHeroSlide: true,
  enableSnowfall: true,
  enableSnowAccumulation: true,
  enableSnowSweep: true,
  enableSnowman: true,
  enableCornerScene: true,
  enableCsSantaSleigh: true,
  enableSubtleAccents: true
};

function getSiteAssetUrl(relativePath, fallbackUrl) {
  const scriptSrc =
    SITE_SCRIPT_SRC ||
    document.querySelector('script[src*="assets/js/site.js"]')?.src ||
    "";
  return scriptSrc ? new URL(relativePath, scriptSrc).href : fallbackUrl;
}

function getLocalDateKey(date = new Date()) {
  const yearText = String(date.getFullYear());
  const monthText = String(date.getMonth() + 1).padStart(2, "0");
  const dayText = String(date.getDate()).padStart(2, "0");
  return `${yearText}-${monthText}-${dayText}`;
}

function isChristmasThemeActive() {
  if (!SEASONAL_CHRISTMAS_CONFIG.enabled) {
    return false;
  }

  const cutoff = SEASONAL_CHRISTMAS_CONFIG.autoDisableAfter;
  if (typeof cutoff === "string" && /^\d{4}-\d{2}-\d{2}$/.test(cutoff)) {
    if (getLocalDateKey() >= cutoff) {
      return false;
    }
  }

  return true;
}

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.add("has-js");
  const christmasActive = isChristmasThemeActive();

  if (christmasActive) {
    document.documentElement.classList.add("theme-christmas");
    if (SEASONAL_CHRISTMAS_CONFIG.enableSubtleAccents) {
      document.documentElement.classList.add("theme-christmas-accents");
    }
  }

  const year = document.querySelector("[data-current-year]");
  const menuButton = document.querySelector("[data-menu-button]");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  const desktopDropdowns = document.querySelectorAll("[data-nav-dropdown]");
  const mobileNavGroups = document.querySelectorAll("[data-mobile-nav-group]");
  const filterPanel = document.querySelector("[data-gathering-filter]");
  const revealTargets = document.querySelectorAll(".home-banner, .image-frame, .gathering-detail-image");
  const homeGallery = document.querySelector("[data-home-gallery]");
  const scriptureRotation = document.querySelector("[data-scripture-rotation]");
  const isCmsSermonPage = document.body.classList.contains("cms-sermon-page");
  const sermonBoard = isCmsSermonPage ? document.querySelector(".sermon-board") : null;
  const menuLabelSets = {
    ja: { open: "メニューを開く", close: "メニューを閉じる" },
    ko: { open: "메뉴 열기", close: "메뉴 닫기" },
    en: { open: "Open menu", close: "Close menu" }
  };
  const menuLabels = menuLabelSets[document.documentElement.lang] || menuLabelSets.ja;

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  if (window.lucide) {
    lucide.createIcons();
  }

  desktopDropdowns.forEach((button) => {
    const dropdown = button.closest(".nav-dropdown");

    button.addEventListener("click", () => {
      const willOpen = button.getAttribute("aria-expanded") !== "true";
      desktopDropdowns.forEach((otherButton) => {
        otherButton.setAttribute("aria-expanded", "false");
        otherButton.closest(".nav-dropdown")?.classList.remove("is-open");
      });
      button.setAttribute("aria-expanded", String(willOpen));
      dropdown?.classList.toggle("is-open", willOpen);
    });
  });

  mobileNavGroups.forEach((button) => {
    const group = button.closest(".mobile-nav-group");

    button.addEventListener("click", () => {
      const willOpen = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(willOpen));
      group?.classList.toggle("is-open", willOpen);
    });
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest(".nav-dropdown")) return;
    desktopDropdowns.forEach((button) => {
      button.setAttribute("aria-expanded", "false");
      button.closest(".nav-dropdown")?.classList.remove("is-open");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    desktopDropdowns.forEach((button) => {
      if (button.getAttribute("aria-expanded") === "true") {
        button.setAttribute("aria-expanded", "false");
        button.closest(".nav-dropdown")?.classList.remove("is-open");
        button.focus();
      }
    });
  });

  function enhanceCmsSermons() {
    if (!isCmsSermonPage || !sermonBoard) {
      return;
    }

    sermonBoard.querySelectorAll(".sermon-card").forEach((card, index) => {
      const summary = card.querySelector(".sermon-card-summary");

      if (!summary) {
        return;
      }

      card.classList.add("cms-sermon-card");
      // The generator deliberately outputs the summary only.  Keep the
      // progressive-enhancement control owned by this script and remove a
      // stale control before (re-)initialising a card.
      card.querySelectorAll(".cms-sermon-summary-toggle").forEach((toggle) => {
        toggle.remove();
      });
      summary.classList.add("cms-sermon-summary", "is-collapsed");
      summary.id = `cms-sermon-summary-${index + 1}`;

      if (summary.scrollHeight <= summary.clientHeight + 1) {
        summary.classList.remove("is-collapsed");
        return;
      }

      const button = document.createElement("button");
      button.className = "cms-sermon-summary-toggle";
      button.type = "button";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", summary.id);
      button.textContent = "続きを読む";
      button.addEventListener("click", () => {
        const expanded = button.getAttribute("aria-expanded") === "true";

        button.setAttribute("aria-expanded", String(!expanded));
        button.textContent = expanded ? "続きを読む" : "閉じる";
        summary.classList.toggle("is-collapsed", expanded);
      });
      card.append(button);
    });
  }

  enhanceCmsSermons();

  if (scriptureRotation) {
    const verses = Array.from(scriptureRotation.querySelectorAll("blockquote"));

    if (verses.length > 1) {
      const storageKey = `tottori-scripture-last-${document.documentElement.lang || "ja"}`;
      let previousIndex = -1;

      try {
        previousIndex = Number.parseInt(window.sessionStorage.getItem(storageKey), 10);
      } catch (error) {
        previousIndex = -1;
      }

      const availableIndexes = verses
        .map((verse, index) => index)
        .filter((index) => index !== previousIndex);
      const selectedIndex = availableIndexes[Math.floor(Math.random() * availableIndexes.length)];

      verses.forEach((verse, index) => {
        const isSelected = index === selectedIndex;
        verse.hidden = !isSelected;
        verse.classList.toggle("is-active", isSelected);
      });

      try {
        window.sessionStorage.setItem(storageKey, String(selectedIndex));
      } catch (error) {
        // The verse still rotates when browser storage is unavailable.
      }
    }
  }

  function injectChristmasHeroSlide(gallery) {
    if (!christmasActive || !SEASONAL_CHRISTMAS_CONFIG.enableHeroSlide || !gallery) {
      return;
    }

    const lang = document.documentElement.lang || "ja";
    const copySets = {
      ja: {
        eyebrow: "Advent & Christmas",
        lines: [
          "「いと高きところには栄光、神にあれ、",
          "地には平和、御心に適う人にあれ。」"
        ],
        cite: "ルカによる福音書 2章14節（新共同訳）",
        imgAlt: "Merry Christmas TOTTORI CHURCH — 日本基督教団 鳥取教会イラスト"
      },
      ko: {
        eyebrow: "Advent & Christmas",
        lines: [
          "“지극히 높은 곳에서는 하나님께 영광이요,",
          "땅에서는 주님께서 기뻐하시는 사람들에게 평화로다.”"
        ],
        cite: "누가복음 2장 14절 (새번역)",
        imgAlt: "Merry Christmas TOTTORI CHURCH — 일본기독교단 돗토리교회 일러스트"
      },
      en: {
        eyebrow: "Advent & Christmas",
        lines: [
          "“Glory to God in the highest heaven,",
          "and on earth peace to those on whom his favor rests.”"
        ],
        cite: "Luke 2:14 (NIV)",
        imgAlt: "Merry Christmas TOTTORI CHURCH — Tottori Church illustration"
      }
    };
    const copy = copySets[lang] || copySets.ja;
    const artworkUrl = getSiteAssetUrl(
      SEASONAL_CHRISTMAS_CONFIG.artworkRelativePath,
      "/assets/images/christmas-2026-card.jpg"
    );
    const starSvg =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.5 14.3 9.7 22.5 12 14.3 14.3 12 22.5 9.7 14.3 1.5 12 9.7 9.7Z"/></svg>';

    gallery.querySelectorAll(".home-banner-slide.is-active").forEach((existing) => {
      existing.classList.remove("is-active");
    });

    const slide = document.createElement("div");
    slide.className = "home-banner-slide home-banner-slide--christmas is-active";

    const inner = document.createElement("div");
    inner.className = "christmas-slide-inner";

    const artworkWrap = document.createElement("div");
    artworkWrap.className = "christmas-slide-artwork";
    const artworkImg = document.createElement("img");
    artworkImg.src = artworkUrl;
    artworkImg.alt = copy.imgAlt;
    artworkImg.width = 1024;
    artworkImg.height = 685;
    artworkImg.setAttribute("fetchpriority", "high");
    artworkImg.decoding = "async";
    artworkWrap.append(artworkImg);

    const verseWrap = document.createElement("div");
    verseWrap.className = "christmas-slide-verse";

    const topOrnament = document.createElement("div");
    topOrnament.className = "christmas-slide-ornament";
    topOrnament.setAttribute("aria-hidden", "true");
    topOrnament.innerHTML = `<span class="christmas-slide-line"></span><span class="christmas-slide-ornament-star">${starSvg}</span><span class="christmas-slide-line"></span>`;

    const eyebrow = document.createElement("span");
    eyebrow.className = "christmas-slide-eyebrow";
    eyebrow.textContent = copy.eyebrow;

    const quote = document.createElement("blockquote");
    quote.className = "christmas-slide-quote";
    const quoteParagraph = document.createElement("p");
    copy.lines.forEach((line, index) => {
      if (index > 0) {
        quoteParagraph.append(document.createElement("br"));
      }
      quoteParagraph.append(document.createTextNode(line));
    });
    const quoteCite = document.createElement("cite");
    quoteCite.textContent = copy.cite;
    quote.append(quoteParagraph, quoteCite);

    const bottomOrnament = document.createElement("div");
    bottomOrnament.className = "christmas-slide-ornament christmas-slide-ornament--bottom";
    bottomOrnament.setAttribute("aria-hidden", "true");
    bottomOrnament.innerHTML = '<span class="christmas-slide-line"></span>';

    verseWrap.append(topOrnament, eyebrow, quote, bottomOrnament);
    inner.append(artworkWrap, verseWrap);

    const starPositions = [
      "christmas-slide-star--1",
      "christmas-slide-star--2",
      "christmas-slide-star--3",
      "christmas-slide-star--4"
    ];
    starPositions.forEach((posClass) => {
      const star = document.createElement("span");
      star.className = `christmas-slide-star ${posClass}`;
      star.setAttribute("aria-hidden", "true");
      star.innerHTML = starSvg;
      slide.append(star);
    });

    slide.append(inner);
    gallery.prepend(slide);
  }

  if (homeGallery) {
    injectChristmasHeroSlide(homeGallery);

    const slides = Array.from(homeGallery.querySelectorAll(".home-banner-slide"));
    let activeSlide = slides.findIndex((slide) => slide.classList.contains("is-active"));

    if (activeSlide < 0) {
      activeSlide = 0;
    }

    function syncBannerThemeState() {
      const current = slides[activeSlide];
      homeGallery.classList.toggle(
        "is-christmas-slide-active",
        Boolean(current && current.classList.contains("home-banner-slide--christmas"))
      );
    }

    syncBannerThemeState();

    const galleryLabelSets = {
      ja: {
        prev: "前の写真",
        next: "次の写真",
        dots: "スライド選択",
        dot: (index) => `${index}枚目の写真へ移動`
      },
      ko: {
        prev: "이전 사진",
        next: "다음 사진",
        dots: "슬라이드 선택",
        dot: (index) => `${index}번째 사진으로 이동`
      },
      en: {
        prev: "Previous photo",
        next: "Next photo",
        dots: "Slide navigation",
        dot: (index) => `Go to photo ${index}`
      }
    };
    const galleryLabels = galleryLabelSets[document.documentElement.lang] || galleryLabelSets.ja;

    function preloadSlide(index) {
      const normalizedIndex = ((index % slides.length) + slides.length) % slides.length;
      const img = slides[normalizedIndex]?.querySelector("img");
      if (img && img.loading === "lazy") {
        img.loading = "eager";
      }
    }

    function prepareSlidePositions(current, next, direction = 1) {
      preloadSlide(next);
      preloadSlide(next + direction);

      homeGallery.classList.add("is-preparing-slide");

      slides.forEach((slide, index) => {
        slide.classList.remove("is-active", "is-before", "is-after");

        if (index === current) {
          slide.classList.add("is-active");
        } else if (index === next) {
          slide.classList.add(direction >= 0 ? "is-after" : "is-before");
        } else {
          slide.classList.add(index < current ? "is-before" : "is-after");
        }
      });

      void homeGallery.offsetWidth;
      homeGallery.classList.remove("is-preparing-slide");
    }

    prepareSlidePositions(activeSlide, (activeSlide + 1) % slides.length, 1);

    if (slides.length > 1) {
      let autoPlayTimer = null;
      const dotButtons = [];

      const prevButton = document.createElement("button");
      prevButton.type = "button";
      prevButton.className = "home-banner-nav home-banner-nav--prev";
      prevButton.setAttribute("aria-label", galleryLabels.prev);
      prevButton.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>`;

      const nextButton = document.createElement("button");
      nextButton.type = "button";
      nextButton.className = "home-banner-nav home-banner-nav--next";
      nextButton.setAttribute("aria-label", galleryLabels.next);
      nextButton.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>`;

      const dotsContainer = document.createElement("div");
      dotsContainer.className = "home-banner-dots";
      dotsContainer.setAttribute("role", "group");
      dotsContainer.setAttribute("aria-label", galleryLabels.dots);

      slides.forEach((_, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "home-banner-dot";
        dot.setAttribute("aria-label", galleryLabels.dot(index + 1));
        dot.setAttribute("aria-current", index === activeSlide ? "true" : "false");
        dot.classList.toggle("is-active", index === activeSlide);
        dot.addEventListener("click", () => {
          if (index === activeSlide) return;
          const direction = index > activeSlide ? 1 : -1;
          goToSlide(index, direction, true);
        });
        dotButtons.push(dot);
        dotsContainer.append(dot);
      });

      homeGallery.append(prevButton, nextButton, dotsContainer);

      function updateDots() {
        dotButtons.forEach((dot, index) => {
          const isCurrent = index === activeSlide;
          dot.classList.toggle("is-active", isCurrent);
          dot.setAttribute("aria-current", isCurrent ? "true" : "false");
        });
      }

      function goToSlide(targetIndex, direction = 1, isManual = false) {
        const nextSlide = ((targetIndex % slides.length) + slides.length) % slides.length;
        if (nextSlide === activeSlide) return;

        homeGallery.classList.toggle("is-manual-transition", isManual);

        const currentSlide = activeSlide;
        prepareSlidePositions(currentSlide, nextSlide, direction);

        slides[currentSlide].classList.remove("is-active");
        slides[currentSlide].classList.add(direction >= 0 ? "is-before" : "is-after");
        slides[nextSlide].classList.remove("is-before", "is-after");
        slides[nextSlide].classList.add("is-active");

        activeSlide = nextSlide;
        syncBannerThemeState();
        updateDots();
        preloadSlide(activeSlide + direction);

        if (isManual) {
          restartAutoPlay();
        }
      }

      function startAutoPlay() {
        stopAutoPlay();
        autoPlayTimer = window.setInterval(() => {
          goToSlide(activeSlide + 1, 1, false);
        }, 6500);
      }

      function stopAutoPlay() {
        if (autoPlayTimer !== null) {
          window.clearInterval(autoPlayTimer);
          autoPlayTimer = null;
        }
      }

      function restartAutoPlay() {
        startAutoPlay();
      }

      prevButton.addEventListener("click", () => {
        goToSlide(activeSlide - 1, -1, true);
      });

      nextButton.addEventListener("click", () => {
        goToSlide(activeSlide + 1, 1, true);
      });

      let touchStartX = 0;
      let touchStartY = 0;
      let isSwiping = false;

      homeGallery.addEventListener("touchstart", (event) => {
        if (event.touches.length !== 1) return;
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        isSwiping = true;
      }, { passive: true });

      homeGallery.addEventListener("touchend", (event) => {
        if (!isSwiping || event.changedTouches.length !== 1) return;
        isSwiping = false;

        const deltaX = event.changedTouches[0].clientX - touchStartX;
        const deltaY = event.changedTouches[0].clientY - touchStartY;

        if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
          if (deltaX < 0) {
            goToSlide(activeSlide + 1, 1, true);
          } else {
            goToSlide(activeSlide - 1, -1, true);
          }
        }
      }, { passive: true });

      startAutoPlay();
    }
  }

  if (revealTargets.length) {
    revealTargets.forEach((target) => {
      target.classList.add("image-reveal");
    });

    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.18 });

      revealTargets.forEach((target) => revealObserver.observe(target));
    } else {
      revealTargets.forEach((target) => {
        target.classList.add("is-visible");
      });
    }
  }

  if (menuButton && mobileNav) {
    const desktopBreakpoint = 981;
    let mobileMenuOpenedAt = 0;
    const closeMobileMenu = () => {
      mobileMenuOpenedAt = 0;
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", menuLabels.open);
      mobileNav.classList.remove("open");
    };

    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";

      if (isOpen) {
        closeMobileMenu();
        return;
      }

      menuButton.setAttribute("aria-expanded", "true");
      menuButton.setAttribute("aria-label", menuLabels.close);
      mobileNav.classList.add("open");
      mobileMenuOpenedAt = Date.now();
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        closeMobileMenu();
      });
    });

    const closeMobileMenuOnScrollIntent = () => {
      if (Date.now() - mobileMenuOpenedAt < 300) {
        return;
      }

      if (menuButton.getAttribute("aria-expanded") === "true") {
        closeMobileMenu();
      }
    };

    window.addEventListener("touchmove", closeMobileMenuOnScrollIntent, { passive: true });
    window.addEventListener("wheel", closeMobileMenuOnScrollIntent, { passive: true });
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        closeMobileMenu();
        menuButton.focus();
        return;
      }

      if ([" ", "ArrowDown", "ArrowUp", "End", "Home", "PageDown", "PageUp"].includes(event.key)) {
        closeMobileMenuOnScrollIntent();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= desktopBreakpoint) {
        closeMobileMenu();
      }
    });
  }

  if (filterPanel) {
    const descriptions = {
      first_time: "キリスト教会や主日の礼拝への出席が初めての方には、毎週日曜日の「主日礼拝」が最もおすすめです。予約不要・どなたでも自由にご参加いただけます。月1回、礼拝後に「コーヒータイム」も設けております。",
      bible_study: "聖書の豊かなみことばをじっくりと学び、共に分かち合い、静かに祈りを捧げる平日の「聖書研究・祈祷会」や「聖書に親しむ集い」をお勧めします。",
      family_kids: "乳幼児から小学生、中高生など若い世代のために、毎週日曜日朝に「教会学校（CS）」をひらき、年齢に応じたお話や讃美歌を楽しんでいます。",
      music_choir: "荘厳な讃美歌の響きや聖歌隊のコーラスを愛する方は、日曜の「主日礼拝」での合唱や、礼拝後に行われる聖歌隊の「讃美練習」へのご参加がぴったりです。",
      weekday: "平日の落ち着いた時間帯に集まりたいご婦人の方向けに、親睦と学びを兼ねた女性の会「シオン会」や、毎週木曜日の「聖書研究・祈祷会」がございます。",
      fellowship: "年代や歩みに応じた交わりの集いです。シオン会、青年会、壮年会をご案内します。"
    };

    const buttons = filterPanel.querySelectorAll("[data-filter]");
    const info = filterPanel.querySelector("[data-filter-info]");
    const items = document.querySelectorAll("[data-gathering-item]");

    function applyGatheringFilter(filter) {
      buttons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
      });

      if (filter === "all") {
        if (info) {
          info.classList.remove("open");
          info.textContent = "";
        }

        items.forEach((item) => {
          item.classList.remove("is-muted", "is-highlighted");
        });
        return;
      }

      if (info) {
        info.textContent = descriptions[filter] || "";
        info.classList.toggle("open", Boolean(info.textContent));
      }

      items.forEach((item) => {
        const tags = (item.dataset.tags || "").split(/\s+/);
        const isMatch = tags.includes(filter);
        item.classList.toggle("is-highlighted", isMatch);
        item.classList.toggle("is-muted", !isMatch);
      });
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        applyGatheringFilter(button.dataset.filter || "all");
      });
    });
  }

  const facilityLightbox = document.querySelector("[data-facility-lightbox]");
  const facilityCards = document.querySelectorAll(".facility-card--with-image");

  if (facilityLightbox && facilityCards.length) {
    const lightboxImage = facilityLightbox.querySelector("[data-facility-lightbox-image]");
    const lightboxTitle = facilityLightbox.querySelector("[data-facility-lightbox-title]");
    const lightboxDesc = facilityLightbox.querySelector("[data-facility-lightbox-desc]");
    const closeButtons = facilityLightbox.querySelectorAll("[data-facility-lightbox-close]");
    const closeBtn = facilityLightbox.querySelector(".facility-lightbox-close");
    let lastFocusedCardImage = null;

    const closeFacilityLightbox = () => {
      facilityLightbox.hidden = true;
      document.body.classList.remove("facility-lightbox-open");
      if (lightboxImage) {
        lightboxImage.src = "";
        lightboxImage.alt = "";
      }
      lastFocusedCardImage?.focus?.();
    };

    const openFacilityLightbox = (card, triggerElement) => {
      const img = card.querySelector(".facility-card-image img");
      const title = card.querySelector(".facility-card-body h3");
      const desc = card.querySelector(".facility-card-body p");

      if (!img || !lightboxImage) {
        return;
      }

      lastFocusedCardImage = triggerElement || img;
      lightboxImage.src = img.currentSrc || img.src;
      lightboxImage.alt = img.alt || "";
      if (lightboxTitle) {
        lightboxTitle.textContent = title ? title.textContent : "";
      }
      if (lightboxDesc) {
        lightboxDesc.textContent = desc ? desc.textContent : "";
      }

      facilityLightbox.hidden = false;
      document.body.classList.add("facility-lightbox-open");
      closeBtn?.focus?.();
    };

    facilityCards.forEach((card) => {
      const img = card.querySelector(".facility-card-image img");
      const title = card.querySelector(".facility-card-body h3");
      if (!img) {
        return;
      }

      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", `${title ? title.textContent : "施設写真"}を拡大表示`);

      img.addEventListener("click", () => {
        openFacilityLightbox(card, img);
      });

      img.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openFacilityLightbox(card, img);
        }
      });
    });

    closeButtons.forEach((button) => {
      button.addEventListener("click", closeFacilityLightbox);
    });

    document.addEventListener("keydown", (event) => {
      if (facilityLightbox.hidden) {
        return;
      }

      if (event.key === "Escape") {
        closeFacilityLightbox();
      } else if (event.key === "Tab" && closeBtn) {
        event.preventDefault();
        closeBtn.focus();
      }
    });
  }

  function initSeasonalPopup() {
    if (!SEASONAL_POPUP_CONFIG.enabled) {
      return;
    }

    try {
      if (window.localStorage.getItem(SEASONAL_POPUP_CONFIG.storageKey) === getLocalDateKey()) {
        return;
      }
    } catch (error) {
      // Proceed even when localStorage is unavailable.
    }

    const imageUrl = getSiteAssetUrl(
      SEASONAL_POPUP_CONFIG.imageRelativePath,
      "/assets/images/christmas-2026-flyer.jpg"
    );

    const labelSets = {
      ja: {
        dialogLabel: "2026年クリスマス・元旦礼拝のご案内",
        imageAlt:
          "日本基督教団 鳥取教会 Christmas 2026 案内チラシ（12月20日 クリスマス礼拝 10:30〜、12月24日 キャンドルサービス 19:00〜、1月1日 元旦礼拝 11:00〜）",
        hideToday: "今日は表示しない",
        close: "閉じる",
        closeAria: "案内ポップアップを閉じる"
      },
      ko: {
        dialogLabel: "2026년 크리스마스·신년 예배 안내",
        imageAlt:
          "일본기독교단 돗토리교회 Christmas 2026 안내 전단지 (12월 20일 성탄 예배 10:30~, 12월 24일 촛불 예배 19:00~, 1월 1일 신년 예배 11:00~)",
        hideToday: "오늘 하루 보지 않기",
        close: "닫기",
        closeAria: "안내 팝업 닫기"
      },
      en: {
        dialogLabel: "Christmas 2026 & New Year's Worship Invitation",
        imageAlt:
          "Tottori Church Christmas 2026 flyer: Christmas Worship on Dec 20 at 10:30, Candlelight Service on Dec 24 at 19:00, New Year's Worship on Jan 1 at 11:00",
        hideToday: "Don't show again today",
        close: "Close",
        closeAria: "Close announcement popup"
      }
    };
    const labels = labelSets[document.documentElement.lang] || labelSets.ja;

    const popup = document.createElement("div");
    popup.className = "seasonal-popup";
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    popup.setAttribute("aria-label", labels.dialogLabel);

    const backdrop = document.createElement("div");
    backdrop.className = "seasonal-popup-backdrop";

    const dialog = document.createElement("div");
    dialog.className = "seasonal-popup-dialog";

    const closeBtn = document.createElement("button");
    closeBtn.className = "seasonal-popup-close";
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", labels.closeAria);
    closeBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

    const media = document.createElement("div");
    media.className = "seasonal-popup-media";

    const flyerImg = document.createElement("img");
    flyerImg.src = imageUrl;
    flyerImg.alt = labels.imageAlt;
    flyerImg.width = 724;
    flyerImg.height = 1024;
    flyerImg.decoding = "async";
    media.append(flyerImg);

    const actions = document.createElement("div");
    actions.className = "seasonal-popup-actions";

    const hideTodayBtn = document.createElement("button");
    hideTodayBtn.className = "seasonal-popup-hide-today";
    hideTodayBtn.type = "button";
    hideTodayBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"></rect><path d="m9 12 2 2 4-4"></path></svg>';
    const hideTodayLabel = document.createElement("span");
    hideTodayLabel.textContent = labels.hideToday;
    hideTodayBtn.append(hideTodayLabel);

    const dismissBtn = document.createElement("button");
    dismissBtn.className = "seasonal-popup-dismiss";
    dismissBtn.type = "button";
    dismissBtn.textContent = labels.close;

    actions.append(hideTodayBtn, dismissBtn);
    dialog.append(closeBtn, media, actions);
    popup.append(backdrop, dialog);

    const previouslyFocused = document.activeElement;
    const focusableElements = [closeBtn, hideTodayBtn, dismissBtn];

    const handleKeydown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closePopup(false);
        return;
      }

      if (event.key === "Tab") {
        const currentIndex = focusableElements.indexOf(document.activeElement);
        event.preventDefault();

        if (currentIndex === -1) {
          closeBtn.focus();
          return;
        }

        const step = event.shiftKey ? -1 : 1;
        const nextIndex =
          (currentIndex + step + focusableElements.length) % focusableElements.length;
        focusableElements[nextIndex].focus();
      }
    };

    function closePopup(hideForToday = false) {
      if (hideForToday) {
        try {
          window.localStorage.setItem(SEASONAL_POPUP_CONFIG.storageKey, getLocalDateKey());
        } catch (error) {
          // Ignore storage write failures (e.g. private browsing restrictions).
        }
      }

      popup.remove();
      document.body.classList.remove("seasonal-popup-open");
      document.removeEventListener("keydown", handleKeydown);
      previouslyFocused?.focus?.();
    }

    backdrop.addEventListener("click", () => closePopup(false));
    closeBtn.addEventListener("click", () => closePopup(false));
    dismissBtn.addEventListener("click", () => closePopup(false));
    hideTodayBtn.addEventListener("click", () => closePopup(true));
    document.addEventListener("keydown", handleKeydown);

    document.body.append(popup);
    document.body.classList.add("seasonal-popup-open");
    closeBtn.focus();
  }

  function initChristmasSnow() {
    if (!christmasActive || !SEASONAL_CHRISTMAS_CONFIG.enableSnowfall) {
      return;
    }

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotionQuery.matches) {
      return;
    }

    const lang = document.documentElement.lang || "ja";
    const labelSets = {
      ja: { on: "雪を降らせる", off: "雪を止める", short: "雪" },
      ko: { on: "눈 내리기", off: "눈 멈추기", short: "눈" },
      en: { on: "Turn snow on", off: "Pause snow", short: "Snow" }
    };
    const labels = labelSets[lang] || labelSets.ja;
    const pauseStorageKey = "tottori-christmas-snow-paused";

    let isPaused = false;
    try {
      isPaused = window.sessionStorage.getItem(pauseStorageKey) === "1";
    } catch (error) {
      isPaused = false;
    }

    const canvas = document.createElement("canvas");
    canvas.className = "christmas-snow-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "christmas-snow-toggle";
    toggleBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="12" y1="3" x2="12" y2="21"></line>' +
      '<line x1="4.2" y1="7.5" x2="19.8" y2="16.5"></line>' +
      '<line x1="19.8" y1="7.5" x2="4.2" y2="16.5"></line>' +
      '<polyline points="9.5 5.2 12 7.4 14.5 5.2"></polyline>' +
      '<polyline points="9.5 18.8 12 16.6 14.5 18.8"></polyline>' +
      '<polyline points="5.2 10.6 7.8 9.6 7.3 6.8"></polyline>' +
      '<polyline points="18.8 13.4 16.2 14.4 16.7 17.2"></polyline>' +
      '<polyline points="16.7 6.8 16.2 9.6 18.8 10.6"></polyline>' +
      '<polyline points="7.3 17.2 7.8 14.4 5.2 13.4"></polyline>' +
      '<line class="christmas-snow-slash" x1="4.5" y1="19.5" x2="19.5" y2="4.5"></line>' +
      "</svg>";

    function createChristmasCornerScene() {
      const scene = document.createElement("div");
      scene.className = "christmas-corner-scene";
      scene.setAttribute("aria-hidden", "true");
      scene.innerHTML = `
        <svg viewBox="0 -34 220 152" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="bethlehem-star-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fff8df" stop-opacity="0.95"/>
              <stop offset="38%" stop-color="#f2ce72" stop-opacity="0.48"/>
              <stop offset="100%" stop-color="#f2ce72" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="tree-light-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fff7d1" stop-opacity="0.95"/>
              <stop offset="42%" stop-color="#ffd06b" stop-opacity="0.42"/>
              <stop offset="100%" stop-color="#ffd06b" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <!-- Star of Bethlehem (appears randomly above and to the right of the church) -->
          <g class="scene-bethlehem-star">
            <circle cx="178" cy="-15" r="17" fill="url(#bethlehem-star-halo)"/>
            <g class="scene-bethlehem-star-core">
              <!-- Diagonal secondary rays -->
              <path d="M178 -15 L172.5 -20.5 L178 -16.3 L183.5 -20.5 L179.3 -15 L183.5 -9.5 L178 -13.7 L172.5 -9.5 L176.7 -15 Z" fill="#f7df97" opacity="0.88"/>
              <!-- Main 4-point star with longer downward beam -->
              <path d="M178 -28 L180.1 -17.1 L190 -15 L180.1 -12.9 L178 0 L175.9 -12.9 L166 -15 L175.9 -17.1 Z" fill="#fce8a6" stroke="#b99038" stroke-width="0.55" stroke-linejoin="round"/>
              <circle cx="178" cy="-15" r="2.1" fill="#fffdf4"/>
            </g>
          </g>

          <!-- Left Christmas Tree -->
          <rect x="39" y="96" width="6" height="14" rx="1" fill="#5e4332"/>
          <path d="M16 98 Q42 93 68 98 L56 75 Q42 72 28 75 Z" fill="#173a29" stroke="#bfa768" stroke-width="1"/>
          <path d="M21 81 Q42 77 63 81 L52 57 Q42 54 32 57 Z" fill="#1b4330" stroke="#bfa768" stroke-width="1"/>
          <path d="M26 63 Q42 59 58 63 L42 36 Z" fill="#1f4c36" stroke="#cfb879" stroke-width="1"/>

          <!-- Garland & Twinkling Tree Illumination -->
          <path d="M31 57 Q42 63 53 58" stroke="rgba(222, 198, 126, 0.44)" stroke-width="0.65" stroke-linecap="round"/>
          <path d="M25 75 Q42 82 59 76" stroke="rgba(222, 198, 126, 0.44)" stroke-width="0.65" stroke-linecap="round"/>
          <path d="M20 93 Q42 99 64 94" stroke="rgba(222, 198, 126, 0.38)" stroke-width="0.65" stroke-linecap="round"/>

          <!-- Tree Topper Star with Warm Halo -->
          <g class="scene-tree-light scene-tree-light--g1">
            <circle class="scene-tree-light-halo" cx="42" cy="33" r="6.5" fill="url(#tree-light-halo)"/>
            <path d="M42 27.5 L43.4 31.6 L47.5 33 L43.4 34.4 L42 38.5 L40.6 34.4 L36.5 33 L40.6 31.6 Z" fill="#f7df94"/>
          </g>

          <!-- Illumination Bulbs on Left Tree -->
          <g class="scene-tree-light scene-tree-light--g2">
            <circle class="scene-tree-light-halo" cx="37" cy="52" r="3.6" fill="url(#tree-light-halo)"/>
            <circle cx="37" cy="52" r="1.35" fill="#fff7d6"/>
          </g>
          <g class="scene-tree-light scene-tree-light--g3">
            <circle class="scene-tree-light-halo" cx="48" cy="57" r="3.6" fill="url(#tree-light-halo)"/>
            <circle cx="48" cy="57" r="1.3" fill="#ffd173"/>
          </g>
          <g class="scene-tree-light scene-tree-light--g4">
            <circle class="scene-tree-light-halo" cx="32" cy="70" r="3.8" fill="url(#tree-light-halo)"/>
            <circle cx="32" cy="70" r="1.35" fill="#ffd173"/>
          </g>
          <g class="scene-tree-light scene-tree-light--g1">
            <circle class="scene-tree-light-halo" cx="43" cy="68" r="3.6" fill="url(#tree-light-halo)"/>
            <circle cx="43" cy="68" r="1.35" fill="#f58b82"/>
          </g>
          <g class="scene-tree-light scene-tree-light--g2">
            <circle class="scene-tree-light-halo" cx="53" cy="75" r="3.6" fill="url(#tree-light-halo)"/>
            <circle cx="53" cy="75" r="1.3" fill="#fff7d6"/>
          </g>
          <g class="scene-tree-light scene-tree-light--g3">
            <circle class="scene-tree-light-halo" cx="27" cy="90" r="3.8" fill="url(#tree-light-halo)"/>
            <circle cx="27" cy="90" r="1.35" fill="#fff7d6"/>
          </g>
          <g class="scene-tree-light scene-tree-light--g4">
            <circle class="scene-tree-light-halo" cx="40" cy="87" r="3.8" fill="url(#tree-light-halo)"/>
            <circle cx="40" cy="87" r="1.35" fill="#f58b82"/>
          </g>
          <g class="scene-tree-light scene-tree-light--g1">
            <circle class="scene-tree-light-halo" cx="54" cy="91" r="3.8" fill="url(#tree-light-halo)"/>
            <circle cx="54" cy="91" r="1.35" fill="#ffd173"/>
          </g>

          <!-- Natural 2-Stage Snow on Left Tree (branch tufts) -->
          <g class="scene-snow-thin" fill="#f8fbff" stroke="rgba(154, 178, 200, 0.52)" stroke-width="0.65">
            <path d="M39.5 41.5 Q42 36.8 44.5 41.5 Q42 42.6 39.5 41.5 Z"/>
            <path d="M26.5 62.5 Q29.5 58.2 33 61.5 Q30 63.8 26.5 62.5 Z"/>
            <path d="M51 61.5 Q54.5 58.2 57.5 62.5 Q54 63.8 51 61.5 Z"/>
            <path d="M21 80.5 Q24.8 76.2 29.2 79.4 Q25.2 81.8 21 80.5 Z"/>
            <path d="M54.8 79.4 Q59.2 76.2 63 80.5 Q58.8 81.8 54.8 79.4 Z"/>
            <path d="M16 97.5 Q20 93.2 24.5 96.4 Q20.5 98.8 16 97.5 Z"/>
            <path d="M59.5 96.4 Q64 93.2 68 97.5 Q63.5 98.8 59.5 96.4 Z"/>
          </g>
          <g class="scene-snow-thick" fill="#ffffff" stroke="rgba(154, 178, 200, 0.56)" stroke-width="0.72">
            <path d="M36 47.5 Q39 42.5 42 36.8 Q45 42.5 48 47.5 Q45 49 42 47.8 Q39 49 36 47.5 Z"/>
            <path d="M26 62.8 Q31.5 57.5 37.5 61.2 Q32.5 64.5 26 62.8 Z"/>
            <path d="M46.5 61.2 Q52.5 57.5 58 62.8 Q51.5 64.5 46.5 61.2 Z"/>
            <path d="M20.5 80.8 Q27 75.2 34.5 79.4 Q28 82.8 20.5 80.8 Z"/>
            <path d="M49.5 79.4 Q57 75.2 63.5 80.8 Q56 82.8 49.5 79.4 Z"/>
            <path d="M15.5 97.8 Q22.5 92.2 30 96.2 Q23 99.6 15.5 97.8 Z"/>
            <path d="M54 96.2 Q61.5 92.2 68.5 97.8 Q61 99.6 54 96.2 Z"/>
          </g>

          <!-- Small Right Pine Tree -->
          <rect x="201" y="100" width="4" height="10" rx="0.8" fill="#5e4332"/>
          <path d="M191 101 Q203 98 215 101 L208 84 L198 84 Z" fill="#173a29" stroke="#bfa768" stroke-width="0.9"/>
          <path d="M194 87 Q203 85 212 87 L203 68 Z" fill="#1d4632" stroke="#cfb879" stroke-width="0.9"/>
          <!-- Small Tree Illumination -->
          <g class="scene-tree-light scene-tree-light--g3">
            <circle class="scene-tree-light-halo" cx="203" cy="77" r="3.1" fill="url(#tree-light-halo)"/>
            <circle cx="203" cy="77" r="1.15" fill="#fff7d6"/>
          </g>
          <g class="scene-tree-light scene-tree-light--g2">
            <circle class="scene-tree-light-halo" cx="198" cy="92" r="3.1" fill="url(#tree-light-halo)"/>
            <circle cx="198" cy="92" r="1.15" fill="#ffd173"/>
          </g>
          <g class="scene-tree-light scene-tree-light--g4">
            <circle class="scene-tree-light-halo" cx="208" cy="94" r="3.1" fill="url(#tree-light-halo)"/>
            <circle cx="208" cy="94" r="1.15" fill="#f58b82"/>
          </g>
          <!-- Natural Snow on Small Right Tree -->
          <g class="scene-snow-thin" fill="#f8fbff" stroke="rgba(154, 178, 200, 0.52)" stroke-width="0.6">
            <path d="M200.8 73 Q203 68.5 205.2 73 Q203 74.2 200.8 73 Z"/>
            <path d="M191 100.5 Q193.8 97.5 196.8 99.6 Q194 101.6 191 100.5 Z"/>
            <path d="M209.2 99.6 Q212.2 97.5 215 100.5 Q212 101.6 209.2 99.6 Z"/>
          </g>
          <g class="scene-snow-thick" fill="#ffffff" stroke="rgba(154, 178, 200, 0.56)" stroke-width="0.65">
            <path d="M199 76.5 Q201 72.2 203 68.5 Q205 72.2 207 76.5 Q204.5 78 203 77 Q201.5 78 199 76.5 Z"/>
            <path d="M194 86.8 Q197 83.2 200 85.8 Q197 88 194 86.8 Z"/>
            <path d="M206 85.8 Q209 83.2 212 86.8 Q209 88 206 85.8 Z"/>
          </g>

          <!-- Tottori Church Miniature -->
          <!-- Steeple & Cross -->
          <line x1="134" y1="1.5" x2="134" y2="10" stroke="#d5be7d" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="130.5" y1="4.8" x2="137.5" y2="4.8" stroke="#d5be7d" stroke-width="1.4" stroke-linecap="round"/>
          <!-- Steeple tower base (warm light stone/beige) -->
          <rect x="126.5" y="19" width="15" height="11.5" fill="#e2d9c6" stroke="#c8b37a" stroke-width="1"/>
          <rect x="131.2" y="21.2" width="5.6" height="6.8" rx="2.8" fill="#5e5245" stroke="#b99f62" stroke-width="0.8"/>
          <!-- Steeple roof (kept dark green) -->
          <path d="M124.5 19.2 L134 9.5 L143.5 19.2 Z" fill="#173627" stroke="#d1ba78" stroke-width="1.1" stroke-linejoin="round"/>

          <!-- Main Church Body (Red Brick matching brand color; roof & steeple kept green) -->
          <rect x="84" y="54" width="100" height="56" fill="#8a252c" stroke="#cfb876" stroke-width="1.2"/>
          <g stroke="rgba(245, 224, 178, 0.14)" stroke-width="0.6">
            <line x1="85" y1="68" x2="183" y2="68"/>
            <line x1="85" y1="86" x2="183" y2="86"/>
            <line x1="85" y1="98" x2="183" y2="98"/>
          </g>
          <path d="M84 55 L134 27 L184 55 Z" fill="#8a252c" stroke="#cfb876" stroke-width="1.2" stroke-linejoin="round"/>
          <line x1="84" y1="76" x2="184" y2="76" stroke="rgba(207,184,118,0.62)" stroke-width="0.9"/>

          <!-- Warm Glowing Windows (matching Tottori Church facade) -->
          <path class="scene-window-glow" d="M122 68 A12 12 0 0 1 146 68 Z" fill="#f7dc94" stroke="#d7c181" stroke-width="1"/>
          <line x1="134" y1="56" x2="134" y2="68" stroke="#8f7841" stroke-width="0.7"/>
          <line x1="128" y1="58" x2="128" y2="68" stroke="#8f7841" stroke-width="0.6"/>
          <line x1="140" y1="58" x2="140" y2="68" stroke="#8f7841" stroke-width="0.6"/>

          <!-- Upper Side Arched Windows (3 left, 3 right) -->
          <g class="scene-window-glow" fill="#f6d88c" stroke="#d5be7d" stroke-width="0.85">
            <rect x="92" y="61" width="4.5" height="9.5" rx="2.25"/>
            <rect x="100" y="61" width="4.5" height="9.5" rx="2.25"/>
            <rect x="108" y="61" width="4.5" height="9.5" rx="2.25"/>
            <rect x="155.5" y="61" width="4.5" height="9.5" rx="2.25"/>
            <rect x="163.5" y="61" width="4.5" height="9.5" rx="2.25"/>
            <rect x="171.5" y="61" width="4.5" height="9.5" rx="2.25"/>
          </g>

          <!-- Lower Side Arched Windows -->
          <g class="scene-window-glow" fill="#f6d88c" stroke="#d5be7d" stroke-width="0.85">
            <rect x="98" y="83" width="5.5" height="12" rx="2.75"/>
            <rect x="164.5" y="83" width="5.5" height="12" rx="2.75"/>
          </g>

          <!-- Center Porch & Warm Entrance -->
          <rect x="122" y="75" width="24" height="35" rx="2" fill="#721d23" stroke="#d5be7d" stroke-width="1.1"/>
          <rect class="scene-window-glow" x="126.5" y="83" width="15" height="23" rx="1.2" fill="#f5d382" stroke="#d5be7d" stroke-width="0.9"/>
          <line x1="134" y1="83" x2="134" y2="106" stroke="#8d763e" stroke-width="0.85"/>
          <ellipse cx="134" cy="75" rx="14" ry="3.2" fill="#1d4431" stroke="#d5be7d" stroke-width="1"/>

          <!-- Natural 2-Stage Snow on Church Roof, Steeple & Porch -->
          <g class="scene-snow-thin" stroke-linecap="round" stroke-linejoin="round">
            <path d="M125 18.8 L134 9.2 L143 18.8" stroke="rgba(148, 174, 198, 0.55)" stroke-width="3.2"/>
            <path d="M125 18.8 L134 9.2 L143 18.8" stroke="#f8fbff" stroke-width="2.1"/>
            <path d="M82.5 55 L134 26.6 L185.5 55" stroke="rgba(148, 174, 198, 0.55)" stroke-width="3.8"/>
            <path d="M82.5 55 L134 26.6 L185.5 55" stroke="#f8fbff" stroke-width="2.6"/>
            <path d="M122.5 73.6 Q134 71.4 145.5 73.6" stroke="rgba(148, 174, 198, 0.52)" stroke-width="2.6"/>
            <path d="M122.5 73.6 Q134 71.4 145.5 73.6" stroke="#f8fbff" stroke-width="1.7"/>
          </g>
          <g class="scene-snow-thick" fill="#ffffff" stroke="rgba(154, 178, 200, 0.58)" stroke-width="0.82" stroke-linejoin="round">
            <!-- Steeple roof snow cushion -->
            <path d="M123.5 19.6 Q128.5 13.8 134 8.2 Q139.5 13.8 144.5 19.6 Q142 21.2 139.5 19.5 Q136.5 15.6 134 12.2 Q131.5 15.6 128.5 19.5 Q126 21.2 123.5 19.6 Z"/>
            <!-- Main gable roof rounded snow blanket -->
            <path d="M80 56.2 Q104 41.5 134 25 Q164 41.5 188 56.2 Q185.2 58.6 181.5 56 Q156.5 41.2 134 29.4 Q111.5 41.2 86.5 56 Q82.8 58.6 80 56.2 Z"/>
            <!-- Porch canopy snow cushion -->
            <path d="M120.5 74.2 Q127 70.6 134 71.4 Q141 70.6 147.5 74.2 Q144 76 134 75.3 Q124 76 120.5 74.2 Z"/>
          </g>
        </svg>
      `;
      return scene;
    }

    const cornerScene = SEASONAL_CHRISTMAS_CONFIG.enableCornerScene
      ? createChristmasCornerScene()
      : null;

    if (cornerScene) {
      document.body.append(cornerScene, canvas);
    } else {
      document.body.append(canvas);
    }

    const headerInner = document.querySelector(".site-header .header-inner");
    const headerLangSwitcher = headerInner?.querySelector(".language-switcher");
    const headerMenuBtn = headerInner?.querySelector(".menu-button");

    if (headerInner && (headerLangSwitcher || headerMenuBtn)) {
      const controlsGroup = document.createElement("div");
      controlsGroup.className = "christmas-header-controls";
      const anchor = headerLangSwitcher || headerMenuBtn;
      headerInner.insertBefore(controlsGroup, anchor);
      if (headerLangSwitcher) {
        controlsGroup.append(headerLangSwitcher);
      }
      toggleBtn.classList.add("christmas-snow-toggle--header");
      controlsGroup.append(toggleBtn);
      if (headerMenuBtn) {
        controlsGroup.append(headerMenuBtn);
      }
    } else {
      document.body.append(toggleBtn);
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let maxDriftHeight = 24;
    const binWidth = 4;
    let snowDrift = [];
    let flakes = [];
    let puffParticles = [];
    let snowmen = [];
    let pendingSnowmanPile = { x: null, amount: 0, lastAt: 0 };
    let sparkleParticles = [];
    let lastDissolveAt = 0;
    let rafId = null;
    let lastTimestamp = 0;
    let frameCount = 0;
    let sceneSnowPile = 0.42;

    function createCrystalSprites() {
      const spriteSize = 64;
      const half = spriteSize / 2;
      const armLength = 22;

      const buildSprite = (variant) => {
        const sprite = document.createElement("canvas");
        sprite.width = spriteSize;
        sprite.height = spriteSize;
        const sctx = sprite.getContext("2d");
        if (!sctx) return sprite;

        sctx.translate(half, half);
        sctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
        sctx.fillStyle = "rgba(255, 255, 255, 0.96)";
        sctx.lineCap = "round";
        sctx.lineJoin = "round";
        sctx.shadowColor = "rgba(92, 120, 148, 0.48)";
        sctx.shadowBlur = 4;

        for (let arm = 0; arm < 6; arm += 1) {
          sctx.save();
          sctx.rotate((arm * Math.PI) / 3);

          // Main spine
          sctx.lineWidth = variant === 0 ? 2.8 : 2.6;
          sctx.beginPath();
          sctx.moveTo(0, 0);
          sctx.lineTo(0, -armLength);
          sctx.stroke();

          if (variant === 0) {
            // Classic 6-point crystal with two chevron branches
            sctx.lineWidth = 2.3;
            const b1 = armLength * 0.48;
            const b2 = armLength * 0.74;
            const len1 = 6.2;
            const len2 = 4.4;

            sctx.beginPath();
            sctx.moveTo(-len1 * 0.72, -(b1 + len1 * 0.72));
            sctx.lineTo(0, -b1);
            sctx.lineTo(len1 * 0.72, -(b1 + len1 * 0.72));
            sctx.moveTo(-len2 * 0.72, -(b2 + len2 * 0.72));
            sctx.lineTo(0, -b2);
            sctx.lineTo(len2 * 0.72, -(b2 + len2 * 0.72));
            sctx.stroke();
          } else {
            // Delicate star crystal with tip bead
            sctx.lineWidth = 2.2;
            const b = armLength * 0.6;
            const len = 5.4;

            sctx.beginPath();
            sctx.moveTo(-len * 0.72, -(b + len * 0.72));
            sctx.lineTo(0, -b);
            sctx.lineTo(len * 0.72, -(b + len * 0.72));
            sctx.stroke();

            sctx.beginPath();
            sctx.arc(0, -armLength, 1.8, 0, Math.PI * 2);
            sctx.fill();
          }

          sctx.restore();
        }

        if (variant === 0) {
          // Subtle inner hexagon ring
          sctx.lineWidth = 2;
          sctx.beginPath();
          for (let i = 0; i < 6; i += 1) {
            const angle = (i * Math.PI) / 3;
            const px = Math.cos(angle) * 5.2;
            const py = Math.sin(angle) * 5.2;
            if (i === 0) sctx.moveTo(px, py);
            else sctx.lineTo(px, py);
          }
          sctx.closePath();
          sctx.stroke();
        } else {
          sctx.beginPath();
          sctx.arc(0, 0, 2.2, 0, Math.PI * 2);
          sctx.fill();
        }

        return sprite;
      };

      return [buildSprite(0), buildSprite(1)];
    }

    const crystalSprites = createCrystalSprites();

    function createFlake(spawnAtTop = false) {
      const isCrystal = Math.random() < 0.58;
      if (isCrystal) {
        const size = 10 + Math.random() * 9;
        return {
          isCrystal: true,
          spriteIndex: Math.random() < 0.55 ? 0 : 1,
          x: Math.random() * Math.max(width, 1),
          y: spawnAtTop ? -size - Math.random() * 24 : Math.random() * Math.max(height, 1),
          size,
          radius: size * 0.22,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.85,
          speedY: 25 + size * 1.65 + Math.random() * 14,
          driftSpeed: (Math.random() - 0.5) * 14,
          swayAmp: 8 + Math.random() * 15,
          swayFreq: 0.55 + Math.random() * 0.85,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.58 + Math.random() * 0.34
        };
      }

      const radius = 1.3 + Math.random() * 1.7;
      return {
        isCrystal: false,
        x: Math.random() * Math.max(width, 1),
        y: spawnAtTop ? -radius * 2 - Math.random() * 24 : Math.random() * Math.max(height, 1),
        radius,
        speedY: 22 + radius * 11 + Math.random() * 12,
        driftSpeed: (Math.random() - 0.5) * 12,
        swayAmp: 6 + Math.random() * 12,
        swayFreq: 0.6 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.42 + Math.random() * 0.36
      };
    }

    function initDriftArray(targetBins) {
      const next = new Float32Array(targetBins);
      for (let i = 0; i < targetBins; i += 1) {
        const ratio = i / Math.max(targetBins - 1, 1);
        const gentleWave =
          Math.sin(ratio * Math.PI * 3.4) * 1.4 +
          Math.cos(ratio * Math.PI * 8.2) * 0.85;
        next[i] = Math.max(4.5, 7 + gentleWave);
      }
      return next;
    }

    function resizeCanvas() {
      const prevWidth = width;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      maxDriftHeight = width < 768 ? 22 : 34;

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetFlakeCount = width < 768 ? 36 : 66;
      if (flakes.length === 0) {
        for (let i = 0; i < targetFlakeCount; i += 1) {
          flakes.push(createFlake(false));
        }
      } else if (flakes.length < targetFlakeCount) {
        while (flakes.length < targetFlakeCount) {
          flakes.push(createFlake(false));
        }
      } else if (flakes.length > targetFlakeCount) {
        flakes.length = targetFlakeCount;
      }

      if (SEASONAL_CHRISTMAS_CONFIG.enableSnowAccumulation) {
        const targetBins = Math.max(2, Math.ceil(width / binWidth) + 1);
        if (snowDrift.length === 0 || prevWidth === 0) {
          snowDrift = initDriftArray(targetBins);
        } else {
          const next = new Float32Array(targetBins);
          for (let i = 0; i < targetBins; i += 1) {
            const mapped = Math.min(
              snowDrift.length - 1,
              Math.floor((i / targetBins) * snowDrift.length)
            );
            next[i] = Math.min(snowDrift[mapped], maxDriftHeight);
          }
          snowDrift = next;
        }
      }

      if (snowmen.length > 0) {
        const minX = 32;
        const maxX = Math.max(minX + 10, width - (width < 768 ? 128 : 185));
        const baseScale = width < 768 ? 0.78 : 1;
        snowmen.forEach((snowman) => {
          const clampedX = Math.max(minX, Math.min(maxX, snowman.xRatio * width));
          snowman.x = clampedX;
          snowman.scale = baseScale * snowman.sizeFactor;
        });
      }
    }

    function depositSnow(xPos, radius) {
      if (!SEASONAL_CHRISTMAS_CONFIG.enableSnowAccumulation || snowDrift.length === 0) {
        return;
      }

      const centerBin = Math.max(
        0,
        Math.min(snowDrift.length - 1, Math.round(xPos / binWidth))
      );
      const spread = 5;
      const baseAdd = 0.65 + radius * 0.34;

      for (let offset = -spread; offset <= spread; offset += 1) {
        const idx = centerBin + offset;
        if (idx < 0 || idx >= snowDrift.length) continue;
        const weight = Math.exp(-(offset * offset) / 5.5);
        snowDrift[idx] = Math.min(maxDriftHeight, snowDrift[idx] + baseAdd * weight);
      }
    }

    function spawnSnowPuffs(x, y, vxBase, count) {
      const clampedCount = Math.min(count, 120 - puffParticles.length);
      for (let i = 0; i < clampedCount; i += 1) {
        const life = 0.45 + Math.random() * 0.4;
        puffParticles.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 10,
          vx: vxBase + (Math.random() - 0.5) * 95,
          vy: -(38 + Math.random() * 75),
          radius: 1.5 + Math.random() * 2.3,
          life,
          maxLife: life
        });
      }
    }

    function spawnGoldSparkles(x, y, count) {
      const clampedCount = Math.min(count, 40 - sparkleParticles.length);
      for (let i = 0; i < clampedCount; i += 1) {
        const life = 0.55 + Math.random() * 0.45;
        const angle = Math.random() * Math.PI * 2;
        const speed = 28 + Math.random() * 52;
        sparkleParticles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 26,
          size: 3 + Math.random() * 2.8,
          rotation: Math.random() * Math.PI,
          life,
          maxLife: life
        });
      }
    }

    function getSnowmanSafeX(rawX) {
      const minX = 32;
      const maxX = Math.max(minX + 10, width - (width < 768 ? 128 : 185));
      return Math.max(minX, Math.min(maxX, rawX));
    }

    function collectSnowForSnowman(clientX, removedTotal, dx) {
      if (!SEASONAL_CHRISTMAS_CONFIG.enableSnowman) {
        return;
      }

      const now = performance.now();
      if (now - lastDissolveAt < 1200) {
        return;
      }

      const safeX = getSnowmanSafeX(clientX);
      const maxSnowmen = width < 768 ? 2 : 4;
      const baseY = height - 4;

      let nearestIncomplete = null;
      let nearestDist = Infinity;
      for (let i = 0; i < snowmen.length; i += 1) {
        const s = snowmen[i];
        if (s.stage >= 3) continue;
        const dist = Math.abs(s.x - safeX);
        if (dist <= 82 && dist < nearestDist) {
          nearestIncomplete = s;
          nearestDist = dist;
        }
      }

      if (nearestIncomplete) {
        nearestIncomplete.progress = Math.min(
          100,
          nearestIncomplete.progress + removedTotal * 2.2
        );
        const nextStage =
          nearestIncomplete.progress >= 80
            ? 3
            : nearestIncomplete.progress >= 48
              ? 2
              : 1;

        if (nextStage > nearestIncomplete.stage) {
          nearestIncomplete.stage = nextStage;
          nearestIncomplete.popTimer = 1;
          spawnSnowPuffs(
            nearestIncomplete.x,
            baseY - nextStage * 9 * nearestIncomplete.scale,
            (Math.random() - 0.5) * 32,
            8
          );
          if (nextStage === 3) {
            spawnGoldSparkles(
              nearestIncomplete.x,
              baseY - 28 * nearestIncomplete.scale,
              8
            );
          }
        }
        return;
      }

      if (snowmen.length >= maxSnowmen) {
        return;
      }

      for (let i = 0; i < snowmen.length; i += 1) {
        if (Math.abs(snowmen[i].x - safeX) < 68) {
          return;
        }
      }

      const nowCheck = performance.now();
      if (
        pendingSnowmanPile.x === null ||
        Math.abs(pendingSnowmanPile.x - safeX) > 76 ||
        nowCheck - pendingSnowmanPile.lastAt > 8000
      ) {
        pendingSnowmanPile = { x: safeX, amount: removedTotal * 2.2, lastAt: nowCheck };
      } else {
        pendingSnowmanPile.x = pendingSnowmanPile.x * 0.6 + safeX * 0.4;
        pendingSnowmanPile.amount += removedTotal * 2.2;
        pendingSnowmanPile.lastAt = nowCheck;
      }

      if (pendingSnowmanPile.amount >= 18) {
        const spawnX = getSnowmanSafeX(pendingSnowmanPile.x);
        const sizeFactor = 0.94 + Math.random() * 0.12;
        const baseScale = width < 768 ? 0.78 : 1;
        snowmen.push({
          x: spawnX,
          xRatio: spawnX / Math.max(width, 1),
          progress: pendingSnowmanPile.amount,
          stage: 1,
          sizeFactor,
          scale: baseScale * sizeFactor,
          variant: snowmen.length % 2,
          popTimer: 1,
          wobbleAngle: 0,
          wobbleVel: 0,
          lastNudgeAt: 0,
          nudgeCount: 0,
          maxNudges: 3 + Math.floor(Math.random() * 3),
          melting: false,
          meltProgress: 0
        });
        pendingSnowmanPile = { x: null, amount: 0, lastAt: 0 };
        spawnSnowPuffs(spawnX, height - 10, dx * 2, 7);
      }
    }

    function sweepSnowAt(clientX, clientY, dx = 0, dy = 0, isTap = false) {
      if (isPaused || !SEASONAL_CHRISTMAS_CONFIG.enableSnowSweep) {
        return;
      }

      const speed = Math.hypot(dx, dy);

      // Nudge completed snowmen; dissolve back into snow after 3–5 interactions
      if (SEASONAL_CHRISTMAS_CONFIG.enableSnowman && snowmen.length > 0 && clientY >= height - 64) {
        const now = performance.now();
        const cooldown = isTap ? 260 : 450;
        for (let i = 0; i < snowmen.length; i += 1) {
          const s = snowmen[i];
          if (
            s.stage === 3 &&
            !s.melting &&
            Math.abs(clientX - s.x) <= 24 * s.scale &&
            clientY >= height - 58 * s.scale &&
            now - s.lastNudgeAt > cooldown
          ) {
            s.nudgeCount += 1;
            s.lastNudgeAt = now;
            if (s.nudgeCount < s.maxNudges) {
              const dir = Math.abs(dx) >= 1 ? Math.sign(dx) : Math.random() < 0.5 ? -1 : 1;
              s.wobbleVel += dir * (3.2 + s.nudgeCount * 0.45);
              spawnGoldSparkles(s.x, height - 32 * s.scale, 3);
            } else {
              s.melting = true;
              s.meltProgress = 0;
              lastDissolveAt = now;
              spawnSnowPuffs(s.x, height - 22 * s.scale, (Math.random() - 0.5) * 40, 16);
              spawnGoldSparkles(s.x, height - 28 * s.scale, 5);
              depositSnow(s.x, 4.5);
              depositSnow(s.x - 10, 3.2);
              depositSnow(s.x + 10, 3.2);
            }
          }
        }
      }

      // A. Sweep bottom snow drift
      if (
        SEASONAL_CHRISTMAS_CONFIG.enableSnowAccumulation &&
        snowDrift.length > 0 &&
        clientY >= height - Math.max(maxDriftHeight + 38, 72)
      ) {
        const sweepRadiusPx = width < 768 ? 40 : 36;
        const binRadius = Math.max(4, Math.round(sweepRadiusPx / binWidth));
        const centerBin = Math.max(
          0,
          Math.min(snowDrift.length - 1, Math.round(clientX / binWidth))
        );
        const clearPower = isTap ? 9.5 : Math.min(14, 4.8 + speed * 0.25);
        let removedTotal = 0;

        for (let offset = -binRadius; offset <= binRadius; offset += 1) {
          const idx = centerBin + offset;
          if (idx < 0 || idx >= snowDrift.length) continue;
          const norm = offset / binRadius;
          const weight = Math.exp(-(norm * norm) * 2.1);
          const prev = snowDrift[idx];
          const next = Math.max(0, prev - clearPower * weight);
          removedTotal += prev - next;
          snowDrift[idx] = next;
        }

        // Push a bit of displaced snow outward in the swipe direction
        if (removedTotal > 0.6) {
          const pushDir = Math.abs(dx) >= 2 ? Math.sign(dx) : 1;
          const ridgeCenter = Math.max(
            0,
            Math.min(snowDrift.length - 1, centerBin + pushDir * (binRadius + 2))
          );
          const ridgeAdd = Math.min(3.5, removedTotal * 0.14);
          for (let offset = -3; offset <= 3; offset += 1) {
            const idx = ridgeCenter + offset;
            if (idx < 0 || idx >= snowDrift.length) continue;
            const w = Math.exp(-(offset * offset) / 3.5);
            snowDrift[idx] = Math.min(maxDriftHeight, snowDrift[idx] + ridgeAdd * w);
          }

          const puffY = Math.min(height - 5, Math.max(height - maxDriftHeight - 6, clientY));
          spawnSnowPuffs(
            clientX,
            puffY,
            dx * 3.8,
            Math.min(10, Math.max(2, Math.ceil(removedTotal * 0.45)))
          );
        }

        if (removedTotal > 0.4) {
          collectSnowForSnowman(clientX, removedTotal, dx);
        }
      }

      // B. Brush snow off the bottom-right miniature church & Christmas tree
      if (cornerScene && sceneSnowPile > 0.02) {
        const rect = cornerScene.getBoundingClientRect();
        const pad = 10;
        if (
          clientX >= rect.left - pad &&
          clientX <= rect.right + pad &&
          clientY >= rect.top + rect.height * 0.18 &&
          clientY <= rect.bottom + pad
        ) {
          sceneSnowPile = Math.max(0, sceneSnowPile - (isTap ? 0.28 : 0.13));
          cornerScene.style.setProperty("--snow-pile", sceneSnowPile.toFixed(3));
          spawnSnowPuffs(clientX, clientY, dx * 3.2, isTap ? 8 : 5);
        }
      }
    }

    function smoothDrift() {
      if (!SEASONAL_CHRISTMAS_CONFIG.enableSnowAccumulation || snowDrift.length < 3) {
        return;
      }

      for (let i = 1; i < snowDrift.length - 1; i += 1) {
        snowDrift[i] = snowDrift[i] * 0.72 + (snowDrift[i - 1] + snowDrift[i + 1]) * 0.14;
      }
    }

    function drawDrift() {
      if (!SEASONAL_CHRISTMAS_CONFIG.enableSnowAccumulation || snowDrift.length < 2) {
        return;
      }

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, height - snowDrift[0]);

      for (let i = 1; i < snowDrift.length; i += 1) {
        const x0 = (i - 1) * binWidth;
        const y0 = height - snowDrift[i - 1];
        const x1 = i * binWidth;
        const y1 = height - snowDrift[i];
        const midX = (x0 + x1) * 0.5;
        const midY = (y0 + y1) * 0.5;
        ctx.quadraticCurveTo(x0, y0, midX, midY);
      }

      const lastIdx = snowDrift.length - 1;
      ctx.lineTo(width, height - snowDrift[lastIdx]);
      ctx.lineTo(width, height);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, height - maxDriftHeight, 0, height);
      grad.addColorStop(0, "rgba(235, 243, 250, 0.94)");
      grad.addColorStop(0.45, "rgba(248, 251, 255, 0.97)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0.99)");
      ctx.fillStyle = grad;
      ctx.shadowColor = "rgba(96, 122, 146, 0.42)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = -2;
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = "rgba(154, 178, 200, 0.62)";
      ctx.lineWidth = 1.15;
      ctx.stroke();
      ctx.restore();
    }

    function drawSnowmen(dt) {
      if (!SEASONAL_CHRISTMAS_CONFIG.enableSnowman || snowmen.length === 0) {
        return;
      }

      for (let i = snowmen.length - 1; i >= 0; i -= 1) {
        const s = snowmen[i];
        if (s.melting) {
          s.meltProgress += dt * 2.6;
          if (s.meltProgress >= 1) {
            snowmen.splice(i, 1);
            continue;
          }
        }

        if (s.popTimer > 0) {
          s.popTimer = Math.max(0, s.popTimer - dt * 2.4);
        }

        const springK = 38;
        const damping = 5.5;
        s.wobbleVel += (-springK * s.wobbleAngle - damping * s.wobbleVel) * dt;
        s.wobbleAngle += s.wobbleVel * dt;

        const sc = s.scale;
        const popOffset = Math.sin(s.popTimer * Math.PI) * 0.14;
        let scaleY = 1 + popOffset;
        let scaleX = 1 - popOffset * 0.6;
        let meltAlpha = 1;

        if (s.melting) {
          meltAlpha = Math.max(0, 1 - s.meltProgress);
          scaleY *= Math.max(0.15, 1 - s.meltProgress * 0.85);
          scaleX *= 1 + s.meltProgress * 0.35;
        }

        const bin = Math.max(0, Math.min(snowDrift.length - 1, Math.floor(s.x / binWidth)));
        const driftHeight = snowDrift.length ? snowDrift[bin] : 6;
        const baseY = height - Math.min(9, driftHeight * 0.35);

        const r1 = 12 * sc;
        const cy1 = -r1 * 0.85;
        const r2 = 8.4 * sc;
        const cy2 = cy1 - r1 * 0.78 - r2 * 0.76;

        const scarfColor = s.variant === 0 ? "#8a252c" : "#1d4431";
        const hatColor = s.variant === 0 ? "#1d4431" : "#8a252c";

        ctx.save();
        ctx.globalAlpha = meltAlpha;
        ctx.translate(s.x, baseY);
        ctx.rotate(s.wobbleAngle);
        ctx.scale(scaleX, scaleY);

        const drawSnowBall = (cy, r) => {
          ctx.save();
          ctx.shadowColor = "rgba(86, 112, 138, 0.3)";
          ctx.shadowBlur = 5;
          ctx.shadowOffsetY = 1;
          const grad = ctx.createRadialGradient(-r * 0.3, cy - r * 0.32, r * 0.12, 0, cy, r);
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.74, "#f4f8fc");
          grad.addColorStop(1, "#e2ecf5");
          ctx.beginPath();
          ctx.arc(0, cy, r, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
          ctx.strokeStyle = "rgba(138, 162, 186, 0.68)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        };

        // Stage 1+: Lower body snowball
        drawSnowBall(cy1, r1);

        if (s.stage >= 2) {
          // Twig arms behind upper body
          ctx.save();
          ctx.strokeStyle = "#6b4c38";
          ctx.lineWidth = 1.6 * sc;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-r1 * 0.76, cy1 - r1 * 0.25);
          ctx.lineTo(-r1 * 1.5, cy1 - r1 * 0.85);
          ctx.moveTo(-r1 * 1.24, cy1 - r1 * 0.64);
          ctx.lineTo(-r1 * 1.44, cy1 - r1 * 1.04);
          ctx.moveTo(r1 * 0.76, cy1 - r1 * 0.25);
          ctx.lineTo(r1 * 1.5, cy1 - r1 * 0.85);
          ctx.moveTo(r1 * 1.24, cy1 - r1 * 0.64);
          ctx.lineTo(r1 * 1.44, cy1 - r1 * 1.04);
          ctx.stroke();
          ctx.restore();

          // Upper head snowball
          drawSnowBall(cy2, r2);
        }

        if (s.stage >= 3) {
          // Scarf around neck + tail
          const neckY = cy2 + r2 * 0.76;
          ctx.save();
          ctx.fillStyle = scarfColor;
          ctx.strokeStyle = "#d8c27d";
          ctx.lineWidth = 0.65 * sc;
          ctx.beginPath();
          ctx.roundRect(-r2 * 0.92, neckY - 2 * sc, r2 * 1.84, 4.3 * sc, 2 * sc);
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.roundRect(r2 * 0.2, neckY + 1.2 * sc, 3.8 * sc, 8.6 * sc, 1.5 * sc);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          // Coat buttons
          ctx.fillStyle = "#2e2b2a";
          ctx.beginPath();
          ctx.arc(0, cy1 - r1 * 0.14, 1.35 * sc, 0, Math.PI * 2);
          ctx.arc(0, cy1 + r1 * 0.28, 1.35 * sc, 0, Math.PI * 2);
          ctx.fill();

          // Eyes
          ctx.fillStyle = "#2e2b2a";
          ctx.beginPath();
          ctx.arc(-2.6 * sc, cy2 - 1.6 * sc, 1.05 * sc, 0, Math.PI * 2);
          ctx.arc(2.6 * sc, cy2 - 1.6 * sc, 1.05 * sc, 0, Math.PI * 2);
          ctx.fill();

          // Carrot nose
          ctx.fillStyle = "#e67e22";
          ctx.beginPath();
          ctx.moveTo(0.2 * sc, cy2 + 0.1 * sc);
          ctx.lineTo(6.4 * sc, cy2 + 1.1 * sc);
          ctx.lineTo(0.2 * sc, cy2 + 2.1 * sc);
          ctx.closePath();
          ctx.fill();

          // Classic Top Hat with gold ribbon band
          const hatBottomY = cy2 - r2 * 0.78;
          ctx.save();
          ctx.fillStyle = hatColor;
          ctx.strokeStyle = "rgba(28, 26, 25, 0.35)";
          ctx.lineWidth = 0.6 * sc;
          // Hat brim
          ctx.beginPath();
          ctx.roundRect(-r2 * 0.96, hatBottomY - 1.6 * sc, r2 * 1.92, 2.3 * sc, 1 * sc);
          ctx.fill();
          ctx.stroke();
          // Hat crown
          ctx.beginPath();
          ctx.roundRect(-r2 * 0.64, hatBottomY - 9.4 * sc, r2 * 1.28, 8.2 * sc, 1.4 * sc);
          ctx.fill();
          ctx.stroke();
          // Gold ribbon
          ctx.fillStyle = "#d8c27d";
          ctx.fillRect(-r2 * 0.62, hatBottomY - 3.6 * sc, r2 * 1.24, 1.8 * sc);
          ctx.restore();
        }

        ctx.restore();
      }
    }

    function drawSparkles(dt) {
      if (sparkleParticles.length === 0) {
        return;
      }

      ctx.save();
      for (let i = sparkleParticles.length - 1; i >= 0; i -= 1) {
        const p = sparkleParticles[i];
        p.life -= dt;
        if (p.life <= 0) {
          sparkleParticles.splice(i, 1);
          continue;
        }
        p.vy += 85 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += dt * 2.5;
        const alpha = Math.max(0, p.life / p.maxLife);
        const r = p.size * (0.6 + 0.4 * alpha);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#f2ce72";
        ctx.strokeStyle = "#b99038";
        ctx.lineWidth = 0.45;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.28, -r * 0.28);
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.28, r * 0.28);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.28, r * 0.28);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-r * 0.28, -r * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    function renderFrame(timestamp) {
      if (isPaused || document.hidden) {
        rafId = null;
        return;
      }

      if (!lastTimestamp) {
        lastTimestamp = timestamp;
      }
      const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      lastTimestamp = timestamp;
      frameCount += 1;

      ctx.clearRect(0, 0, width, height);

      const timeSec = timestamp * 0.001;

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        flake.y += flake.speedY * dt;
        flake.x +=
          (flake.driftSpeed + Math.sin(timeSec * flake.swayFreq + flake.phase) * flake.swayAmp) *
          dt;

        if (flake.x < -16) flake.x = width + 16;
        if (flake.x > width + 16) flake.x = -16;

        const bin = Math.max(0, Math.min(snowDrift.length - 1, Math.floor(flake.x / binWidth)));
        const floorY =
          SEASONAL_CHRISTMAS_CONFIG.enableSnowAccumulation && snowDrift.length
            ? height - snowDrift[bin]
            : height;

        if (flake.y >= floorY) {
          depositSnow(flake.x, flake.radius);
          if (cornerScene && flake.x > width * 0.62 && sceneSnowPile < 1) {
            sceneSnowPile = Math.min(1, sceneSnowPile + 0.024);
          }
          flakes[i] = createFlake(true);
          continue;
        }

        if (flake.isCrystal) {
          flake.rotation += flake.rotSpeed * dt;
          const halfSize = flake.size * 0.5;
          ctx.save();
          ctx.translate(flake.x, flake.y);
          ctx.rotate(flake.rotation);
          ctx.globalAlpha = flake.alpha;
          ctx.drawImage(
            crystalSprites[flake.spriteIndex],
            -halfSize,
            -halfSize,
            flake.size,
            flake.size
          );
          ctx.restore();
        } else {
          ctx.save();
          ctx.shadowColor = "rgba(116, 138, 158, 0.32)";
          ctx.shadowBlur = 3;
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
          ctx.fill();
          ctx.restore();
        }
      }

      if (puffParticles.length > 0) {
        ctx.save();
        ctx.shadowColor = "rgba(116, 138, 158, 0.34)";
        ctx.shadowBlur = 3;
        for (let i = puffParticles.length - 1; i >= 0; i -= 1) {
          const p = puffParticles[i];
          p.life -= dt;
          if (p.life <= 0) {
            puffParticles.splice(i, 1);
            continue;
          }
          p.vy += 220 * dt;
          p.vx *= Math.max(0, 1 - 1.8 * dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const alpha = Math.max(0, (p.life / p.maxLife) * 0.9);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.fill();
        }
        ctx.restore();
      }

      if (cornerScene && sceneSnowPile < 1) {
        sceneSnowPile = Math.min(1, sceneSnowPile + dt * 0.045);
        if (frameCount % 6 === 0) {
          cornerScene.style.setProperty("--snow-pile", sceneSnowPile.toFixed(3));
        }
      }

      if (frameCount % 8 === 0) {
        smoothDrift();
      }
      drawSnowmen(dt);
      drawSparkles(dt);
      drawDrift();

      rafId = window.requestAnimationFrame(renderFrame);
    }

    let starTimeoutId = null;
    let starHideTimeoutId = null;

    function clearStarTimers() {
      if (starTimeoutId !== null) {
        window.clearTimeout(starTimeoutId);
        starTimeoutId = null;
      }
      if (starHideTimeoutId !== null) {
        window.clearTimeout(starHideTimeoutId);
        starHideTimeoutId = null;
      }
      cornerScene?.classList.remove("is-star-shining");
    }

    function scheduleBethlehemStar(isInitial = false) {
      if (!cornerScene || isPaused || document.hidden) {
        return;
      }

      clearStarTimers();
      const delay = isInitial
        ? 2800 + Math.random() * 2700
        : 8000 + Math.random() * 11000;

      starTimeoutId = window.setTimeout(() => {
        if (!cornerScene || isPaused || document.hidden) {
          return;
        }

        cornerScene.classList.add("is-star-shining");
        const shineDuration = 4800 + Math.random() * 2200;

        starHideTimeoutId = window.setTimeout(() => {
          cornerScene?.classList.remove("is-star-shining");
          scheduleBethlehemStar(false);
        }, shineDuration);
      }, delay);
    }

    function createChurchSchoolSantaController() {
      const csSection = document.getElementById("church-school");
      if (!csSection || !SEASONAL_CHRISTMAS_CONFIG.enableCsSantaSleigh) {
        return null;
      }

      const sleigh = document.createElement("div");
      sleigh.className = "christmas-santa-sleigh";
      sleigh.setAttribute("aria-hidden", "true");
      sleigh.innerHTML = `
        <svg viewBox="0 0 260 88" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Trailing gold starlight dust -->
          <g class="santa-sparkle" fill="#d8c27d">
            <path d="M18 52 L19.4 55.6 L23 57 L19.4 58.4 L18 62 L16.6 58.4 L13 57 L16.6 55.6 Z"/>
            <path d="M38 42 L39 44.5 L41.5 45.5 L39 46.5 L38 49 L37 46.5 L34.5 45.5 L37 44.5 Z" opacity="0.88"/>
            <path d="M50 61 L50.9 63.1 L53 64 L50.9 64.9 L50 67 L49.1 64.9 L47 64 L49.1 63.1 Z" opacity="0.8"/>
            <circle cx="29" cy="49" r="1.4" opacity="0.72"/>
            <circle cx="44" cy="54" r="1.2" opacity="0.65"/>
            <circle cx="10" cy="60" r="1.1" opacity="0.55"/>
          </g>

          <!-- Reins connecting sleigh to reindeer -->
          <path d="M116 47 Q154 55 186 46" stroke="#c8ad64" stroke-width="0.9" stroke-dasharray="2 1" opacity="0.8"/>
          <path d="M116 48 Q174 58 232 45" stroke="#c8ad64" stroke-width="0.95" opacity="0.85"/>

          <!-- Gift Sack -->
          <path d="M68 49 C64 40 69 32 77 32 C84 32 88 38 87 49 Z" fill="#1d4431" stroke="#cfb879" stroke-width="0.9"/>
          <path d="M74 32 Q77 29 80 32" stroke="#d8c27d" stroke-width="1.2" stroke-linecap="round"/>

          <!-- Santa -->
          <circle cx="103" cy="34" r="5" fill="#f7dfd0"/>
          <!-- Santa Beard -->
          <path d="M100 35.5 Q104 43 108.5 36.5 Q105 39 100 35.5 Z" fill="#ffffff"/>
          <!-- Santa Hat & Pom-pom -->
          <path d="M97.5 32.5 Q101 23 111 26 L106.5 32.5 Z" fill="#8a252c"/>
          <rect x="97" y="31.5" width="10.5" height="2.4" rx="1.2" fill="#ffffff"/>
          <circle cx="111.5" cy="26.5" r="2" fill="#ffffff"/>
          <!-- Santa Coat & Arm -->
          <path d="M93 50 C93 40 98 37 104 37 C109 37 112 42 111 50 Z" fill="#8a252c" stroke="#f7f1e8" stroke-width="0.8"/>
          <path d="M106 42 L116 47" stroke="#8a252c" stroke-width="3" stroke-linecap="round"/>

          <!-- Sleigh Body & Gold Runners -->
          <path d="M60 44 C62 56 72 64 90 64 L118 64 C126 64 130 57 128 49 C125 51 121 51 117 48 L88 49 C78 49 69 44 60 44 Z" fill="#8a252c" stroke="#d8c27d" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M66 53 Q95 57 123 53" stroke="#d8c27d" stroke-width="0.85" opacity="0.8"/>
          <path d="M55 68 Q62 72 72 72 L124 72 C133 72 138 67 135 61 C133 64 130 66 125 66" stroke="#d5be7d" stroke-width="2" stroke-linecap="round"/>
          <line x1="80" y1="64" x2="78" y2="72" stroke="#d5be7d" stroke-width="1.6"/>
          <line x1="112" y1="64" x2="114" y2="72" stroke="#d5be7d" stroke-width="1.6"/>

          <!-- Back Reindeer (subtle darker silhouette for depth) -->
          <g transform="translate(-36, 4)" opacity="0.9">
            <path d="M198 48 C202 44 214 43 221 47 L229 36 C231 33 235 33 238 35 L244 37 C246 38 245 41 242 42 L234 42 L226 52 C222 55 210 56 202 53 Z" fill="#4f3325"/>
            <path d="M224 52 L236 62 M219 53 L226 64 M205 53 L194 63 M201 51 L188 59" stroke="#4f3325" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M233 34 L229 25 M233 30 L236 26 M236 34 L239 27" stroke="#c8b06d" stroke-width="1.15" stroke-linecap="round"/>
          </g>

          <!-- Lead Reindeer (Rudolph) -->
          <g>
            <!-- Tail -->
            <path d="M196 47 Q190 45 191 42" stroke="#624130" stroke-width="2.2" stroke-linecap="round"/>
            <!-- Body, Neck & Head -->
            <path d="M196 48 C201 43 214 42 222 46 L231 34 C233 31 238 31 241 33 L249 36 C251 37 250 41 246 41.5 L237 41.5 L228 52 C223 55 209 56 200 53 Z" fill="#624130" stroke="#c8b06d" stroke-width="0.7" stroke-linejoin="round"/>
            <!-- Galloping Legs -->
            <path d="M225 52 L239 62 M220 53 L228 65 M204 53 L192 64 M200 51 L185 59" stroke="#624130" stroke-width="2.4" stroke-linecap="round"/>
            <!-- Gold Antlers -->
            <path d="M235 32 L231 22 M235 28 L238 24 M239 32 L242 23 M239 27 L244 25" stroke="#d8c27d" stroke-width="1.25" stroke-linecap="round"/>
            <!-- Gold Collar & Bell -->
            <path d="M226 42 Q231 45 234 43" stroke="#d8c27d" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="231" cy="46" r="1.4" fill="#f3d889"/>
            <!-- Glowing Red Nose -->
            <circle class="santa-rudolph-nose" cx="250" cy="38.5" r="2.1" fill="#e03e3e"/>
          </g>
        </svg>
      `;
      document.body.append(sleigh);

      let isCsVisible = window.location.hash === "#church-school";
      let flightTimerId = null;
      let finishTimerId = null;

      const clearFlightTimers = () => {
        if (flightTimerId !== null) {
          window.clearTimeout(flightTimerId);
          flightTimerId = null;
        }
        if (finishTimerId !== null) {
          window.clearTimeout(finishTimerId);
          finishTimerId = null;
        }
      };

      const stop = () => {
        clearFlightTimers();
        sleigh.classList.remove("is-flying");
      };

      const scheduleFlight = (delayMs) => {
        if (isPaused || document.hidden || !isCsVisible) {
          return;
        }

        clearFlightTimers();
        flightTimerId = window.setTimeout(() => {
          if (isPaused || document.hidden || !isCsVisible) {
            return;
          }

          sleigh.classList.remove("is-flying");
          void sleigh.offsetWidth;
          sleigh.classList.add("is-flying");

          finishTimerId = window.setTimeout(() => {
            sleigh.classList.remove("is-flying");
            if (isCsVisible && !isPaused && !document.hidden) {
              scheduleFlight(16000 + Math.random() * 8000);
            }
          }, 9700);
        }, delayMs);
      };

      const sync = () => {
        sleigh.classList.toggle("is-paused", isPaused);
        if (isPaused || document.hidden || !isCsVisible) {
          stop();
        } else if (!sleigh.classList.contains("is-flying") && flightTimerId === null) {
          scheduleFlight(700);
        }
      };

      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (!entry) return;
            isCsVisible = entry.isIntersecting;
            if (isCsVisible) {
              if (!isPaused && !document.hidden && !sleigh.classList.contains("is-flying") && flightTimerId === null) {
                scheduleFlight(700);
              }
            } else {
              stop();
            }
          },
          { threshold: 0.25 }
        );
        observer.observe(csSection);
      }

      return { sync, stop };
    }

    const santaController = createChurchSchoolSantaController();

    function syncSnowState() {
      canvas.classList.toggle("is-paused", isPaused);
      cornerScene?.classList.toggle("is-paused", isPaused);
      toggleBtn.classList.toggle("is-paused", isPaused);
      toggleBtn.setAttribute("aria-pressed", String(!isPaused));
      toggleBtn.setAttribute("aria-label", isPaused ? labels.on : labels.off);
      toggleBtn.title = isPaused ? labels.on : labels.off;

      if (isPaused) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        clearStarTimers();
        santaController?.sync();
        puffParticles.length = 0;
        sparkleParticles.length = 0;
        ctx.clearRect(0, 0, width, height);
      } else if (!document.hidden && rafId === null) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(renderFrame);
        scheduleBethlehemStar(true);
        santaController?.sync();
      } else {
        santaController?.sync();
      }
    }

    let lastSweepX = null;
    let lastSweepY = null;
    let lastSweepTime = 0;

    function handleSweepMove(clientX, clientY) {
      const now = performance.now();
      if (now - lastSweepTime < 12) {
        return;
      }

      if (lastSweepX === null || lastSweepY === null || now - lastSweepTime > 260) {
        lastSweepX = clientX;
        lastSweepY = clientY;
        lastSweepTime = now;
        return;
      }

      const dx = clientX - lastSweepX;
      const dy = clientY - lastSweepY;
      if (Math.hypot(dx, dy) < 3) {
        return;
      }

      lastSweepX = clientX;
      lastSweepY = clientY;
      lastSweepTime = now;
      sweepSnowAt(clientX, clientY, dx, dy, false);
    }

    if (SEASONAL_CHRISTMAS_CONFIG.enableSnowSweep) {
      window.addEventListener(
        "pointermove",
        (event) => {
          handleSweepMove(event.clientX, event.clientY);
        },
        { passive: true }
      );

      window.addEventListener(
        "pointerdown",
        (event) => {
          lastSweepX = event.clientX;
          lastSweepY = event.clientY;
          lastSweepTime = performance.now();
          sweepSnowAt(event.clientX, event.clientY, 0, -4, true);
        },
        { passive: true }
      );

      window.addEventListener(
        "touchmove",
        (event) => {
          const touch = event.touches?.[0];
          if (!touch) return;
          handleSweepMove(touch.clientX, touch.clientY);
        },
        { passive: true }
      );
    }

    toggleBtn.addEventListener("click", () => {
      isPaused = !isPaused;
      try {
        window.sessionStorage.setItem(pauseStorageKey, isPaused ? "1" : "0");
      } catch (error) {
        // Ignore storage write failures.
      }
      syncSnowState();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        clearStarTimers();
        santaController?.stop();
      } else if (!isPaused && rafId === null) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(renderFrame);
        scheduleBethlehemStar(true);
        santaController?.sync();
      }
    });

    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();
    syncSnowState();
  }

  initSeasonalPopup();
  initChristmasSnow();
});
