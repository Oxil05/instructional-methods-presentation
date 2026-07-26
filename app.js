/* ==========================================================================
   Instructional Methods, Techniques and Strategies - Application Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  let slidesData = [];
  let currentSlideIndex = 0;
  let isCustomDesignMode = true;
  let isAutoPlay = false;
  let autoPlayTimer = null;
  const AUTO_PLAY_INTERVAL = 7000;

  // DOM Elements
  const currentSlideNumEl = document.getElementById('currentSlideNum');
  const totalSlidesNumEl = document.getElementById('totalSlidesNum');
  const slideSectionTag = document.getElementById('slideSectionTag');
  const slideTitle = document.getElementById('slideTitle');
  const slideSubtitle = document.getElementById('slideSubtitle');
  const slideBulletsArea = document.getElementById('slideBulletsArea');
  const slideMainImage = document.getElementById('slideMainImage');
  const originalCanvaImage = document.getElementById('originalCanvaImage');
  const topProgressFill = document.getElementById('topProgressFill');

  // Views & Controls
  const customSlideView = document.getElementById('customSlideView');
  const originalSlideView = document.getElementById('originalSlideView');
  const btnPrevSlide = document.getElementById('btnPrevSlide');
  const btnNextSlide = document.getElementById('btnNextSlide');
  const btnPrevDock = document.getElementById('btnPrevDock');
  const btnNextDock = document.getElementById('btnNextDock');
  const btnFirstSlide = document.getElementById('btnFirstSlide');
  const btnLastSlide = document.getElementById('btnLastSlide');
  const btnToggleDesign = document.getElementById('btnToggleDesign');
  const designLabel = document.getElementById('designLabel');
  const btnAutoPlay = document.getElementById('btnAutoPlay');
  const btnGridModal = document.getElementById('btnGridModal');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const btnToggleThumbs = document.getElementById('btnToggleThumbs');

  // Drawer & Modal Elements
  const thumbnailDrawer = document.getElementById('thumbnailDrawer');
  const thumbnailStrip = document.getElementById('thumbnailStrip');
  const gridModal = document.getElementById('gridModal');
  const gridContainer = document.getElementById('gridContainer');
  const btnCloseGridModal = document.getElementById('btnCloseGridModal');

  // Load Custom Presentation Slides Data
  fetch('custom_slides.json')
    .then(res => res.json())
    .then(data => {
      slidesData = data;
      initApp();
    })
    .catch(err => {
      console.error('Error loading custom_slides.json:', err);
    });

  function initApp() {
    totalSlidesNumEl.textContent = slidesData.length;
    renderThumbnails();
    renderGridModal();
    goToSlide(0);
    setupEventListeners();
  }

  // Navigate to Slide Index
  function goToSlide(index) {
    if (index < 0) index = 0;
    if (index >= slidesData.length) index = slidesData.length - 1;

    currentSlideIndex = index;
    const slide = slidesData[currentSlideIndex];

    // Update Counter & Top Progress Bar
    currentSlideNumEl.textContent = slide.id;
    const progressPercent = ((currentSlideIndex + 1) / slidesData.length) * 100;
    topProgressFill.style.width = `${progressPercent}%`;

    // Populate Custom Layout Slide Content
    slideSectionTag.textContent = slide.section || 'INSTRUCTIONAL METHODS';
    slideTitle.textContent = slide.title || '';
    slideSubtitle.textContent = slide.subtitle || '';

    // Render Bullets
    slideBulletsArea.innerHTML = '';
    if (slide.bullets && slide.bullets.length > 0) {
      slide.bullets.forEach(bullet => {
        const bulletCard = document.createElement('div');
        bulletCard.className = 'bullet-card';
        bulletCard.innerHTML = formatBulletText(bullet);
        slideBulletsArea.appendChild(bulletCard);
      });
    }

    // Set Images (Custom Raw Image vs Original Slide PNG)
    slideMainImage.src = slide.image || `assets/slides/slide_${slide.id.toString().padStart(2, '0')}.png`;
    originalCanvaImage.src = `assets/slides/slide_${slide.id.toString().padStart(2, '0')}.png`;

    // Update Thumbnails Active State
    updateActiveThumbnails();
  }

  function nextSlide() {
    if (currentSlideIndex < slidesData.length - 1) {
      goToSlide(currentSlideIndex + 1);
    } else if (isAutoPlay) {
      goToSlide(0);
    }
  }

  function prevSlide() {
    if (currentSlideIndex > 0) {
      goToSlide(currentSlideIndex - 1);
    }
  }

  // Format Bullet Text for Rich Display
  function formatBulletText(text) {
    // If text starts with a number or letter prefix like '1. ', 'a. ', bold it
    const prefixMatch = text.match(/^([0-9]+\.|\w\.|•|-)\s*(.*)/);
    if (prefixMatch) {
      return `<strong>${escapeHtml(prefixMatch[1])}</strong> ${escapeHtml(prefixMatch[2])}`;
    }
    return escapeHtml(text);
  }

  // Render Thumbnail Strip
  function renderThumbnails() {
    thumbnailStrip.innerHTML = '';
    slidesData.forEach((slide, idx) => {
      const thumb = document.createElement('div');
      thumb.className = `thumb-item ${idx === currentSlideIndex ? 'active' : ''}`;
      thumb.dataset.index = idx;
      const imgPath = slide.image || `assets/slides/slide_${slide.id.toString().padStart(2, '0')}.png`;
      thumb.innerHTML = `
        <img src="${imgPath}" alt="Slide ${slide.id}" loading="lazy">
        <span class="thumb-number">${slide.id}</span>
      `;
      thumb.addEventListener('click', () => goToSlide(idx));
      thumbnailStrip.appendChild(thumb);
    });
  }

  function updateActiveThumbnails() {
    const thumbs = thumbnailStrip.querySelectorAll('.thumb-item');
    thumbs.forEach((t, idx) => {
      if (idx === currentSlideIndex) {
        t.classList.add('active');
        t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      } else {
        t.classList.remove('active');
      }
    });

    const gridCards = gridContainer.querySelectorAll('.grid-card');
    gridCards.forEach((c, idx) => {
      if (idx === currentSlideIndex) {
        c.classList.add('active');
      } else {
        c.classList.remove('active');
      }
    });
  }

  // Render Grid Overview Modal
  function renderGridModal() {
    gridContainer.innerHTML = '';
    slidesData.forEach((slide, idx) => {
      const card = document.createElement('div');
      card.className = `grid-card ${idx === currentSlideIndex ? 'active' : ''}`;
      const imgPath = slide.image || `assets/slides/slide_${slide.id.toString().padStart(2, '0')}.png`;
      card.innerHTML = `
        <img class="grid-card-img" src="${imgPath}" alt="Slide ${slide.id}" loading="lazy" />
        <div class="grid-card-info">
          <span class="grid-card-num">Slide ${slide.id} • ${slide.section}</span>
          <div class="grid-card-title">${escapeHtml(slide.title)}</div>
        </div>
      `;
      card.addEventListener('click', () => {
        goToSlide(idx);
        closeGridModal();
      });
      gridContainer.appendChild(card);
    });
  }

  // Setup Event Listeners
  function setupEventListeners() {
    btnNextSlide.addEventListener('click', nextSlide);
    btnPrevSlide.addEventListener('click', prevSlide);
    btnNextDock.addEventListener('click', nextSlide);
    btnPrevDock.addEventListener('click', prevSlide);
    btnFirstSlide.addEventListener('click', () => goToSlide(0));
    btnLastSlide.addEventListener('click', () => goToSlide(slidesData.length - 1));

    btnToggleDesign.addEventListener('click', toggleDesignMode);
    btnAutoPlay.addEventListener('click', toggleAutoPlay);
    btnGridModal.addEventListener('click', openGridModal);
    btnCloseGridModal.addEventListener('click', closeGridModal);

    gridModal.addEventListener('click', (e) => {
      if (e.target === gridModal) closeGridModal();
    });

    btnFullscreen.addEventListener('click', toggleFullscreen);

    btnToggleThumbs.addEventListener('click', () => {
      thumbnailDrawer.classList.toggle('open');
    });

    // Keyboard Hotkeys
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
        case ' ':
          e.preventDefault();
          nextSlide();
          break;
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault();
          prevSlide();
          break;
        case 'Home':
          e.preventDefault();
          goToSlide(0);
          break;
        case 'End':
          e.preventDefault();
          goToSlide(slidesData.length - 1);
          break;
        case 'f':
        case 'F':
          toggleFullscreen();
          break;
        case 'g':
        case 'G':
          if (gridModal.classList.contains('open')) closeGridModal();
          else openGridModal();
          break;
        case 't':
        case 'T':
          toggleDesignMode();
          break;
        case 'a':
        case 'A':
          toggleAutoPlay();
          break;
        case 'Escape':
          closeGridModal();
          break;
      }
    });

    // Touch Swipe Gesture Support
    let touchStartX = 0;
    let touchEndX = 0;
    const stage = document.getElementById('presentationContainer');
    stage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      if (touchStartX - touchEndX > 50) nextSlide();
      if (touchEndX - touchStartX > 50) prevSlide();
    }, { passive: true });
  }

  function toggleDesignMode() {
    isCustomDesignMode = !isCustomDesignMode;
    if (isCustomDesignMode) {
      customSlideView.classList.add('active');
      originalSlideView.classList.remove('active');
      designLabel.textContent = 'Custom HTML Design';
      btnToggleDesign.classList.remove('active');
    } else {
      customSlideView.classList.remove('active');
      originalSlideView.classList.add('active');
      designLabel.textContent = 'Original Canva HD';
      btnToggleDesign.classList.add('active');
    }
  }

  function toggleAutoPlay() {
    isAutoPlay = !isAutoPlay;
    if (isAutoPlay) {
      btnAutoPlay.classList.add('active');
      btnAutoPlay.innerHTML = '<i class="fa-solid fa-pause"></i>';
      autoPlayTimer = setInterval(nextSlide, AUTO_PLAY_INTERVAL);
    } else {
      btnAutoPlay.classList.remove('active');
      btnAutoPlay.innerHTML = '<i class="fa-solid fa-play"></i>';
      clearInterval(autoPlayTimer);
    }
  }

  function openGridModal() {
    gridModal.classList.add('open');
  }

  function closeGridModal() {
    gridModal.classList.remove('open');
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => console.error(err));
      btnFullscreen.innerHTML = '<i class="fa-solid fa-compress"></i>';
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        btnFullscreen.innerHTML = '<i class="fa-solid fa-expand"></i>';
      }
    }
  }

  function escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
});
