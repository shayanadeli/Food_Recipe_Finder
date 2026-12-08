/* =====================================================================
   Food Recipe Finder — Vanilla JS (ES6+)
   ---------------------------------------------------------------------
   ساختار این فایل (تک‌فایل ولی با تفکیک منطقی):
     ۱. ثابت‌ها + دیکشنری ترجمه (i18n)
     ۲. ابزارها: debounce + حافظه localStorage
     ۳. توابع API (async/await)
     ۴. توابع UI/رندر
     ۵. منطق اصلی: ایونت‌ها + شروع برنامه
   ===================================================================== */

// ==================== ۱. ثابت‌ها و وضعیت ====================

const API_BASE = "https://www.themealdb.com/api/json/v1/1";
const FAVORITES_KEY = "favorites"; // یک کلید واحد که آرایه‌ای از idهاست
const THEME_KEY = "theme";
const LANG_KEY = "lang";

// دسترسی به عناصر صفحه (یک‌جا جمع کردیم تا خوانا باشد)
const els = {
  searchInput: document.getElementById("searchInput"),
  categorySelect: document.getElementById("categorySelect"),
  mealsGrid: document.getElementById("mealsGrid"),
  resultCount: document.getElementById("resultCount"),
  loading: document.getElementById("loading"),
  message: document.getElementById("message"),
  themeToggle: document.getElementById("themeToggle"),
  langToggle: document.getElementById("langToggle"),
  backdrop: document.getElementById("modalBackdrop"),
  modalClose: document.getElementById("modalClose"),
  modalImg: document.getElementById("modalImg"),
  modalTitle: document.getElementById("modalTitle"),
  modalMeta: document.getElementById("modalMeta"),
  modalFav: document.getElementById("modalFav"),
  modalIngredients: document.getElementById("modalIngredients"),
  modalInstructions: document.getElementById("modalInstructions"),
};

let currentLang = localStorage.getItem(LANG_KEY) || "en";

// شمارنده درخواست‌ها: جواب قدیمیِ دیررسیده، نتایج جدید را خراب نکند
let latestRequestId = 0;

// دیکشنری ترجمه — همه متن‌های رابط کاربری اینجاست.
// اسم غذاها و طرز تهیه همیشه انگلیسی می‌ماند چون API فارسی ندارد.
const i18n = {
  en: {
    appTitle: "Food Recipe Finder",
    appSubtitle: "Search recipes, filter by category, save your favorites.",
    searchLabel: "Search meal",
    searchPlaceholder: "e.g. chicken, pasta, soup…",
    searchHint: "Tip: search in English (e.g. chicken) — common Persian words like «مرغ» work too.",
    categoryLabel: "Category",
    allCategories: "All categories",
    resultsTitle: "Results",
    loadingText: "Loading…",
    ingredientsTitle: "Ingredients",
    instructionsTitle: "Instructions",
    footerText: "Data by TheMealDB — built with HTML, CSS & Vanilla JS.",
    hintStart: "Type a meal name above or pick a category to start.",
    notFound: "No meals found. Try another name.",
    networkError: "Connection problem. Check your internet and try again.",
    categoryError: "Could not load categories, but search still works.",
    favAdd: "♡ Save to favorites",
    favRemove: "♥ Saved — tap to remove",
    unknownCategory: "Unknown",
    unknownArea: "Unknown origin",
  },
  fa: {
    appTitle: "جست‌وجوی دستور غذا",
    appSubtitle: "غذا جست‌وجو کن، بر اساس دسته فیلتر کن، علاقه‌مندی‌ها را ذخیره کن.",
    searchLabel: "جست‌وجوی غذا",
    searchPlaceholder: "مثلاً مرغ، برنج، سوپ… (یا انگلیسی بنویس)",
    searchHint: "نام غذا را انگلیسی یا با کلمات رایج فارسی مانند «مرغ» یا «برنج» بنویس.",
    categoryLabel: "دسته‌بندی",
    allCategories: "همه دسته‌ها",
    resultsTitle: "نتایج",
    loadingText: "در حال بارگذاری…",
    ingredientsTitle: "مواد اولیه",
    instructionsTitle: "طرز تهیه",
    footerText: "داده‌ها از TheMealDB — ساخته‌شده با HTML و CSS و جاوااسکریپت خالص.",
    hintStart: "برای شروع، اسم غذا را بنویس یا یک دسته انتخاب کن.",
    notFound: "غذایی پیدا نشد. اسم دیگری را امتحان کن.",
    networkError: "مشکل اتصال. اینترنت را بررسی کن و دوباره تلاش کن.",
    categoryError: "دسته‌ها بارگذاری نشد، ولی جست‌وجو کار می‌کند.",
    favAdd: "♡ ذخیره در علاقه‌مندی‌ها",
    favRemove: "♥ ذخیره شد — برای حذف بزن",
    unknownCategory: "نامشخص",
    unknownArea: "نامشخص",
  },
};

