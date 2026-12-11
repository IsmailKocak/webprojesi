/* ==========================================================================
   TÜRK MUTFAĞI - 81 İLDE, 81 LEZZET
   Web Tasarım Dersi Projesi Ana JavaScript Dosyası (main.js)
   Saf (Vanilla) JavaScript - Temel ve Anlaşılır Kod Yapısı
   ========================================================================== */

// Sayfa içeriği tamamen yüklendiğinde kodları çalıştır
document.addEventListener('DOMContentLoaded', function () {
  console.log("Türk Mutfağı Web Projesi başarıyla yüklendi.");

  // ------------------------------------------------------------------------
  // 1. MOBİL MENÜ (HAMBURGER MENÜ) AÇMA / KAPAMA
  // ------------------------------------------------------------------------
  var hamburgerBtn = document.getElementById('hamburgerBtn');
  var navMenu = document.getElementById('navMenu');

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', function () {
      // 'open' sınıfını ekleyip çıkartarak menüyü göster/gizle
      navMenu.classList.toggle('open');

      // Erişilebilirlik için buton ikonu değiştirilebilir
      if (navMenu.classList.contains('open')) {
        hamburgerBtn.innerHTML = '✕';
      } else {
        hamburgerBtn.innerHTML = '☰';
      }
    });
  }

  // ------------------------------------------------------------------------
  // 2. GENEL ARAMA YÖNLENDİRMESİ (Hero Arama Kutusu ve Header Arama)
  // ------------------------------------------------------------------------
  var heroSearchForm = document.getElementById('heroSearchForm');
  var heroSearchInput = document.getElementById('heroSearchInput');

  if (heroSearchForm && heroSearchInput) {
    heroSearchForm.addEventListener('submit', function (event) {
      event.preventDefault(); // Sayfanın doğrudan yenilenmesini engelle
      var query = heroSearchInput.value.trim();
      if (query.length > 0) {
        try {
          sessionStorage.setItem('lastSearchQuery', query);
        } catch (err) {}
        // Arama sayfasına URL parametresi ile yönlendir (Örnek: arama.html?q=mant%C4%B1)
        window.location.href = './arama.html?q=' + encodeURIComponent(query);
      } else {
        heroSearchInput.focus();
      }
    });
  }

  // Kart listeleri için ortak sıralama yardımcı fonksiyonu (Ana Sayfa & Arama Sayfası)
  function getCardRating(card) {
    var attrRating = parseFloat(card.getAttribute('data-rating'));
    if (!isNaN(attrRating)) return attrRating;
    var metaEl = card.querySelector('.result-card-meta');
    if (metaEl) {
      var match = metaEl.textContent.match(/(\d+\.\d+)/);
      if (match) return parseFloat(match[1]);
    }
    return 0;
  }

  function sortCardsByCriteria(cardsArray, sortBy) {
    return cardsArray.slice().sort(function (a, b) {
      var titleA = a.getAttribute('data-title') || '';
      var titleB = b.getAttribute('data-title') || '';
      var cityA = a.getAttribute('data-city') || '';
      var cityB = b.getAttribute('data-city') || '';
      var ratingA = getCardRating(a);
      var ratingB = getCardRating(b);
      var orderA = parseInt(a.getAttribute('data-order'), 10) || 0;
      var orderB = parseInt(b.getAttribute('data-order'), 10) || 0;

      if (sortBy === 'rating-desc') {
        return ratingB - ratingA;
      } else if (sortBy === 'rating-asc') {
        return ratingA - ratingB;
      } else if (sortBy === 'name-asc') {
        return titleA.localeCompare(titleB, 'tr');
      } else if (sortBy === 'name-desc') {
        return titleB.localeCompare(titleA, 'tr');
      } else if (sortBy === 'city-asc') {
        return cityA.localeCompare(cityB, 'tr');
      }
      return orderA - orderB;
    });
  }

  // ------------------------------------------------------------------------
  // 2B. ANA SAYFA ÖNE ÇIKAN LEZZETLER: ARAMA, KATEGORİ FİLTRESİ VE SIRALAMA
  // ------------------------------------------------------------------------
  var featuredFoodGrid = document.getElementById('featuredFoodGrid');
  var featuredSearchInput = document.getElementById('featuredSearchInput');
  var featuredCategoryFilter = document.getElementById('featuredCategoryFilter');
  var featuredSortSelect = document.getElementById('featuredSortSelect');
  var featuredEmptyMsg = document.getElementById('featuredEmptyMsg');

  if (featuredFoodGrid && featuredSearchInput && featuredCategoryFilter && featuredSortSelect) {
    var featuredCards = Array.prototype.slice.call(featuredFoodGrid.querySelectorAll('.food-card'));

    function updateFeaturedDishes() {
      var searchText = featuredSearchInput.value.toLocaleLowerCase('tr-TR').trim();
      var selectedCategory = featuredCategoryFilter.value;
      var sortBy = featuredSortSelect.value;

      // 1. Ortak sıralama fonksiyonu ile kartları sırala
      var sortedCards = sortCardsByCriteria(featuredCards, sortBy);

      // 2. Arama ve kategori filtreleme mantığı + DOM sırasını güncelleme
      var visibleCount = 0;

      sortedCards.forEach(function (card) {
        var cardTitle = (card.getAttribute('data-title') || '').toLocaleLowerCase('tr-TR');
        var cardCity = (card.getAttribute('data-city') || '').toLocaleLowerCase('tr-TR');
        var cardCategory = card.getAttribute('data-category') || '';

        var matchesSearch = searchText === '' || cardTitle.indexOf(searchText) > -1 || cardCity.indexOf(searchText) > -1;
        var matchesCategory = selectedCategory === 'all' || cardCategory === selectedCategory;

        featuredFoodGrid.appendChild(card);

        if (matchesSearch && matchesCategory) {
          card.style.display = 'flex';
          visibleCount++;
        } else {
          card.style.display = 'none';
        }
      });

      if (featuredEmptyMsg) {
        featuredEmptyMsg.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    }

    featuredSearchInput.addEventListener('input', updateFeaturedDishes);
    featuredCategoryFilter.addEventListener('change', updateFeaturedDishes);
    featuredSortSelect.addEventListener('change', updateFeaturedDishes);
  }

  // ------------------------------------------------------------------------
  // 3. İL SEÇİMİ SAYFASI: CANLI ARAMA VE BÖLGE FİLTRELEME (iller.html)
  // ------------------------------------------------------------------------
  var citySearchInput = document.getElementById('citySearchInput');
  var cityButtons = document.querySelectorAll('.city-btn');
  var legendItems = document.querySelectorAll('.legend-item');
  var btnShowMore = document.getElementById('btnShowMore');
  var cityGrid = document.getElementById('cityGrid');
  var activeRegion = 'all';
  var isExpanded = false;

  // Arama, bölge ve "Tüm İlleri Göster" durumunu tek noktadan uygula
  function filterCities() {
    if (cityButtons.length === 0) return;

    var filterVal = citySearchInput ? citySearchInput.value.toLocaleLowerCase('tr-TR').trim() : '';

    cityButtons.forEach(function (btn) {
      var cityName = btn.textContent.toLocaleLowerCase('tr-TR');
      var btnRegion = btn.getAttribute('data-region');
      var isExtra = btn.classList.contains('extra-city');

      var matchesSearch = filterVal === '' || cityName.indexOf(filterVal) > -1;
      var matchesRegion = activeRegion === 'all' || btnRegion === activeRegion;
      // Arama yapılıyor veya bölge seçiliyse gizli ek iller de gösterilsin
      var matchesExpand = !isExtra || isExpanded || filterVal !== '' || activeRegion !== 'all';

      btn.style.display = (matchesSearch && matchesRegion && matchesExpand) ? 'block' : 'none';
    });
  }

  // Canlı İl Arama (Kullanıcı harf yazdıkça illeri filtreler)
  if (citySearchInput && cityButtons.length > 0) {
    citySearchInput.addEventListener('input', filterCities);
  }

  // Bölgeye Göre Filtreleme (Marmara, Ege, İç Anadolu vb.)
  if (legendItems.length > 0 && cityButtons.length > 0) {
    legendItems.forEach(function (legend) {
      legend.addEventListener('click', function () {
        activeRegion = this.getAttribute('data-region') || 'all';

        // Aktif sınıfını güncelle
        legendItems.forEach(function (item) { item.classList.remove('active'); });
        this.classList.add('active');

        filterCities();
      });
    });
  }

  // Tüm İlleri Göster / Gizle Butonu
  if (btnShowMore && cityGrid) {
    btnShowMore.addEventListener('click', function () {
      isExpanded = !isExpanded;
      filterCities();
      btnShowMore.textContent = isExpanded ? 'Daha Az İl Göster ▲' : 'Tüm İlleri Göster ▼';
    });
  }

  // Haritadaki SVG Bölgelerine Tıklama Olayı
  var svgRegions = document.querySelectorAll('.region-path');
  if (svgRegions.length > 0) {
    svgRegions.forEach(function (path) {
      path.addEventListener('click', function () {
        var regionName = this.getAttribute('data-region');

        // Eşleşen lejant öğesini bul ve tetikle
        legendItems.forEach(function (item) {
          if (item.getAttribute('data-region') === regionName) {
            item.click();
          }
        });

        // Kullanıcıyı liste alanına kaydır
        var listSec = document.getElementById('cityListSection');
        if (listSec) {
          listSec.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  // İl butonlarının her birini kendi ?il= parametresiyle il-detay.html sayfasına bağla
  if (cityButtons.length > 0) {
    cityButtons.forEach(function (btn) {
      var cleanCityName = btn.textContent.replace('★', '').trim();
      btn.setAttribute('href', 'il-detay.html?il=' + encodeURIComponent(cleanCityName));
    });
  }

  // ------------------------------------------------------------------------
  // 4. İL DETAY SAYFASI: DİNAMİK İL BİLGİSİ VE KATEGORİ FİLTRELEME (il-detay.html)
  // ------------------------------------------------------------------------
  var cityBannerTitle = document.querySelector('.city-banner-title');
  var cityBannerDesc = document.querySelector('.city-banner-desc');
  var cityBreadcrumbActive = document.querySelector('.breadcrumb-item.active');

  if (cityBannerTitle) {
    var detailParams = new URLSearchParams(window.location.search);
    var selectedCityParam = detailParams.get('il');
    if (selectedCityParam && selectedCityParam.trim() !== '') {
      var cityTitleText = selectedCityParam.trim();
      if (cityTitleText.toLocaleLowerCase('tr-TR') !== 'gaziantep') {
        cityBannerTitle.textContent = cityTitleText;
        if (cityBreadcrumbActive) {
          cityBreadcrumbActive.textContent = cityTitleText;
        }
        if (cityBannerDesc) {
          cityBannerDesc.textContent = cityTitleText + ' iline özgü yöresel yemekler ve geleneksel mutfak kültürü (Örnek şablon görünümü).';
        }
        document.title = cityTitleText + ' Yöresel Lezzetleri | Türk Mutfağı';
      }
    }
  }

  var filterPills = document.querySelectorAll('.filter-pill');
  var foodCards = document.querySelectorAll('.food-card[data-category]');

  if (filterPills.length > 0 && foodCards.length > 0) {
    filterPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        // Aktif sınıfını güncelle
        filterPills.forEach(function (p) { p.classList.remove('active'); });
        this.classList.add('active');

        var category = this.getAttribute('data-category');

        foodCards.forEach(function (card) {
          var cardCategory = card.getAttribute('data-category');
          if (category === 'all' || cardCategory === category) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // ------------------------------------------------------------------------
  // 5. YEMEK DETAY SAYFASI: SEKMELER (TABS) VE YAZDIR (yemek-detay.html)
  // ------------------------------------------------------------------------
  var tabButtons = document.querySelectorAll('.tab-btn');
  var tabPanes = document.querySelectorAll('.tab-pane');

  if (tabButtons.length > 0 && tabPanes.length > 0) {
    tabButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var targetTabId = this.getAttribute('data-tab');

        // Butonların aktifliğini değiştir
        tabButtons.forEach(function (btn) { btn.classList.remove('active'); });
        this.classList.add('active');

        // Sekme panellerini göster/gizle
        tabPanes.forEach(function (pane) {
          if (pane.id === targetTabId) {
            pane.classList.add('active');
          } else {
            pane.classList.remove('active');
          }
        });
      });
    });
  }

  // Tarifi Yazdır Butonu
  var btnPrintRecipe = document.getElementById('btnPrintRecipe');
  if (btnPrintRecipe) {
    btnPrintRecipe.addEventListener('click', function () {
      window.print();
    });
  }

  // ------------------------------------------------------------------------
  // 5B. YENİ KULLANICI ETKİLEŞİMİ: FAVORİ SİSTEMİ, MODAL, TOAST VE YORUMLAR
  // ------------------------------------------------------------------------
  var FAVORITES_KEY = 'turkMutfagiFavorites';
  var REVIEWS_KEY = 'turkMutfagiReviews';
  var toastTimer = null;

  function showToast(message) {
    var toast = document.getElementById('toastNotice');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toastNotice';
      toast.className = 'toast-notice';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2600);
  }

  function loadStoredArray(storageKey) {
    try {
      var raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      return [];
    }
  }

  function saveStoredArray(storageKey, list) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(list));
    } catch (err) {}
  }

  function isDishFavorited(title) {
    return loadStoredArray(FAVORITES_KEY).some(function (item) { return item.title === title; });
  }

  function toggleFavoriteItem(title, city, href) {
    var list = loadStoredArray(FAVORITES_KEY);
    var existingIndex = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].title === title) {
        existingIndex = i;
        break;
      }
    }

    var added = false;
    if (existingIndex > -1) {
      list.splice(existingIndex, 1);
    } else {
      list.push({ title: title, city: city, href: href || 'yemek-detay.html' });
      added = true;
    }

    saveStoredArray(FAVORITES_KEY, list);
    syncFavoriteUI();
    showToast(added ? (title + ' favorilerinize eklendi!') : (title + ' favorilerinizden çıkarıldı.'));
    return added;
  }

  // Üst menüye "Favorilerim (N)" butonu ve açılır modal ekle
  var navActions = document.querySelector('.nav-actions');
  var navFavBtn = null;
  var favoritesModalOverlay = null;
  var favoritesModalBody = null;

  if (navActions) {
    navFavBtn = document.createElement('button');
    navFavBtn.type = 'button';
    navFavBtn.className = 'nav-fav-btn';
    navFavBtn.id = 'openFavoritesBtn';
    navFavBtn.title = 'Favori Tariflerim';
    navActions.insertBefore(navFavBtn, navActions.firstChild);

    favoritesModalOverlay = document.createElement('div');
    favoritesModalOverlay.className = 'favorites-modal-overlay';
    favoritesModalOverlay.id = 'favoritesModal';

    var modalBox = document.createElement('div');
    modalBox.className = 'favorites-modal';
    modalBox.setAttribute('role', 'dialog');
    modalBox.setAttribute('aria-modal', 'true');
    modalBox.setAttribute('aria-labelledby', 'favModalTitle');

    var modalHeader = document.createElement('div');
    modalHeader.className = 'favorites-modal-header';
    var modalTitle = document.createElement('h3');
    modalTitle.id = 'favModalTitle';
    modalTitle.textContent = 'Favori Lezzetlerim';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'favorites-modal-close';
    closeBtn.id = 'closeFavoritesBtn';
    closeBtn.setAttribute('aria-label', 'Kapat');
    closeBtn.textContent = '✕';
    modalHeader.appendChild(modalTitle);
    modalHeader.appendChild(closeBtn);

    favoritesModalBody = document.createElement('div');
    favoritesModalBody.className = 'favorites-modal-body';
    favoritesModalBody.id = 'favoritesModalBody';

    modalBox.appendChild(modalHeader);
    modalBox.appendChild(favoritesModalBody);
    favoritesModalOverlay.appendChild(modalBox);
    document.body.appendChild(favoritesModalOverlay);

    navFavBtn.addEventListener('click', function () {
      renderFavoritesModal();
      favoritesModalOverlay.classList.add('open');
    });

    closeBtn.addEventListener('click', function () {
      favoritesModalOverlay.classList.remove('open');
    });

    favoritesModalOverlay.addEventListener('click', function (e) {
      if (e.target === favoritesModalOverlay) {
        favoritesModalOverlay.classList.remove('open');
      }
    });
  }

  function renderFavoritesModal() {
    if (!favoritesModalBody) return;
    var list = loadStoredArray(FAVORITES_KEY);
    favoritesModalBody.innerHTML = '';

    if (list.length === 0) {
      var emptyText = document.createElement('p');
      emptyText.style.color = 'var(--color-text-muted)';
      emptyText.style.textAlign = 'center';
      emptyText.textContent = 'Henüz favori listenize bir lezzet eklemediniz. Kartlardaki kalp simgesine tıklayabilirsiniz.';
      favoritesModalBody.appendChild(emptyText);
      return;
    }

    list.forEach(function (item) {
      var row = document.createElement('div');
      row.className = 'favorite-list-item';

      var info = document.createElement('div');
      var titleEl = document.createElement('strong');
      titleEl.textContent = item.title;
      var cityEl = document.createElement('div');
      cityEl.style.fontSize = '0.82rem';
      cityEl.style.color = 'var(--color-gold-hover)';
      cityEl.textContent = item.city;
      info.appendChild(titleEl);
      info.appendChild(cityEl);

      var actions = document.createElement('div');
      actions.className = 'favorite-list-actions';

      var viewLink = document.createElement('a');
      viewLink.href = item.href;
      viewLink.className = 'btn-detail';
      viewLink.textContent = 'Gör →';

      var removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn-remove-fav';
      removeBtn.textContent = 'Kaldır';
      removeBtn.addEventListener('click', function () {
        toggleFavoriteItem(item.title, item.city, item.href);
        renderFavoritesModal();
      });

      actions.appendChild(viewLink);
      actions.appendChild(removeBtn);
      row.appendChild(info);
      row.appendChild(actions);
      favoritesModalBody.appendChild(row);
    });
  }

  // Kartlara (food-card ve search-result-card) favori butonu ekle
  var allDishCards = document.querySelectorAll('.food-card, .search-result-card');
  allDishCards.forEach(function (card) {
    var titleNode = card.querySelector('.food-card-title, .result-card-title');
    var cityNode = card.querySelector('.food-card-city, .result-card-city');
    var linkNode = card.querySelector('.btn-detail, .btn-primary');
    if (!titleNode) return;

    var dishTitle = titleNode.textContent.trim();
    var dishCity = cityNode ? cityNode.textContent.trim() : 'Türkiye';
    var dishHref = linkNode ? linkNode.getAttribute('href') : 'yemek-detay.html';

    var favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'card-fav-btn';
    favBtn.setAttribute('data-fav-title', dishTitle);
    favBtn.setAttribute('aria-label', dishTitle + ' favorilere ekle');

    var imgWrap = card.querySelector('.food-card-img-wrap');
    if (imgWrap) {
      imgWrap.appendChild(favBtn);
    } else {
      card.appendChild(favBtn);
    }

    favBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      toggleFavoriteItem(dishTitle, dishCity, dishHref);
    });
  });

  // Yemek detay sayfasındaki Favorilere Ekle butonu
  var btnFavorite = document.getElementById('btnFavorite');
  if (btnFavorite) {
    btnFavorite.addEventListener('click', function () {
      var mainTitleEl = document.querySelector('.recipe-main-title');
      var cityTagEl = document.querySelector('.recipe-city-tag');
      var dishTitle = mainTitleEl ? mainTitleEl.textContent.trim() : 'Antep Baklavası';
      var dishCity = cityTagEl ? cityTagEl.textContent.replace(/[()]/g, '').trim() : 'Gaziantep';
      toggleFavoriteItem(dishTitle, dishCity, 'yemek-detay.html');
    });
  }

  function syncFavoriteUI() {
    var list = loadStoredArray(FAVORITES_KEY);
    if (navFavBtn) {
      navFavBtn.textContent = '❤️ Favorilerim (' + list.length + ')';
    }

    var cardFavBtns = document.querySelectorAll('.card-fav-btn');
    cardFavBtns.forEach(function (btn) {
      var title = btn.getAttribute('data-fav-title');
      var active = isDishFavorited(title);
      btn.textContent = active ? '❤️' : '🤍';
      btn.classList.toggle('active', active);
    });

    if (btnFavorite) {
      var mainTitleEl = document.querySelector('.recipe-main-title');
      var detailTitle = mainTitleEl ? mainTitleEl.textContent.trim() : 'Antep Baklavası';
      var activeDetail = isDishFavorited(detailTitle);
      btnFavorite.textContent = activeDetail ? '❤️ Favorilerden Çıkar' : '🤍 Favorilere Ekle';
      btnFavorite.classList.toggle('active', activeDetail);
    }
  }

  syncFavoriteUI();

  // Yemek Detay Sayfası: Yıldız Puanı Seçimi ve Yorum Ekleme Formu
  var reviewForm = document.getElementById('reviewForm');
  var starButtons = document.querySelectorAll('.star-pick-btn');
  var starRatingLabel = document.getElementById('starRatingLabel');
  var reviewsList = document.getElementById('reviewsList');
  var reviewCountBadge = document.getElementById('reviewCountBadge');
  var selectedRating = 5;
  var ratingLabels = {
    1: '1 / 5 (Geliştirilmeli)',
    2: '2 / 5 (Orta Altı)',
    3: '3 / 5 (İyi)',
    4: '4 / 5 (Çok İyi)',
    5: '5 / 5 (Mükemmel)'
  };

  function updateStarPicker(value) {
    starButtons.forEach(function (btn) {
      var btnVal = parseInt(btn.getAttribute('data-rating'), 10);
      btn.classList.toggle('active', btnVal <= value);
    });
    if (starRatingLabel) {
      starRatingLabel.textContent = ratingLabels[value] || '5 / 5';
    }
  }

  if (starButtons.length > 0) {
    starButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedRating = parseInt(this.getAttribute('data-rating'), 10) || 5;
        updateStarPicker(selectedRating);
      });
    });
  }

  function renderStoredReviews() {
    if (!reviewsList) return;
    var stored = loadStoredArray(REVIEWS_KEY);

    // Önceden eklenmiş dinamik yorumları temizle ve yeniden oluştur
    var dynamicNodes = reviewsList.querySelectorAll('.review-item.user-review');
    dynamicNodes.forEach(function (node) { node.remove(); });

    stored.slice().reverse().forEach(function (rev) {
      var item = document.createElement('div');
      item.className = 'review-item user-review';

      var head = document.createElement('div');
      head.className = 'review-item-head';
      var authorEl = document.createElement('strong');
      authorEl.textContent = rev.author;
      var starsEl = document.createElement('span');
      starsEl.className = 'review-stars';
      starsEl.textContent = '★'.repeat(rev.rating) + '☆'.repeat(5 - rev.rating);
      head.appendChild(authorEl);
      head.appendChild(starsEl);

      var textEl = document.createElement('p');
      textEl.className = 'review-item-text';
      textEl.textContent = rev.comment;

      var dateEl = document.createElement('span');
      dateEl.className = 'review-item-date';
      dateEl.textContent = rev.date;

      item.appendChild(head);
      item.appendChild(textEl);
      item.appendChild(dateEl);
      reviewsList.insertBefore(item, reviewsList.firstChild);
    });

    if (reviewCountBadge) {
      var totalCount = reviewsList.querySelectorAll('.review-item').length;
      reviewCountBadge.textContent = totalCount + ' Değerlendirme';
    }
  }

  if (reviewForm && reviewsList) {
    renderStoredReviews();

    reviewForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var authorInput = document.getElementById('reviewAuthorInput');
      var commentInput = document.getElementById('reviewCommentInput');
      var authorVal = authorInput ? authorInput.value.trim() : '';
      var commentVal = commentInput ? commentInput.value.trim() : '';

      if (authorVal === '' || commentVal === '') {
        showToast('Lütfen adınızı ve yorumunuzu yazınız.');
        return;
      }

      var existing = loadStoredArray(REVIEWS_KEY);
      existing.push({
        author: authorVal,
        rating: selectedRating,
        comment: commentVal,
        date: new Date().toLocaleDateString('tr-TR')
      });
      saveStoredArray(REVIEWS_KEY, existing);

      reviewForm.reset();
      selectedRating = 5;
      updateStarPicker(5);
      renderStoredReviews();
      showToast('Değerlendirmeniz eklendi, teşekkür ederiz!');
    });
  }

  // ------------------------------------------------------------------------
  // 6. ARAMA VE FİLTRELEME SAYFASI MANTIĞI (arama.html)
  // ------------------------------------------------------------------------
  var searchPageInput = document.getElementById('searchPageInput');
  var searchPageBtn = document.getElementById('searchPageBtn');
  var resultsListContainer = document.getElementById('resultsListContainer');
  var searchResultCards = Array.prototype.slice.call(document.querySelectorAll('.search-result-card'));
  var filterCitySelect = document.getElementById('filterCitySelect');
  var filterCatSelect = document.getElementById('filterCatSelect');
  var searchSortSelect = document.getElementById('searchSortSelect');
  var filterDiffBoxes = document.querySelectorAll('.filter-diff-check');
  var btnClearFilters = document.getElementById('btnClearFilters');
  var searchResultTitle = document.getElementById('searchResultTitle');
  var searchEmptyMsg = document.getElementById('searchEmptyMsg');
  var citySearchSuggestion = document.getElementById('citySearchSuggestion');

  // Varsayılan sırayı koruyabilmek için her karta sıra numarası ata
  searchResultCards.forEach(function (card, idx) {
    if (!card.getAttribute('data-order')) {
      card.setAttribute('data-order', String(idx + 1));
    }
  });

  // Türkiye'nin 81 ili (Aramada il adı yazıldığında doğrudan il sayfasına yönlendirme önerisi için)
  var allTurkishCities = [
    'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Amasya', 'Ankara', 'Antalya', 'Artvin', 'Aydın',
    'Balıkesir', 'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı',
    'Çorum', 'Denizli', 'Diyarbakır', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir',
    'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari', 'Hatay', 'Isparta', 'Mersin', 'İstanbul',
    'İzmir', 'Kars', 'Kastamonu', 'Kayseri', 'Kırklareli', 'Kırşehir', 'Kocaeli', 'Konya',
    'Kütahya', 'Malatya', 'Manisa', 'Kahramanmaraş', 'Mardin', 'Muğla', 'Muş', 'Nevşehir',
    'Niğde', 'Ordu', 'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Tekirdağ',
    'Tokat', 'Trabzon', 'Tunceli', 'Şanlıurfa', 'Uşak', 'Van', 'Yozgat', 'Zonguldak',
    'Aksaray', 'Bayburt', 'Karaman', 'Kırıkkale', 'Batman', 'Şırnak', 'Bartın', 'Ardahan',
    'Iğdır', 'Yalova', 'Karabük', 'Kilis', 'Osmaniye', 'Düzce'
  ];

  // URL'deki ?q= parametresini (veya yedek sessionStorage değerini) al
  var urlParams = new URLSearchParams(window.location.search);
  var searchQuery = urlParams.get('q');

  if (searchQuery === null) {
    try {
      var storedQuery = sessionStorage.getItem('lastSearchQuery');
      if (storedQuery) {
        searchQuery = storedQuery;
        sessionStorage.removeItem('lastSearchQuery');
      }
    } catch (err) {}
  } else {
    try {
      sessionStorage.removeItem('lastSearchQuery');
    } catch (err) {}
  }

  if (searchPageInput && searchQuery !== null) {
    searchPageInput.value = searchQuery;
  }

  function updateCitySuggestion(queryVal) {
    if (!citySearchSuggestion) return;
    citySearchSuggestion.innerHTML = '';

    if (queryVal === '') {
      citySearchSuggestion.style.display = 'none';
      return;
    }

    var matchedCity = null;
    for (var i = 0; i < allTurkishCities.length; i++) {
      if (allTurkishCities[i].toLocaleLowerCase('tr-TR').indexOf(queryVal) > -1) {
        matchedCity = allTurkishCities[i];
        break;
      }
    }

    if (matchedCity) {
      var msgText = document.createElement('span');
      msgText.textContent = matchedCity + ' ilinin yöresel yemek sayfasını incelemek ister misiniz? ';
      var cityLink = document.createElement('a');
      cityLink.href = 'il-detay.html?il=' + encodeURIComponent(matchedCity);
      cityLink.className = 'btn-detail';
      cityLink.textContent = matchedCity + ' Sayfasına Git →';
      citySearchSuggestion.appendChild(msgText);
      citySearchSuggestion.appendChild(cityLink);
      citySearchSuggestion.style.display = 'block';
    } else {
      citySearchSuggestion.style.display = 'none';
    }
  }

  function applySearchFilters() {
    if (!searchResultCards.length) return;

    var queryVal = searchPageInput ? searchPageInput.value.toLocaleLowerCase('tr-TR').trim() : '';
    var cityVal = filterCitySelect ? filterCitySelect.value.toLocaleLowerCase('tr-TR') : 'all';
    var catVal = filterCatSelect ? filterCatSelect.value.toLocaleLowerCase('tr-TR') : 'all';

    updateCitySuggestion(queryVal);

    // Seçili zorluk seviyelerini al
    var checkedDiffs = [];
    if (filterDiffBoxes.length > 0) {
      filterDiffBoxes.forEach(function (box) {
        if (box.checked) {
          checkedDiffs.push(box.value.toLocaleLowerCase('tr-TR'));
        }
      });
    }

    var visibleCount = 0;
    var sortBy = searchSortSelect ? searchSortSelect.value : 'default';
    var orderedCards = sortCardsByCriteria(searchResultCards, sortBy);

    orderedCards.forEach(function (card) {
      if (resultsListContainer) {
        resultsListContainer.appendChild(card);
      }
      var title = card.getAttribute('data-title') ? card.getAttribute('data-title').toLocaleLowerCase('tr-TR') : '';
      var city = card.getAttribute('data-city') ? card.getAttribute('data-city').toLocaleLowerCase('tr-TR') : '';
      var cat = card.getAttribute('data-category') ? card.getAttribute('data-category').toLocaleLowerCase('tr-TR') : '';
      var diff = card.getAttribute('data-difficulty') ? card.getAttribute('data-difficulty').toLocaleLowerCase('tr-TR') : '';

      var matchesQuery = queryVal === '' || title.indexOf(queryVal) > -1 || city.indexOf(queryVal) > -1;
      var matchesCity = cityVal === 'all' || city === cityVal;
      var matchesCat = catVal === 'all' || cat === catVal;
      var matchesDiff = checkedDiffs.length === 0 || checkedDiffs.indexOf(diff) > -1;

      if (matchesQuery && matchesCity && matchesCat && matchesDiff) {
        card.style.display = 'grid';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (searchEmptyMsg) {
      searchEmptyMsg.style.display = visibleCount === 0 ? 'block' : 'none';
    }

    if (searchResultTitle) {
      if (queryVal !== '') {
        searchResultTitle.textContent = '"' + searchPageInput.value.trim() + '" araması için (' + visibleCount + ') sonuç bulundu';
      } else {
        searchResultTitle.textContent = 'Tüm Yemekler (' + visibleCount + ' sonuç)';
      }
    }
  }

  // Sayfa ilk açıldığında filtreleri uygula
  if (searchResultCards.length > 0) {
    applySearchFilters();
  }

  // Arama sayfası filtre değişim dinleyicileri
  if (searchPageInput) {
    searchPageInput.addEventListener('input', applySearchFilters);
  }
  if (searchPageBtn) {
    searchPageBtn.addEventListener('click', applySearchFilters);
  }
  if (filterCitySelect) {
    filterCitySelect.addEventListener('change', applySearchFilters);
  }
  if (filterCatSelect) {
    filterCatSelect.addEventListener('change', applySearchFilters);
  }
  if (searchSortSelect) {
    searchSortSelect.addEventListener('change', applySearchFilters);
  }
  if (filterDiffBoxes.length > 0) {
    filterDiffBoxes.forEach(function (box) {
      box.addEventListener('change', applySearchFilters);
    });
  }
  if (btnClearFilters) {
    btnClearFilters.addEventListener('click', function () {
      if (filterCitySelect) filterCitySelect.value = 'all';
      if (filterCatSelect) filterCatSelect.value = 'all';
      if (searchSortSelect) searchSortSelect.value = 'default';
      if (filterDiffBoxes.length > 0) {
        filterDiffBoxes.forEach(function (b) { b.checked = false; });
      }
      if (searchPageInput) searchPageInput.value = '';
      if (searchResultTitle) searchResultTitle.textContent = 'Tüm Yemekler';
      applySearchFilters();
    });
  }

  // ------------------------------------------------------------------------
  // 7. İLETİŞİM FORMU DOĞRULAMA (hakkimizda.html)
  // ------------------------------------------------------------------------
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameInput = document.getElementById('contactName');
      var emailInput = document.getElementById('contactEmail');
      var messageInput = document.getElementById('contactMessage');

      if (nameInput.value.trim() === '' || emailInput.value.trim() === '' || messageInput.value.trim() === '') {
        alert('Lütfen formdaki tüm alanları doldurunuz.');
        return;
      }

      alert('Teşekkür ederiz ' + nameInput.value + ', mesajınız başarıyla gönderildi!');
      contactForm.reset();
    });
  }

});
