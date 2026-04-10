# 🍎 NutriSmart — Smart Eating Habit Tracker

> A premium, AI-powered eating habit tracker built with pure HTML, CSS & JavaScript. No frameworks, no backend — just open `index.html` and start tracking.

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://github.com/shaswat24678/smart-eating-habit-tracker)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

---

## ✨ Features

### 🤖 Real AI Food Recognition
- Upload a meal photo → AI identifies the food and returns **full nutrition data**
- **Primary model**: [Hugging Face `nateraw/food`](https://huggingface.co/nateraw/food) — Vision Transformer trained on the **Food-101** dataset (101 food categories, 101,000 images)
- **Fallback**: TensorFlow.js MobileNet v2 runs directly in your browser
- Shows confidence score + top alternative predictions
- Detects dietary tags: 🥬 Vegetarian, 🌱 Vegan, 🌾 Gluten-Free, 💪 High Protein, 🥦 High Fiber

### 📊 Dashboard
- Animated circular calorie progress ring
- Macronutrient donut chart (Protein / Carbs / Fats)
- 💧 Water intake tracker with visual glass counter
- Quick Stats panel: Fiber, Sugar, Sodium tracked in real-time
- Today's meal list with dietary tags and macro badges
- Smart alerts: overeating, late-night eating, hydration goal

### 🍽️ Meal Logger
- **Manual Entry** — 8 full nutrition fields: Calories, Protein, Carbs, Fats, Fiber, Sugar, Sodium, Cholesterol
- **Serving Size Selector** — 0.5× to 3× multiplier that scales all nutrients
- **🔍 Food Search** — powered by [Open Food Facts API](https://openfoodfacts.org) (thousands of products)
- **📸 AI Image Detection** — with detailed nutrition panel auto-fill

### ⏱️ Intermittent Fasting Timer
- Protocols: **16:8, 18:6, 20:4, 24h**
- Animated circular progress ring
- Fasting history with completion tracking

### 📈 Weekly Insights
- 7-day calorie bar chart (bars turn red on over-limit days)
- Macro averages radar chart
- Eating pattern analysis: average meal time, late-night count, over-limit days

### 😊 Mood Tracker
- Log mood (1–5 scale) with optional notes
- **Food-mood correlation** — discovers which foods make you feel best/worst
- 7-day mood trend line chart

### 🏆 Achievements
14 unlockable badges including:
- First Bite 🥇, Hot Streak 🔥, Unstoppable ⚡
- Zen Faster 🧘, Macro Master 📊, Hydrated 💧
- Early Bird 🐦, Night Owl 🦉, AI Pioneer 🤖

### ⚙️ Settings
- Customizable daily goals: Calorie limit, Protein target, Water goal, Late-night cutoff
- **BMI Calculator** with color-coded result
- **📥 CSV Export** — download meal history as spreadsheet
- **📥 JSON Backup** — full data export/import
- Data reset with confirmation

---

## 🚀 Getting Started

No installation needed!

```bash
# Clone the repository
git clone https://github.com/shaswat24678/smart-eating-habit-tracker.git

# Open in browser
cd smart-eating-habit-tracker
# Double-click index.html OR run a local server:
npx serve .
```

Then open **http://localhost:3000** in your browser.

---

## 🗂️ Project Structure

```
smart-eating-habit-tracker/
│
├── index.html       # App structure — all 7 views
├── style.css        # Premium dark mode design system
├── app.js           # Full app logic (AI, charts, storage)
└── README.md
```

---

## 🧠 AI Food Detection — How It Works

```
User uploads photo
       │
       ▼
Hugging Face Food-101 API ──(fails?)──► TensorFlow.js MobileNet (browser)
       │                                          │
       ▼                                          ▼
Top-5 food predictions w/ confidence
       │
       ▼
Lookup in 101-food nutrition database
(Calories, Protein, Carbs, Fats, Fiber, Sugar, Sodium, Cholesterol)
       │
       ▼
Auto-fill form + show dietary tags
```

> First use requires internet to download the model. Results are cached after that.

---

## 🍕 Supported Food Categories (Food-101 Dataset)

Pizza, Sushi, Ramen, Burger, Steak, Tacos, Pad Thai, Caesar Salad, Grilled Salmon, Eggs Benedict, Waffles, Pancakes, Cheesecake, Tiramisu, Ice Cream, Chocolate Cake, Bibimbap, Pho, Paella, Risotto, Lasagna, Falafel, Edamame, Guacamole, Hummus, and 76 more...

---

## 💾 Data Storage

All data stored locally in your browser's **localStorage** — no server, no account, 100% private.

| Key | Contents |
|-----|---------|
| `nutrismart_meals` | All logged meals |
| `nutrismart_moods` | Mood entries |
| `nutrismart_fasting` | Active fast state |
| `nutrismart_fast_history` | Completed fasts |
| `nutrismart_water` | Daily water count |
| `nutrismart_settings` | Custom goals |

---

## 🖼️ Screenshots

| Dashboard | Log Meal (AI Detection) | Fasting Timer |
|-----------|------------------------|---------------|
| Calorie ring, macros, water tracker | Upload food photo → real AI detection | Circular timer with protocol selector |

---

## 🛠️ Tech Stack

| Technology | Usage |
|-----------|-------|
| HTML5 / CSS3 / Vanilla JS | Core app |
| [Chart.js](https://chartjs.org) | Charts & visualizations |
| [TensorFlow.js](https://tensorflow.org/js) | MobileNet fallback |
| [Hugging Face Inference API](https://huggingface.co/nateraw/food) | Food-101 AI detection |
| [Open Food Facts API](https://openfoodfacts.org) | Food search database |
| Google Fonts (Outfit) | Typography |
| Browser `localStorage` | Data persistence |

---

## 🚧 Roadmap / Future Features

- [ ] PWA support (offline mode, install as app)
- [ ] Barcode scanner for packaged foods
- [ ] Custom food database (add your own foods)
- [ ] Google Fit / Apple Health integration
- [ ] Multi-user / profile switching
- [ ] Meal planning calendar
- [ ] Notification reminders

---

## 📄 License

MIT © 2026 NutriSmart. Free to use, modify and distribute.

---

<p align="center">Built with ❤️ — Open <code>index.html</code> and start tracking!</p>