// متن فعلی زبان فعال
function t(key) {
  return (i18n[currentLang] && i18n[currentLang][key]) || i18n.en[key] || key;
}

// --- دیکشنری کلمات فارسی → انگلیسی برای جست‌وجو ---
// چرا؟ TheMealDB فقط اسم انگلیسی دارد، ولی کاربر فارسی‌زبان ممکن است
// «مرغ» تایپ کند. این دیکشنری کلمات رایج را به معادل انگلیسی‌شان
// ترجمه می‌کند تا همان جست‌وجوی انگلیسی به API برود.
const faFoodTerms = {
  "مرغ": "chicken",
  "جوجه": "chicken",
  "برنج": "rice",
  "ماهی": "fish",
  "میگو": "shrimp",
  "گوشت": "beef",
  "گوساله": "beef",
  "بره": "lamb",
  "گوسفند": "lamb",
  "سوپ": "soup",
  "آش": "soup",
  "پاستا": "pasta",
  "ماکارونی": "pasta",
  "پیتزا": "pizza",
  "برگر": "burger",
  "همبرگر": "burger",
  "سالاد": "salad",
  "تخم مرغ": "egg",
  "تخم‌مرغ": "egg",
  "املت": "omelette",
  "کیک": "cake",
  "شکلات": "chocolate",
  "بستنی": "ice cream",
  "پنیر": "cheese",
  "سیب زمینی": "potato",
  "سیب‌زمینی": "potato",
  "گوجه": "tomato",
  "پیاز": "onion",
  "سیر": "garlic",
  "قارچ": "mushroom",
  "اسفناج": "spinach",
  "هویج": "carrot",
  "لوبیا": "beans",
  "عدس": "lentils",
  "نخود": "chickpea",
  "کاری": "curry",
  "خورش": "stew",
  "کباب": "kebab",
  "نان": "bread",
  "دسر": "dessert",
};

// ورودی کاربر را به کلمه‌ای که باید به API برود تبدیل می‌کند:
// اگر دقیقاً یکی از کلیدهای بالا بود → معادل انگلیسی، وگرنه خود ورودی.
// عمداً تابع جداست تا در مصاحبه راحت توضیح داده شود و تستش ساده باشد.
function resolveSearchTerm(query) {
  // یکدست‌سازی: حذف فاصله اضافه + تبدیل ي/ك عربی به ی/ک فارسی
  const key = query.trim().replace(/ي/g, "ی").replace(/ك/g, "ک");
  return faFoodTerms[key] || query.trim();
}

// ==================== ۲. ابزارها ====================

// --- debounce ---
// چرا؟ بدون این، هر بار که کاربر یک حرف تایپ می‌کند یک درخواست به API
// می‌رود (کند + فشار به سرور). با debounce صبر می‌کنیم کاربر ۴۰۰ms
// مکث کند، بعد فقط «یک» درخواست می‌فرستیم.
// چطور؟ هر بار که تایپ می‌شود تایمر قبلی پاک (clearTimeout) و یک تایمر
// جدید ساخته می‌شود؛ فقط آخرین تایمر فرصت اجرا پیدا می‌کند.
function debounce(func, delay) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => func.apply(this, args), delay);
  };
}

