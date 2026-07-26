/* ==========================================================================
   Instructional Methods, Techniques and Strategies - Application Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  let slidesData = [];
  let currentSlideIndex = 0;
  let isVisualMode = true;
  let isAutoPlay = false;
  let autoPlayTimer = null;
  const AUTO_PLAY_INTERVAL = 6000; // 6 seconds per slide

  // DOM Elements
  const currentSlideNumEl = document.getElementById('currentSlideNum');
  const totalSlidesNumEl = document.getElementById('totalSlidesNum');
  const activeSlideImage = document.getElementById('activeSlideImage');
  const textSlideView = document.getElementById('textSlideView');
  const visualSlideView = document.getElementById('visualSlideView');
  const textSlideTag = document.getElementById('textSlideTag');
  const textSlideHeading = document.getElementById('textSlideHeading');
  const textSlideBody = document.getElementById('textSlideBody');
  const progressBarFill = document.getElementById('progressBarFill');
  const progressBarContainer = document.getElementById('progressBarContainer');

  // Controls & Buttons
  const btnPrevSlide = document.getElementById('btnPrevSlide');
  const btnNextSlide = document.getElementById('btnNextSlide');
  const btnPrevDock = document.getElementById('btnPrevDock');
  const btnNextDock = document.getElementById('btnNextDock');
  const btnFirstSlide = document.getElementById('btnFirstSlide');
  const btnLastSlide = document.getElementById('btnLastSlide');
  const btnToggleMode = document.getElementById('btnToggleMode');
  const modeLabel = document.getElementById('modeLabel');
  const btnAutoPlay = document.getElementById('btnAutoPlay');
  const btnGridModal = document.getElementById('btnGridModal');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const btnToggleThumbs = document.getElementById('btnToggleThumbs');

  // Drawers & Modals
  const thumbnailDrawer = document.getElementById('thumbnailDrawer');
  const thumbnailStrip = document.getElementById('thumbnailStrip');
  const gridModal = document.getElementById('gridModal');
  const gridContainer = document.getElementById('gridContainer');
  const btnCloseGridModal = document.getElementById('btnCloseGridModal');

  // Fetch Slides Data
  fetch('slides.json')
    .then(res => res.json())
    .then(data => {
      slidesData = data;
      initApp();
    })
    .catch(err => {
      console.error('Error loading slides.json:', err);
    });

  function initApp() {
    totalSlidesNumEl.textContent = slidesData.length;
    renderThumbnails();
    renderGridModal();
    goToSlide(0);
    setupEventListeners();
  }

  // Render Slide
  function goToSlide(index) {
    if (index < 0) index = 0;
    if (index >= slidesData.length) index = slidesData.length - 1;

    currentSlideIndex = index;
    const slide = slidesData[currentSlideIndex];

    // Update Counter & Badge
    currentSlideNumEl.textContent = slide.id;

    // Update Progress Bar
    const progressPercent = ((currentSlideIndex + 1) / slidesData.length) * 100;
    progressBarFill.style.width = `${progressPercent}%`;

    // Fade effect transition
    activeSlideImage.style.opacity = '0';
    setTimeout(() => {
      activeSlideImage.src = slide.image;
      activeSlideImage.style.opacity = '1';
    }, 150);

    // Update Text View Content
    textSlideTag.textContent = `Slide ${slide.id} of ${slidesData.length}`;
    
    if (slide.texts && slide.texts.length > 0) {
      textSlideHeading.textContent = slide.texts[0];
      
      let htmlContent = '';
      if (slide.texts.length > 1) {
        htmlContent += '<ul>';
        for (let i = 1; i < slide.texts.length; i++) {
          htmlContent += `<li>${escapeHtml(slide.texts[i])}</li>`;
        }
        htmlContent += '</ul>';
      } else {
        htmlContent = `<p>${escapeHtml(slide.texts[0])}</p>`;
      }
      textSlideBody.innerHTML = htmlContent;
    } else {
      textSlideHeading.textContent = `Slide ${slide.id}`;
      textSlideBody.innerHTML = `<p>High Definition Slide View ${slide.id}</p>`;
    }

    // Update Thumbnails selection
    updateActiveThumbnails();
  }

  function nextSlide() {
    if (currentSlideIndex < slidesData.length - 1) {
      goToSlide(currentSlideIndex + 1);
    } else if (isAutoPlay) {
      goToSlide(0); // loop around in autoplay
    }
  }

  function prevSlide() {
    if (currentSlideIndex > 0) {
      goToSlide(currentSlideIndex - 1);
    }
  }

  // Render Thumbnail Strip
  function renderThumbnails() {
    thumbnailStrip.innerHTML = '';
    slidesData.forEach((slide, idx) => {
      const thumb = document.createElement('div');
      thumb.className = `thumb-item ${idx === currentSlideIndex ? 'active' : ''}`;
      thumb.dataset.index = idx;
      thumb.innerHTML = `
        <img src="${slide.image}" alt="Slide ${slide.id}" loading="lazy">
        <span class="thumb-number">${slide.id}</span>
      `;
      thumb.addEventListener('click', () => {
        goToSlide(idx);
      });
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

  // Render Grid Modal
  function renderGridModal() {
    gridContainer.innerHTML = '';
    slidesData.forEach((slide, idx) => {
      const card = document.createElement('div');
      card.className = `grid-card ${idx === currentSlideIndex ? 'active' : ''}`;
      card.innerHTML = `
        <img class="grid-card-img" src="${slide.image}" alt="Slide ${slide.id}" loading="lazy" />
        <div class="grid-card-info">
          <span class="grid-card-num">Slide ${slide.id}</span>
          <span class="grid-card-title">${slide.texts[0] ? escapeHtml(slide.texts[0].substring(0, 25)) + '...' : ''}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        goToSlide(idx);
        closeGridModal();
      });
      gridContainer.appendChild(card);
    });
  }

  // Event Listeners
  function setupEventListeners() {
    // Navigation Click Events
    btnNextSlide.addEventListener('click', nextSlide);
    btnPrevSlide.addEventListener('click', prevSlide);
    btnNextDock.addEventListener('click', nextSlide);
    btnPrevDock.addEventListener('click', prevSlide);
    btnFirstSlide.addEventListener('click', () => goToSlide(0));
    btnLastSlide.addEventListener('click', () => goToSlide(slidesData.length - 1));

    // Progress Bar Click Jump
    progressBarContainer.addEventListener('click', (e) => {
      const rect = progressBarContainer.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const ratio = clickX / rect.width;
      const targetIndex = Math.floor(ratio * slidesData.length);
      goToSlide(targetIndex);
    });

    // View Mode Toggle (Visual vs Structured Text)
    btnToggleMode.addEventListener('click', toggleViewMode);

    // Auto Play Toggle
    btnAutoPlay.addEventListener('click', toggleAutoPlay);

    // Grid View Modal
    btnGridModal.addEventListener('click', openGridModal);
    btnCloseGridModal.addEventListener('click', closeGridModal);
    gridModal.addEventListener('click', (e) => {
      if (e.target === gridModal) closeGridModal();
    });

    // Fullscreen Toggle
    btnFullscreen.addEventListener('click', toggleFullscreen);

    // Thumbnail Drawer Toggle
    btnToggleThumbs.addEventListener('click', () => {
      thumbnailDrawer.classList.toggle('open');
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      // Ignore key events if inside modal or typing in input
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
          toggleViewMode();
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

    // Touch Swipe Support for Mobile & Tablets
    let touchStartX = 0;
    let touchEndX = 0;
    const stage = document.getElementById('presentationContainer');
    stage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      if (touchStartX - touchEndX > 50) nextSlide(); // Swipe left
      if (touchEndX - touchStartX > 50) prevSlide(); // Swipe right
    }, { passive: true });
  }

  function toggleViewMode() {
    isVisualMode = !isVisualMode;
    if (isVisualMode) {
      visualSlideView.classList.add('active');
      textSlideView.classList.remove('active');
      modeLabel.textContent = 'Visual Mode';
      btnToggleMode.classList.remove('active');
    } else {
      visualSlideView.classList.remove('active');
      textSlideView.classList.add('active');
      modeLabel.textContent = 'Text Mode';
      btnToggleMode.classList.add('active');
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
