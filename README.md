# 🍲 Food Recipe Finder

A responsive recipe search app built with **pure HTML, CSS, and Vanilla JavaScript (ES6+)** — no frameworks, no build tools. Search meals by name or category using the free [TheMealDB](https://www.themealdb.com/) API, view full ingredients and instructions in a modal, save favorites, and switch between English and Persian (with RTL support).

**🔗 Live Demo:** _[add your GitHub Pages / Netlify link here]_

![Screenshot](./screenshot.png)
_[Replace with an actual screenshot of the app]_

## Features

- 🔍 **Live search** with 400ms debounce — no wasted requests on every keystroke
- 🌐 **Bilingual search** — supports common Persian food terms (e.g. "مرغ" → chicken) via a built-in translation map, on top of full English search
- 🗂️ **Category filter**, populated dynamically from the API
- 📖 **Details modal** with full ingredient list and instructions, closable via button, backdrop click, or `Esc`
- ❤️ **Favorites**, persisted in `localStorage` as a single JSON array
- 🌙 **Dark/light theme** toggle, persisted across sessions
- 🌍 **English / فارسی UI toggle** with full LTR/RTL layout switching
- ⏳ Loading and error states handled gracefully, with stale-response protection on fast successive searches
- ♿ Keyboard-accessible cards and modal, semantic HTML, `aria-*` attributes throughout

## Tech Stack

- HTML5 (semantic markup, accessibility attributes)
- CSS3 (mobile-first, CSS custom properties for theming, logical properties for RTL)
- Vanilla JavaScript (ES6+): `fetch`, `async/await`, closures, event delegation, `localStorage`
- [TheMealDB API](https://www.themealdb.com/api.php) (free tier, no API key required)

## Project Structure

```
food-recipe-finder/
├── index.html      # Semantic page structure
├── style.css       # Mobile-first responsive styles + theming
├── script.js       # App logic: i18n, API calls, rendering, event handling
└── README.md
```

## Getting Started

No installation or build step required.

1. Clone the repo:
```bash
   git clone https://github.com/shayanadeli/food-recipe-finder.git
```
2. Open `index.html` directly in your browser, **or** serve it with a local dev server (e.g. VS Code's *Live Server* extension) for the smoothest experience.
3. Search for a meal (e.g. `chicken`, `pasta`, or the Persian word `مرغ`) or pick a category to browse.

## Implementation Notes

- **Race-condition safe search:** a shared request counter ensures that if a slower, older API response arrives after a newer one, it's silently discarded instead of overwriting fresher results.
- **Favorites** are stored under a single `localStorage` key as an array of meal IDs, keeping future features (like a dedicated "My Favorites" page) simple to build.
- **Category filter responses** from TheMealDB don't include a category name field, so the selected category is passed through manually as a fallback label.
- **Persian search support** works through a small local dictionary of common food terms — not a full translation API — mapping Persian input to the English term TheMealDB expects.

## License


---

# 🍲 جست‌وجوی دستور غذا

یک اپلیکیشن جست‌وجوی دستور غذای ریسپانسیو، ساخته‌شده با **HTML، CSS و جاوااسکریپت خالص (ES6+)** — بدون فریم‌ورک، بدون ابزار بیلد. جست‌وجوی غذا بر اساس نام یا دسته‌بندی با استفاده از API رایگان [TheMealDB](https://www.themealdb.com/)، نمایش کامل مواد اولیه و طرز تهیه در یک مودال، ذخیره‌ی علاقه‌مندی‌ها، و سوییچ بین زبان انگلیسی و فارسی (با پشتیبانی از راست‌چین).

**🔗 دموی زنده:** _[لینک GitHub Pages یا Netlify خودت رو اینجا بذار]_

## ویژگی‌ها

- 🔍 جست‌وجوی زنده با تاخیر ۴۰۰ میلی‌ثانیه‌ای (debounce) — بدون درخواست اضافه به ازای هر حرف
- 🌐 جست‌وجوی دوزبانه — پشتیبانی از کلمات رایج فارسی (مثل «مرغ» → chicken) از طریق یک دیکشنری داخلی، علاوه بر جست‌وجوی کامل انگلیسی
- 🗂️ فیلتر بر اساس دسته‌بندی، به‌صورت پویا از API خونده میشه
- 📖 مودال جزئیات با لیست کامل مواد اولیه و طرز تهیه، قابل بستن با دکمه، کلیک بیرون، یا کلید `Esc`
- ❤️ علاقه‌مندی‌ها، ذخیره‌شده در `localStorage` به‌صورت یک آرایه‌ی JSON واحد
- 🌙 سوییچ تم روشن/تاریک، حفظ‌شده بین جلسات
- 🌍 سوییچ کامل رابط کاربری بین انگلیسی و فارسی با تغییر جهت صفحه (LTR/RTL)
- ⏳ مدیریت درست حالت‌های لودینگ و خطا، همراه با محافظت در برابر جواب‌های قدیمی هنگام جست‌وجوی سریع و پشت‌سرهم
- ♿ دسترسی‌پذیری کامل با کیبورد روی کارت‌ها و مودال، HTML سمنتیک، و اتریبیوت‌های `aria-*`

## تکنولوژی‌ها

- HTML5 (مارک‌آپ سمنتیک، اتریبیوت‌های دسترسی‌پذیری)
- CSS3 (موبایل‌فرست، متغیرهای CSS برای تم، ویژگی‌های منطقی برای RTL)
- جاوااسکریپت خالص (ES6+): `fetch`، `async/await`، کلوژر، event delegation، `localStorage`
- [API رایگان TheMealDB](https://www.themealdb.com/api.php) (بدون نیاز به کلید API)

## نحوه اجرا

نیازی به نصب یا بیلد نیست.

۱. ریپازیتوری رو کلون کن:
```bash
git clone https://github.com/shayanadeli/food-recipe-finder.git
```
۲. فایل `index.html` رو مستقیم توی مرورگر باز کن، یا برای تجربه‌ی بهتر با یک سرور محلی (مثلاً افزونه‌ی *Live Server* توی VS Code) اجراش کن.
۳. اسم یه غذا بنویس (مثل `chicken`، `pasta`، یا کلمه‌ی فارسی `مرغ`) یا یه دسته‌بندی انتخاب کن.

## نکات پیاده‌سازی

- **جست‌وجوی امن در برابر race condition:** یک شمارنده‌ی درخواست مشترک تضمین می‌کنه اگه جواب یه درخواست قدیمی‌تر دیرتر از یه درخواست جدیدتر برسه، به‌جای بازنویسی نتایج تازه، نادیده گرفته میشه.
- **علاقه‌مندی‌ها** در یک کلید واحد `localStorage` به‌صورت آرایه‌ای از شناسه‌های غذا ذخیره میشن، که ساخت فیچرهای آینده (مثل صفحه‌ی جدا برای «علاقه‌مندی‌های من») رو ساده می‌کنه.
- **پاسخ‌های فیلتر دسته‌بندی** از TheMealDB فیلد اسم دسته رو ندارن، پس دسته‌ی انتخاب‌شده به‌صورت دستی به‌عنوان یک fallback پاس داده میشه.
- **پشتیبانی از جست‌وجوی فارسی** از طریق یک دیکشنری محلی کوچیک از کلمات رایج غذایی انجام میشه، نه یک API ترجمه‌ی کامل — کلمات فارسی رو به معادل انگلیسی‌شون که TheMealDB نیاز داره تبدیل می‌کنه.

## لایسنس