// --- علاقه‌مندی‌ها: یک آرایه در یک کلید "favorites" ---
// چرا آرایه؟ با یک getItem کل لیست را یکجا داریم؛ همین کار ساخت
// ویوی «علاقه‌مندی‌های من» در آینده را ساده می‌کند.
function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return []; // اگر دیتا خراب بود، با لیست خالی ادامه بده
  }
}

function saveFavorites(ids) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}

function isFavorite(id) {
  return getFavorites().includes(String(id));
}

// اضافه/حذف یک id و برگرداندن وضعیت جدید (true = الان علاقه‌مندی است)
function toggleFavorite(id) {
  const key = String(id);
  const favs = getFavorites();
  let next;
  if (favs.includes(key)) {
    next = favs.filter((x) => x !== key); // حذف
  } else {
    next = [...favs, key]; // اضافه
  }
  saveFavorites(next);
  return next.includes(key);
}

// ==================== ۳. توابع API (async/await) ====================
// چرا async/await؟ درخواست شبکه «زمان‌بر» است. با await می‌گوییم:
// «صبر کن جواب بیاید، بعد خط بعدی را اجرا کن» — بدون قفل شدن صفحه.
// چون await فقط داخل تابع async کار می‌کند، همه این توابع async هستند.
// خطاهای شبکه (قطعی اینترنت، خطای سرور) را با try/catch در محل صدا زدن
// مدیریت می‌کنیم تا برنامه کرش نکند و پیام مناسب نمایش بدهد.

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("HTTP " + response.status); // خطای سرور → می‌رود به catch
  }
  return response.json();
}

function fetchCategories() {
  return fetchJson(`${API_BASE}/list.php?c=list`);
}

function searchMeals(query) {
  const q = encodeURIComponent(query.trim());
  return fetchJson(`${API_BASE}/search.php?s=${q}`);
}

function filterByCategory(category) {
  const c = encodeURIComponent(category);
  return fetchJson(`${API_BASE}/filter.php?c=${c}`);
}

function getMealById(id) {
  return fetchJson(`${API_BASE}/lookup.php?i=${encodeURIComponent(id)}`);
}

// ==================== ۴. توابع UI/رندر ====================

function showLoading(show) {
  els.loading.hidden = !show;
}

function showMessage(text) {
  els.message.textContent = text;
  els.message.hidden = !text;
}

function setResultCount(n) {
  if (n === null) {
    els.resultCount.textContent = "";
    return;
  }
  els.resultCount.textContent =
    currentLang === "fa" ? `${n} نتیجه` : `${n} result${n === 1 ? "" : "s"}`;
}

function clearResults() {
  els.mealsGrid.innerHTML = "";
  setResultCount(null);
}

// زبان + جهت صفحه (فارسی → راست‌چین)
function applyLanguage(lang) {
  currentLang = lang === "fa" ? "fa" : "en";
  localStorage.setItem(LANG_KEY, currentLang);
  document.documentElement.lang = currentLang === "fa" ? "fa" : "en";
  document.documentElement.dir = currentLang === "fa" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });

  // دکمه زبان همیشه اسم «زبان مقابل» را نشان می‌دهد
  els.langToggle.textContent = currentLang === "fa" ? "English" : "فارسی";
}

// تم روشن/تاریک
function applyTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  localStorage.setItem(THEME_KEY, next);
  els.themeToggle.textContent = next === "dark" ? "☀️" : "🌙";
  els.themeToggle.setAttribute(
    "aria-label",
    next === "dark" ? "Switch to light mode" : "Switch to dark mode"
  );
}

// ساخت یک کارت غذا
function createMealCard(meal, fallbackCategory) {
  const li = document.createElement("li");

  const card = document.createElement("article");
  card.className = "card";
  card.tabIndex = 0;
  card.dataset.id = meal.idMeal;

  const img = document.createElement("img");
  img.src = meal.strMealThumb;
  img.alt = meal.strMeal; // alt برای دسترسی‌پذیری
  img.loading = "lazy"; // عکس‌ها فقط وقتی دیده شوند لود می‌شوند
  card.appendChild(img);

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h3");
  title.textContent = meal.strMeal;
  body.appendChild(title);

  const cat = document.createElement("p");
  cat.className = "card-cat";
  cat.textContent = meal.strCategory || fallbackCategory || t("unknownCategory");
  body.appendChild(cat);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const favBtn = document.createElement("button");
  favBtn.type = "button";
  favBtn.className = "fav-btn";
  favBtn.dataset.favId = meal.idMeal;
  const pressed = isFavorite(meal.idMeal);
  favBtn.setAttribute("aria-pressed", String(pressed));
  favBtn.textContent = pressed ? "♥" : "♡";
  favBtn.setAttribute("aria-label", pressed ? t("favRemove") : t("favAdd"));
  actions.appendChild(favBtn);
  body.appendChild(actions);

  card.appendChild(body);
  li.appendChild(card);
  return li;
}

function renderMeals(meals, fallbackCategory) {
  clearResults();
  showMessage("");
  setResultCount(meals.length);
  const fragment = document.createDocumentFragment();
  meals.forEach((meal) => fragment.appendChild(createMealCard(meal, fallbackCategory)));
  els.mealsGrid.appendChild(fragment);
}

// به‌روزرسانی همه دکمه‌های قلب مربوط به یک غذا (کارت + مودال)
function refreshFavUI(id) {
  const pressed = isFavorite(id);
  document.querySelectorAll(`[data-fav-id="${id}"]`).forEach((btn) => {
    btn.setAttribute("aria-pressed", String(pressed));
    if (btn === els.modalFav) {
      btn.textContent = pressed ? t("favRemove") : t("favAdd");
    } else {
      btn.textContent = pressed ? "♥" : "♡";
      btn.setAttribute("aria-label", pressed ? t("favRemove") : t("favAdd"));
    }
  });
}

// باز کردن مودال جزئیات یک غذا
async function openMealModal(id) {
  showLoading(true);
  try {
    const data = await getMealById(id);
    const meal = data.meals && data.meals[0];
    if (!meal) {
      showMessage(t("notFound"));
      return;
    }
    fillModal(meal);
    els.backdrop.hidden = false;
    document.body.style.overflow = "hidden"; // قفل اسکرول پشت مودال
    els.modalClose.focus();
  } catch {
    showMessage(t("networkError"));
  } finally {
    showLoading(false);
  }
}

function fillModal(meal) {
  els.modalImg.src = meal.strMealThumb;
  els.modalImg.alt = meal.strMeal;
  els.modalTitle.textContent = meal.strMeal;
  els.modalMeta.textContent = `${meal.strCategory || t("unknownCategory")} • ${
    meal.strArea || t("unknownArea")
  }`;

  // مواد اولیه: API تا ۲۰ جفت (strIngredientN / strMeasureN) دارد؛ خالی‌ها را رد می‌کنیم
  els.modalIngredients.innerHTML = "";
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`];
    const amount = meal[`strMeasure${i}`];
    if (name && name.trim()) {
      const li = document.createElement("li");
      li.textContent = amount && amount.trim() ? `${name.trim()} — ${amount.trim()}` : name.trim();
      els.modalIngredients.appendChild(li);
    }
  }

  els.modalInstructions.textContent = meal.strInstructions || "—";

  els.modalFav.dataset.favId = meal.idMeal;
  refreshFavUI(meal.idMeal);
}

function closeModal() {
  els.backdrop.hidden = true;
  document.body.style.overflow = "";
}

// ==================== ۵. منطق اصلی: جست‌وجو، فیلتر، ایونت‌ها ====================

async function doSearch(query) {
  const q = query.trim();
  if (!q) {
    clearResults();
    showMessage(t("hintStart"));
    return;
  }
  const requestId = ++latestRequestId; // بلیت این درخواست
  showLoading(true);
  showMessage("");
  try {
    // اگر کاربر کلمه فارسی رایج نوشت (مثل «مرغ»)، معادل انگلیسی‌اش به API می‌رود؛
    // وگرنه همان ورودی اصلی جست‌وجو می‌شود و پیام notFound طبق معمول نمایش داده می‌شود
    const apiTerm = resolveSearchTerm(q);
    const data = await searchMeals(apiTerm);
    if (requestId !== latestRequestId) return; // جواب قدیمی؟ نادیده بگیر
    if (!data.meals) {
      clearResults();
      showMessage(t("notFound"));
      return;
    }
    renderMeals(data.meals);
  } catch {
    if (requestId !== latestRequestId) return;
    clearResults();
    showMessage(t("networkError"));
  } finally {
    if (requestId === latestRequestId) showLoading(false);
  }
}

async function doFilter(category) {
  if (!category) {
    clearResults();
    showMessage(t("hintStart"));
    return;
  }
  const requestId = ++latestRequestId;
  showLoading(true);
  showMessage("");
  try {
    const data = await filterByCategory(category);
    if (requestId !== latestRequestId) return;
    if (!data.meals) {
      clearResults();
      showMessage(t("notFound"));
      return;
    }
    // نکته: پاسخ فیلتر دسته، فیلد strCategory ندارد؛ پس اسم دسته انتخاب‌شده را پاس می‌دهیم
    renderMeals(data.meals, category);
  } catch {
    if (requestId !== latestRequestId) return;
    clearResults();
    showMessage(t("networkError"));
  } finally {
    if (requestId === latestRequestId) showLoading(false);
  }
}

async function loadCategories() {
  try {
    const data = await fetchCategories();
    const list = data.meals || [];
    list.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.strCategory;
      opt.textContent = c.strCategory;
      els.categorySelect.appendChild(opt);
    });
  } catch {
    // دسته‌ها حیاتی نیستند؛ جست‌وجو همچنان کار می‌کند، فقط پیام می‌دهیم
    if (!els.mealsGrid.children.length) showMessage(t("categoryError"));
  }
}

function bindEvents() {
  // جست‌وجو با debounce ۴۰۰ms + ریست کردن فیلتر دسته
  const debouncedSearch = debounce((value) => doSearch(value), 400);
  els.searchInput.addEventListener("input", (e) => {
    els.categorySelect.value = ""; // جست‌وجو و فیلتر هم‌زمان قاطی نشوند
    debouncedSearch(e.target.value);
  });

  // تغییر دسته → فیلتر + پاک کردن جست‌وجو
  els.categorySelect.addEventListener("change", (e) => {
    els.searchInput.value = "";
    doFilter(e.target.value);
  });

  // کلیک روی کارت (باز کردن مودال) یا روی قلب (علاقه‌مندی) — event delegation
  els.mealsGrid.addEventListener("click", (e) => {
    const favBtn = e.target.closest(".fav-btn");
    if (favBtn) {
      e.stopPropagation();
      toggleFavorite(favBtn.dataset.favId);
      refreshFavUI(favBtn.dataset.favId);
      return;
    }
    const card = e.target.closest(".card");
    if (card) openMealModal(card.dataset.id);
  });

  // دسترسی با کیبورد: Enter/Space روی کارت
  els.mealsGrid.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("card")) {
      e.preventDefault();
      openMealModal(e.target.dataset.id);
    }
  });

  // مودال: بستن
  els.modalClose.addEventListener("click", closeModal);
  els.backdrop.addEventListener("click", (e) => {
    if (e.target === els.backdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.backdrop.hidden) closeModal();
  });
  els.modalFav.addEventListener("click", (e) => {
    const id = e.currentTarget.dataset.favId;
    if (!id) return;
    toggleFavorite(id);
    refreshFavUI(id);
  });

  // تم و زبان
  els.themeToggle.addEventListener("click", () => {
    const nowDark = document.documentElement.dataset.theme !== "dark";
    applyTheme(nowDark ? "dark" : "light");
  });
  els.langToggle.addEventListener("click", () => {
    applyLanguage(currentLang === "fa" ? "en" : "fa");
  });
}

// شروع برنامه
function init() {
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
  applyLanguage(currentLang);
  bindEvents();
  showMessage(t("hintStart"));
  loadCategories();
}

init();
