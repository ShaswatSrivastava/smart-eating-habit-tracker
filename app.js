/* ================================================
   NutriSmart — Full Application Logic v2
   Real AI Food Detection + Comprehensive Features
   ================================================ */
document.addEventListener('DOMContentLoaded', () => {

    // ========== SETTINGS / GOALS ==========
    const DEFAULT_SETTINGS = { calLimit: 2000, proteinGoal: 60, waterGoal: 8, lateHour: 21 };
    let settings = JSON.parse(localStorage.getItem('nutrismart_settings')) || { ...DEFAULT_SETTINGS };
    const STORAGE = {
        meals: 'nutrismart_meals',
        moods: 'nutrismart_moods',
        fasting: 'nutrismart_fasting',
        fastHistory: 'nutrismart_fast_history',
        water: 'nutrismart_water',
        settings: 'nutrismart_settings',
    };

    // ========== STATE ==========
    let meals = JSON.parse(localStorage.getItem(STORAGE.meals)) || [];
    let moods = JSON.parse(localStorage.getItem(STORAGE.moods)) || [];
    let fastingState = JSON.parse(localStorage.getItem(STORAGE.fasting)) || null;
    let fastHistory = JSON.parse(localStorage.getItem(STORAGE.fastHistory)) || [];
    let waterData = JSON.parse(localStorage.getItem(STORAGE.water)) || {};
    let fastingInterval = null;

    // ========== UTILITIES ==========
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);
    const save = (key, data) => localStorage.setItem(key, JSON.stringify(data));
    const getTodayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
    const formatDuration = (ms) => { const t = Math.floor(ms/1000); return `${String(Math.floor(t/3600)).padStart(2,'0')}:${String(Math.floor((t%3600)/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`; };

    // ========== COMPREHENSIVE FOOD-101 NUTRITION DATABASE ==========
    // Each entry: { name, cal, p(protein), c(carbs), f(fats), fiber, sugar, sodium, chol, tags[] }
    // Values are per standard serving. Tags: veg, vegan, gf (gluten-free), hp (high-protein), hf (high-fiber)
    const FOOD_DB = {
        'apple_pie': { name:'Apple Pie', cal:296, p:2.4, c:43, f:14, fiber:1.6, sugar:22, sodium:327, chol:0, tags:['veg'] },
        'baby_back_ribs': { name:'Baby Back Ribs', cal:450, p:33, c:5, f:33, fiber:0, sugar:3, sodium:600, chol:120, tags:['gf','hp'] },
        'baklava': { name:'Baklava', cal:334, p:5, c:29, f:23, fiber:2, sugar:18, sodium:185, chol:15, tags:['veg'] },
        'beef_carpaccio': { name:'Beef Carpaccio', cal:180, p:22, c:2, f:9, fiber:0, sugar:0, sodium:350, chol:55, tags:['gf','hp'] },
        'beef_tartare': { name:'Beef Tartare', cal:200, p:24, c:1, f:11, fiber:0, sugar:0, sodium:400, chol:65, tags:['gf','hp'] },
        'beet_salad': { name:'Beet Salad', cal:150, p:4, c:18, f:8, fiber:3, sugar:12, sodium:300, chol:10, tags:['veg','gf','hf'] },
        'beignets': { name:'Beignets', cal:350, p:5, c:42, f:18, fiber:1, sugar:15, sodium:400, chol:20, tags:['veg'] },
        'bibimbap': { name:'Bibimbap', cal:490, p:25, c:65, f:13, fiber:4, sugar:5, sodium:800, chol:200, tags:['hp'] },
        'bread_pudding': { name:'Bread Pudding', cal:300, p:8, c:45, f:10, fiber:1, sugar:28, sodium:350, chol:90, tags:['veg'] },
        'breakfast_burrito': { name:'Breakfast Burrito', cal:400, p:18, c:38, f:20, fiber:3, sugar:3, sodium:750, chol:180, tags:[] },
        'bruschetta': { name:'Bruschetta', cal:180, p:4, c:22, f:8, fiber:2, sugar:3, sodium:350, chol:0, tags:['veg','vegan'] },
        'caesar_salad': { name:'Caesar Salad', cal:180, p:8, c:12, f:11, fiber:2, sugar:2, sodium:500, chol:15, tags:['veg'] },
        'cannoli': { name:'Cannoli', cal:260, p:6, c:28, f:14, fiber:0, sugar:18, sodium:120, chol:50, tags:['veg'] },
        'caprese_salad': { name:'Caprese Salad', cal:250, p:14, c:6, f:18, fiber:1, sugar:4, sodium:350, chol:35, tags:['veg','gf'] },
        'carrot_cake': { name:'Carrot Cake', cal:380, p:4, c:52, f:18, fiber:1, sugar:32, sodium:280, chol:45, tags:['veg'] },
        'ceviche': { name:'Ceviche', cal:150, p:18, c:8, f:5, fiber:1, sugar:3, sodium:500, chol:60, tags:['gf','hp'] },
        'cheese_plate': { name:'Cheese Plate', cal:350, p:21, c:4, f:28, fiber:0, sugar:1, sodium:650, chol:85, tags:['veg','gf','hp'] },
        'cheesecake': { name:'Cheesecake', cal:400, p:7, c:36, f:26, fiber:0, sugar:28, sodium:350, chol:120, tags:['veg'] },
        'chicken_curry': { name:'Chicken Curry', cal:400, p:28, c:20, f:22, fiber:3, sugar:6, sodium:700, chol:85, tags:['gf','hp'] },
        'chicken_quesadilla': { name:'Chicken Quesadilla', cal:480, p:28, c:35, f:24, fiber:2, sugar:2, sodium:900, chol:75, tags:['hp'] },
        'chicken_wings': { name:'Chicken Wings', cal:430, p:30, c:8, f:30, fiber:0, sugar:1, sodium:900, chol:120, tags:['gf','hp'] },
        'chocolate_cake': { name:'Chocolate Cake', cal:370, p:5, c:50, f:17, fiber:2, sugar:35, sodium:350, chol:55, tags:['veg'] },
        'chocolate_mousse': { name:'Chocolate Mousse', cal:280, p:5, c:30, f:16, fiber:1, sugar:24, sodium:50, chol:140, tags:['veg','gf'] },
        'churros': { name:'Churros', cal:250, p:3, c:30, f:14, fiber:1, sugar:12, sodium:200, chol:15, tags:['veg'] },
        'clam_chowder': { name:'Clam Chowder', cal:250, p:12, c:20, f:14, fiber:1, sugar:2, sodium:900, chol:35, tags:[] },
        'club_sandwich': { name:'Club Sandwich', cal:550, p:30, c:40, f:28, fiber:2, sugar:5, sodium:1200, chol:85, tags:['hp'] },
        'crab_cakes': { name:'Crab Cakes', cal:320, p:18, c:12, f:22, fiber:0, sugar:1, sodium:600, chol:120, tags:['hp'] },
        'creme_brulee': { name:'Crème Brûlée', cal:330, p:5, c:35, f:19, fiber:0, sugar:32, sodium:60, chol:250, tags:['veg','gf'] },
        'croque_madame': { name:'Croque Madame', cal:500, p:25, c:30, f:30, fiber:1, sugar:3, sodium:900, chol:220, tags:['hp'] },
        'cup_cakes': { name:'Cupcake', cal:300, p:3, c:42, f:14, fiber:0, sugar:28, sodium:250, chol:35, tags:['veg'] },
        'deviled_eggs': { name:'Deviled Eggs', cal:130, p:8, c:1, f:10, fiber:0, sugar:0, sodium:250, chol:190, tags:['veg','gf','hp'] },
        'donuts': { name:'Donut', cal:300, p:4, c:35, f:16, fiber:1, sugar:18, sodium:350, chol:20, tags:['veg'] },
        'dumplings': { name:'Dumplings', cal:250, p:10, c:30, f:10, fiber:1, sugar:2, sodium:500, chol:25, tags:[] },
        'edamame': { name:'Edamame', cal:120, p:12, c:9, f:5, fiber:5, sugar:2, sodium:5, chol:0, tags:['veg','vegan','gf','hp','hf'] },
        'eggs_benedict': { name:'Eggs Benedict', cal:550, p:22, c:28, f:38, fiber:1, sugar:2, sodium:800, chol:380, tags:['hp'] },
        'escargots': { name:'Escargots', cal:180, p:15, c:4, f:12, fiber:0, sugar:0, sodium:350, chol:50, tags:['gf','hp'] },
        'falafel': { name:'Falafel', cal:330, p:13, c:32, f:18, fiber:5, sugar:3, sodium:580, chol:0, tags:['veg','vegan','hp','hf'] },
        'filet_mignon': { name:'Filet Mignon', cal:350, p:40, c:0, f:20, fiber:0, sugar:0, sodium:75, chol:120, tags:['gf','hp'] },
        'fish_and_chips': { name:'Fish and Chips', cal:600, p:25, c:55, f:30, fiber:3, sugar:2, sodium:800, chol:60, tags:[] },
        'foie_gras': { name:'Foie Gras', cal:460, p:12, c:4, f:44, fiber:0, sugar:1, sodium:700, chol:300, tags:['gf'] },
        'french_fries': { name:'French Fries', cal:365, p:4, c:44, f:19, fiber:4, sugar:0, sodium:250, chol:0, tags:['veg','vegan','gf'] },
        'french_onion_soup': { name:'French Onion Soup', cal:300, p:12, c:22, f:18, fiber:2, sugar:8, sodium:1100, chol:35, tags:['veg'] },
        'french_toast': { name:'French Toast', cal:350, p:10, c:40, f:16, fiber:1, sugar:15, sodium:400, chol:125, tags:['veg'] },
        'fried_calamari': { name:'Fried Calamari', cal:300, p:15, c:18, f:18, fiber:1, sugar:1, sodium:600, chol:200, tags:[] },
        'fried_rice': { name:'Fried Rice', cal:340, p:10, c:52, f:10, fiber:2, sugar:2, sodium:700, chol:80, tags:['gf'] },
        'frozen_yogurt': { name:'Frozen Yogurt', cal:220, p:6, c:38, f:5, fiber:0, sugar:32, sodium:100, chol:15, tags:['veg','gf'] },
        'garlic_bread': { name:'Garlic Bread', cal:260, p:6, c:28, f:14, fiber:1, sugar:2, sodium:450, chol:15, tags:['veg'] },
        'gnocchi': { name:'Gnocchi', cal:250, p:5, c:48, f:4, fiber:2, sugar:2, sodium:400, chol:20, tags:['veg'] },
        'greek_salad': { name:'Greek Salad', cal:200, p:6, c:10, f:16, fiber:3, sugar:5, sodium:500, chol:25, tags:['veg','gf','hf'] },
        'grilled_cheese_sandwich': { name:'Grilled Cheese', cal:400, p:16, c:30, f:24, fiber:1, sugar:4, sodium:800, chol:60, tags:['veg'] },
        'grilled_salmon': { name:'Grilled Salmon', cal:350, p:35, c:0, f:22, fiber:0, sugar:0, sodium:60, chol:80, tags:['gf','hp'] },
        'guacamole': { name:'Guacamole', cal:150, p:2, c:8, f:13, fiber:6, sugar:1, sodium:350, chol:0, tags:['veg','vegan','gf','hf'] },
        'gyoza': { name:'Gyoza', cal:220, p:9, c:22, f:10, fiber:1, sugar:2, sodium:450, chol:25, tags:[] },
        'hamburger': { name:'Hamburger', cal:450, p:25, c:38, f:22, fiber:2, sugar:6, sodium:600, chol:70, tags:['hp'] },
        'hot_and_sour_soup': { name:'Hot and Sour Soup', cal:120, p:6, c:10, f:6, fiber:1, sugar:2, sodium:900, chol:20, tags:['gf'] },
        'hot_dog': { name:'Hot Dog', cal:290, p:11, c:24, f:17, fiber:1, sugar:4, sodium:800, chol:35, tags:[] },
        'huevos_rancheros': { name:'Huevos Rancheros', cal:400, p:18, c:30, f:22, fiber:5, sugar:4, sodium:700, chol:370, tags:['veg','gf','hp','hf'] },
        'hummus': { name:'Hummus', cal:180, p:8, c:14, f:10, fiber:5, sugar:1, sodium:400, chol:0, tags:['veg','vegan','gf','hf'] },
        'ice_cream': { name:'Ice Cream', cal:270, p:5, c:31, f:14, fiber:0, sugar:28, sodium:80, chol:55, tags:['veg','gf'] },
        'lasagna': { name:'Lasagna', cal:450, p:22, c:40, f:22, fiber:3, sugar:8, sodium:750, chol:65, tags:['hp'] },
        'lobster_bisque': { name:'Lobster Bisque', cal:280, p:14, c:12, f:20, fiber:0, sugar:3, sodium:900, chol:80, tags:['gf'] },
        'lobster_roll_sandwich': { name:'Lobster Roll', cal:400, p:22, c:30, f:20, fiber:1, sugar:4, sodium:700, chol:100, tags:['hp'] },
        'macaroni_and_cheese': { name:'Mac and Cheese', cal:400, p:16, c:40, f:20, fiber:1, sugar:4, sodium:800, chol:40, tags:['veg'] },
        'macarons': { name:'Macarons', cal:200, p:3, c:28, f:8, fiber:0, sugar:24, sodium:30, chol:10, tags:['veg','gf'] },
        'miso_soup': { name:'Miso Soup', cal:60, p:4, c:6, f:2, fiber:1, sugar:1, sodium:900, chol:0, tags:['veg','vegan','gf'] },
        'mussels': { name:'Mussels', cal:200, p:20, c:8, f:8, fiber:0, sugar:1, sodium:500, chol:55, tags:['gf','hp'] },
        'nachos': { name:'Nachos', cal:500, p:14, c:45, f:30, fiber:4, sugar:3, sodium:900, chol:30, tags:['veg'] },
        'omelette': { name:'Omelette', cal:300, p:20, c:2, f:23, fiber:0, sugar:1, sodium:500, chol:400, tags:['veg','gf','hp'] },
        'onion_rings': { name:'Onion Rings', cal:350, p:5, c:38, f:20, fiber:2, sugar:5, sodium:500, chol:0, tags:['veg'] },
        'oysters': { name:'Oysters', cal:100, p:10, c:5, f:3, fiber:0, sugar:0, sodium:300, chol:50, tags:['gf','hp'] },
        'pad_thai': { name:'Pad Thai', cal:450, p:18, c:55, f:18, fiber:2, sugar:10, sodium:800, chol:100, tags:['gf'] },
        'paella': { name:'Paella', cal:400, p:22, c:45, f:14, fiber:2, sugar:3, sodium:600, chol:90, tags:['gf','hp'] },
        'pancakes': { name:'Pancakes', cal:350, p:8, c:55, f:12, fiber:1, sugar:18, sodium:500, chol:60, tags:['veg'] },
        'panna_cotta': { name:'Panna Cotta', cal:280, p:4, c:28, f:17, fiber:0, sugar:25, sodium:50, chol:50, tags:['veg','gf'] },
        'peking_duck': { name:'Peking Duck', cal:400, p:25, c:20, f:25, fiber:1, sugar:8, sodium:600, chol:95, tags:['hp'] },
        'pho': { name:'Pho', cal:350, p:22, c:40, f:10, fiber:1, sugar:3, sodium:1200, chol:40, tags:['gf'] },
        'pizza': { name:'Pizza', cal:270, p:12, c:34, f:10, fiber:2, sugar:4, sodium:600, chol:20, tags:['veg'] },
        'pork_chop': { name:'Pork Chop', cal:320, p:30, c:0, f:22, fiber:0, sugar:0, sodium:60, chol:80, tags:['gf','hp'] },
        'poutine': { name:'Poutine', cal:600, p:18, c:55, f:34, fiber:4, sugar:2, sodium:900, chol:45, tags:[] },
        'prime_rib': { name:'Prime Rib', cal:500, p:38, c:0, f:38, fiber:0, sugar:0, sodium:70, chol:120, tags:['gf','hp'] },
        'pulled_pork_sandwich': { name:'Pulled Pork Sandwich', cal:500, p:28, c:40, f:24, fiber:2, sugar:12, sodium:800, chol:80, tags:['hp'] },
        'ramen': { name:'Ramen', cal:450, p:20, c:55, f:16, fiber:2, sugar:4, sodium:1500, chol:40, tags:[] },
        'ravioli': { name:'Ravioli', cal:350, p:14, c:40, f:14, fiber:2, sugar:5, sodium:600, chol:55, tags:['veg'] },
        'red_velvet_cake': { name:'Red Velvet Cake', cal:380, p:4, c:48, f:20, fiber:1, sugar:32, sodium:350, chol:55, tags:['veg'] },
        'risotto': { name:'Risotto', cal:350, p:10, c:50, f:12, fiber:1, sugar:2, sodium:600, chol:30, tags:['veg','gf'] },
        'samosa': { name:'Samosa', cal:300, p:6, c:32, f:16, fiber:3, sugar:2, sodium:400, chol:0, tags:['veg','vegan'] },
        'sashimi': { name:'Sashimi', cal:140, p:22, c:0, f:5, fiber:0, sugar:0, sodium:300, chol:40, tags:['gf','hp'] },
        'scallops': { name:'Scallops', cal:150, p:20, c:5, f:5, fiber:0, sugar:0, sodium:350, chol:40, tags:['gf','hp'] },
        'seaweed_salad': { name:'Seaweed Salad', cal:100, p:2, c:12, f:4, fiber:3, sugar:5, sodium:800, chol:0, tags:['veg','vegan','gf','hf'] },
        'shrimp_and_grits': { name:'Shrimp and Grits', cal:400, p:22, c:35, f:18, fiber:2, sugar:2, sodium:700, chol:150, tags:['gf','hp'] },
        'spaghetti_bolognese': { name:'Spaghetti Bolognese', cal:420, p:22, c:50, f:14, fiber:3, sugar:8, sodium:700, chol:50, tags:[] },
        'spaghetti_carbonara': { name:'Spaghetti Carbonara', cal:480, p:20, c:48, f:22, fiber:2, sugar:2, sodium:600, chol:130, tags:[] },
        'spring_rolls': { name:'Spring Rolls', cal:200, p:5, c:24, f:10, fiber:1, sugar:3, sodium:400, chol:10, tags:['veg'] },
        'steak': { name:'Steak', cal:400, p:38, c:0, f:26, fiber:0, sugar:0, sodium:65, chol:100, tags:['gf','hp'] },
        'strawberry_shortcake': { name:'Strawberry Shortcake', cal:340, p:4, c:45, f:16, fiber:2, sugar:28, sodium:250, chol:55, tags:['veg'] },
        'sushi': { name:'Sushi', cal:300, p:12, c:42, f:8, fiber:1, sugar:6, sodium:500, chol:25, tags:[] },
        'tacos': { name:'Tacos', cal:350, p:18, c:28, f:18, fiber:3, sugar:3, sodium:500, chol:55, tags:['hp'] },
        'takoyaki': { name:'Takoyaki', cal:280, p:10, c:30, f:14, fiber:1, sugar:4, sodium:600, chol:40, tags:[] },
        'tiramisu': { name:'Tiramisu', cal:350, p:6, c:40, f:18, fiber:0, sugar:28, sodium:80, chol:120, tags:['veg'] },
        'tuna_tartare': { name:'Tuna Tartare', cal:170, p:25, c:3, f:6, fiber:0, sugar:1, sodium:400, chol:40, tags:['gf','hp'] },
        'waffles': { name:'Waffles', cal:380, p:8, c:50, f:16, fiber:1, sugar:14, sodium:550, chol:70, tags:['veg'] },
    };

    // Secondary mapping for MobileNet labels → nutrition data
    const MOBILENET_FOOD_MAP = {
        'banana': { name:'Banana', cal:105, p:1.3, c:27, f:0.4, fiber:3.1, sugar:14, sodium:1, chol:0, tags:['veg','vegan','gf','hf'] },
        'orange': { name:'Orange', cal:62, p:1.2, c:15, f:0.2, fiber:3, sugar:12, sodium:0, chol:0, tags:['veg','vegan','gf','hf'] },
        'lemon': { name:'Lemon', cal:17, p:0.6, c:5, f:0.2, fiber:1.6, sugar:1.5, sodium:1, chol:0, tags:['veg','vegan','gf'] },
        'pineapple': { name:'Pineapple', cal:82, p:0.9, c:22, f:0.2, fiber:2.3, sugar:16, sodium:2, chol:0, tags:['veg','vegan','gf'] },
        'strawberry': { name:'Strawberries', cal:49, p:1, c:12, f:0.5, fiber:3, sugar:7, sodium:1, chol:0, tags:['veg','vegan','gf','hf'] },
        'apple': { name:'Apple', cal:95, p:0.5, c:25, f:0.3, fiber:4.4, sugar:19, sodium:2, chol:0, tags:['veg','vegan','gf','hf'] },
        'granny smith': { name:'Green Apple', cal:95, p:0.5, c:25, f:0.3, fiber:4.4, sugar:19, sodium:2, chol:0, tags:['veg','vegan','gf','hf'] },
        'pomegranate': { name:'Pomegranate', cal:83, p:1.7, c:19, f:1.2, fiber:4, sugar:14, sodium:3, chol:0, tags:['veg','vegan','gf','hf'] },
        'fig': { name:'Fig', cal:74, p:0.8, c:19, f:0.3, fiber:2.9, sugar:16, sodium:1, chol:0, tags:['veg','vegan','gf'] },
        'broccoli': { name:'Broccoli', cal:55, p:3.7, c:11, f:0.6, fiber:5.1, sugar:2.2, sodium:33, chol:0, tags:['veg','vegan','gf','hf'] },
        'cauliflower': { name:'Cauliflower', cal:25, p:2, c:5, f:0.3, fiber:2, sugar:2, sodium:30, chol:0, tags:['veg','vegan','gf'] },
        'mushroom': { name:'Mushrooms', cal:22, p:3.1, c:3.3, f:0.3, fiber:1, sugar:2, sodium:5, chol:0, tags:['veg','vegan','gf'] },
        'bell pepper': { name:'Bell Pepper', cal:30, p:1, c:7, f:0.3, fiber:2.1, sugar:5, sodium:4, chol:0, tags:['veg','vegan','gf'] },
        'cucumber': { name:'Cucumber', cal:16, p:0.7, c:3.6, f:0.1, fiber:0.5, sugar:2, sodium:2, chol:0, tags:['veg','vegan','gf'] },
        'corn': { name:'Corn', cal:96, p:3.4, c:21, f:1.5, fiber:2.4, sugar:4.5, sodium:15, chol:0, tags:['veg','vegan','gf'] },
        'zucchini': { name:'Zucchini', cal:17, p:1.2, c:3.1, f:0.3, fiber:1, sugar:2.5, sodium:8, chol:0, tags:['veg','vegan','gf'] },
        'meat loaf': { name:'Meatloaf', cal:250, p:17, c:10, f:15, fiber:0.5, sugar:3, sodium:500, chol:70, tags:['hp'] },
        'cheeseburger': { name:'Cheeseburger', cal:500, p:28, c:40, f:25, fiber:2, sugar:8, sodium:800, chol:85, tags:['hp'] },
        'hotdog': { name:'Hot Dog', cal:290, p:11, c:24, f:17, fiber:1, sugar:4, sodium:800, chol:35, tags:[] },
        'hot dog': { name:'Hot Dog', cal:290, p:11, c:24, f:17, fiber:1, sugar:4, sodium:800, chol:35, tags:[] },
        'bagel': { name:'Bagel', cal:250, p:10, c:48, f:1.5, fiber:2, sugar:6, sodium:400, chol:0, tags:['veg'] },
        'pretzel': { name:'Pretzel', cal:380, p:9, c:80, f:3.5, fiber:2, sugar:3, sodium:1600, chol:0, tags:['veg'] },
        'french loaf': { name:'French Bread', cal:185, p:7, c:36, f:1.5, fiber:1.5, sugar:3, sodium:400, chol:0, tags:['veg'] },
        'espresso': { name:'Espresso', cal:5, p:0.3, c:0.5, f:0, fiber:0, sugar:0, sodium:5, chol:0, tags:['veg','vegan','gf'] },
        'cup': { name:'Coffee/Tea', cal:5, p:0.3, c:1, f:0, fiber:0, sugar:0, sodium:5, chol:0, tags:['veg','vegan','gf'] },
        'ice cream': { name:'Ice Cream', cal:270, p:5, c:31, f:14, fiber:0, sugar:28, sodium:80, chol:55, tags:['veg','gf'] },
        'plate': { name:'Meal Plate', cal:400, p:20, c:45, f:15, fiber:3, sugar:5, sodium:500, chol:40, tags:[] },
        'pizza': { name:'Pizza', cal:270, p:12, c:34, f:10, fiber:2, sugar:4, sodium:600, chol:20, tags:['veg'] },
        'burrito': { name:'Burrito', cal:420, p:18, c:52, f:16, fiber:4, sugar:3, sodium:900, chol:40, tags:[] },
        'hen': { name:'Chicken', cal:165, p:31, c:0, f:3.6, fiber:0, sugar:0, sodium:74, chol:85, tags:['gf','hp'] },
        'egg': { name:'Egg', cal:78, p:6, c:0.6, f:5.3, fiber:0, sugar:0.6, sodium:62, chol:186, tags:['veg','gf','hp'] },
        'cheese': { name:'Cheese', cal:113, p:7, c:0.4, f:9, fiber:0, sugar:0.3, sodium:200, chol:30, tags:['veg','gf'] },
        'butter': { name:'Butter', cal:102, p:0.1, c:0, f:11.5, fiber:0, sugar:0, sodium:91, chol:31, tags:['veg','gf'] },
        'wine bottle': { name:'Glass of Wine', cal:125, p:0.1, c:4, f:0, fiber:0, sugar:1, sodium:5, chol:0, tags:['veg','vegan','gf'] },
        'beer glass': { name:'Beer', cal:150, p:1.6, c:13, f:0, fiber:0, sugar:0, sodium:14, chol:0, tags:['veg','vegan'] },
    };

    // ========== AI FOOD DETECTION ==========
    let mobilenetModel = null;

    // Load MobileNet model (fallback)
    async function loadMobileNet() {
        if (mobilenetModel) return mobilenetModel;
        mobilenetModel = await mobilenet.load({ version: 2, alpha: 1.0 });
        return mobilenetModel;
    }

    // Convert image data URL to Blob for API
    function dataURLtoBlob(dataURL) {
        const parts = dataURL.split(',');
        const mime = parts[0].match(/:(.*?);/)[1];
        const binary = atob(parts[1]);
        const array = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
        return new Blob([array], { type: mime });
    }

    // PRIMARY: Call Hugging Face Food-101 model
    async function classifyWithFoodModel(imageDataURL) {
        const blob = dataURLtoBlob(imageDataURL);
        const response = await fetch('https://api-inference.huggingface.co/models/nateraw/food', {
            method: 'POST',
            headers: { 'Content-Type': 'application/octet-stream' },
            body: blob,
        });
        if (!response.ok) throw new Error(`API returned ${response.status}`);
        const results = await response.json();
        if (results.error) throw new Error(results.error);
        return results; // [{ label: "pizza", score: 0.95 }, ...]
    }

    // FALLBACK: Use MobileNet in browser
    async function classifyWithMobileNet(imgElement) {
        const model = await loadMobileNet();
        const predictions = await model.classify(imgElement, 5);
        return predictions.map(p => ({ label: p.className.toLowerCase(), score: p.probability }));
    }

    // Lookup nutrition from our databases
    function lookupNutrition(label) {
        const lowerLabel = label.toLowerCase().replace(/\s+/g, '_');
        // Try Food-101 DB first (exact match)
        if (FOOD_DB[lowerLabel]) return FOOD_DB[lowerLabel];
        // Try partial Food-101 match
        for (const [key, val] of Object.entries(FOOD_DB)) {
            if (lowerLabel.includes(key) || key.includes(lowerLabel)) return val;
        }
        // Try MobileNet label map
        const spacedLabel = label.toLowerCase();
        if (MOBILENET_FOOD_MAP[spacedLabel]) return MOBILENET_FOOD_MAP[spacedLabel];
        for (const [key, val] of Object.entries(MOBILENET_FOOD_MAP)) {
            if (spacedLabel.includes(key) || key.includes(spacedLabel)) return val;
        }
        // Generic fallback
        return { name: label, cal:200, p:8, c:25, f:8, fiber:2, sugar:5, sodium:300, chol:20, tags:[] };
    }

    // ========== IMAGE UPLOAD & ANALYSIS ==========
    const imageInput = $('#food-image-input');
    const imagePreview = $('#food-image-preview');
    const uploadPlaceholder = $('#upload-placeholder');
    const analyzeBtn = $('#btn-analyze-image');

    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                imagePreview.src = ev.target.result;
                imagePreview.classList.remove('hidden');
                uploadPlaceholder.classList.add('hidden');
                analyzeBtn.disabled = false;
                // Hide old results
                $('#image-result').classList.add('hidden');
                $('#nutrition-detail-panel').classList.add('hidden');
            };
            reader.readAsDataURL(file);
        }
    });

    analyzeBtn.addEventListener('click', async () => {
        const resultDiv = $('#image-result');
        const nutritionPanel = $('#nutrition-detail-panel');
        resultDiv.classList.remove('hidden');
        nutritionPanel.classList.add('hidden');
        resultDiv.innerHTML = '<div class="empty-state">🧠 Analyzing with AI food model... This may take a moment on first use.</div>';
        analyzeBtn.disabled = true;

        let predictions = [];
        let usedModel = '';

        try {
            // PRIMARY: Hugging Face Food-101 Model
            predictions = await classifyWithFoodModel(imagePreview.src);
            usedModel = 'Food-101 AI';
        } catch (err) {
            console.warn('Food-101 API failed, falling back to MobileNet:', err.message);
            resultDiv.innerHTML = '<div class="empty-state">🔄 Food AI unavailable, using MobileNet fallback...</div>';
            try {
                const imgEl = new Image();
                imgEl.src = imagePreview.src;
                await new Promise(r => imgEl.complete ? r() : imgEl.onload = r);
                predictions = await classifyWithMobileNet(imgEl);
                usedModel = 'MobileNet';
            } catch (err2) {
                resultDiv.innerHTML = `<div class="alert danger">❌ Analysis failed: ${err2.message}. Ensure internet connectivity.</div>`;
                analyzeBtn.disabled = false;
                return;
            }
        }

        if (!predictions || predictions.length === 0) {
            resultDiv.innerHTML = '<div class="alert warning">⚠️ Could not identify food. Try a clearer, well-lit photo.</div>';
            analyzeBtn.disabled = false;
            return;
        }

        // Get top prediction and nutrition
        const top = predictions[0];
        const confidence = (top.score * 100).toFixed(1);
        const food = lookupNutrition(top.label);

        // Show alternative predictions
        const alts = predictions.slice(1, 4).map(p => `${p.label.replace(/_/g,' ')} (${(p.score*100).toFixed(1)}%)`).join(', ');

        // Dietary tags HTML
        const tagsHTML = (food.tags || []).map(tag => {
            const labels = { veg:'🥬 Vegetarian', vegan:'🌱 Vegan', gf:'🌾 Gluten-Free', hp:'💪 High Protein', hf:'🥦 High Fiber' };
            return `<span class="diet-tag ${tag}">${labels[tag] || tag}</span>`;
        }).join('');

        resultDiv.innerHTML = `
            <strong>🤖 Detected: ${food.name}</strong>
            <span style="color:var(--text-muted); font-size:0.8rem;">(${confidence}% · ${usedModel})</span><br>
            <small>~${food.cal} kcal · P: ${food.p}g · C: ${food.c}g · F: ${food.f}g</small><br>
            ${alts ? `<small style="color:var(--text-dim);">Also considered: ${alts}</small><br>` : ''}
            <div class="detection-tags">${tagsHTML}</div>
            <button class="btn-small" style="margin-top:10px" id="btn-use-detected">✅ Use This</button>
        `;

        // Show detailed nutrition panel
        nutritionPanel.classList.remove('hidden');
        nutritionPanel.innerHTML = `
            <h4>📊 Detailed Nutrition — ${food.name}</h4>
            <div class="nutrient-grid">
                <div class="nutrient-row"><span class="n-label">Calories</span><span class="n-value">${food.cal} kcal</span></div>
                <div class="nutrient-row"><span class="n-label">Protein</span><span class="n-value">${food.p}g</span></div>
                <div class="nutrient-row"><span class="n-label">Carbohydrates</span><span class="n-value">${food.c}g</span></div>
                <div class="nutrient-row"><span class="n-label">Fats</span><span class="n-value">${food.f}g</span></div>
                <div class="nutrient-row"><span class="n-label">Fiber</span><span class="n-value">${food.fiber}g</span></div>
                <div class="nutrient-row"><span class="n-label">Sugar</span><span class="n-value">${food.sugar}g</span></div>
                <div class="nutrient-row"><span class="n-label">Sodium</span><span class="n-value">${food.sodium}mg</span></div>
                <div class="nutrient-row"><span class="n-label">Cholesterol</span><span class="n-value">${food.chol}mg</span></div>
            </div>
        `;

        // Wire up "Use This" button
        document.getElementById('btn-use-detected').addEventListener('click', () => {
            $('#food-name').value = food.name;
            $('#calories').value = food.cal;
            $('#protein').value = food.p;
            $('#carbs').value = food.c;
            $('#fats').value = food.f;
            $('#fiber').value = food.fiber;
            $('#sugar').value = food.sugar;
            $('#sodium').value = food.sodium;
            $('#cholesterol').value = food.chol;
            resultDiv.innerHTML = '<div class="alert success">✅ All nutrition data auto-filled! Adjust serving size & submit below.</div>';
        });

        analyzeBtn.disabled = false;
    });

    // ========== NAVIGATION ==========
    const navItems = $$('.nav-links li');
    const views = $$('.view');
    function switchView(viewName) {
        navItems.forEach(li => li.classList.remove('active'));
        views.forEach(v => v.classList.remove('active'));
        document.querySelector(`[data-view="${viewName}"]`)?.classList.add('active');
        document.getElementById(`view-${viewName}`)?.classList.add('active');
        if (viewName === 'dashboard') updateDashboard();
        if (viewName === 'insights') renderInsights();
        if (viewName === 'mood') renderMoodView();
        if (viewName === 'achievements') renderAchievements();
        if (viewName === 'fasting') updateFastingUI();
        if (viewName === 'settings') loadSettings();
    }
    navItems.forEach(li => { li.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); switchView(li.dataset.view); }); });
    const mobileBtn = $('#mobile-menu-btn');
    mobileBtn.addEventListener('click', () => $('#sidebar').classList.toggle('open'));
    navItems.forEach(li => { li.querySelector('a').addEventListener('click', () => $('#sidebar').classList.remove('open')); });

    // ========== GREETING ==========
    (function setGreeting() {
        const h = new Date().getHours();
        const g = h < 12 ? 'Good morning! ☀️' : h < 18 ? 'Good afternoon! 🌤️' : 'Good evening! 🌙';
        $('#greeting').textContent = `${g} Let's stay on track.`;
    })();

    // Set default time
    const now = new Date();
    $('#meal-time').value = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

    // ========== DASHBOARD ==========
    let macroChartInstance = null;

    function updateDashboard() {
        const todayStr = getTodayStr();
        const todaysMeals = meals.filter(m => m.date === todayStr);
        const totals = todaysMeals.reduce((acc, m) => {
            acc.cal += m.calories || 0; acc.p += m.protein || 0; acc.c += m.carbs || 0; acc.f += m.fats || 0;
            acc.fiber += m.fiber || 0; acc.sugar += m.sugar || 0; acc.sodium += m.sodium || 0;
            return acc;
        }, { cal:0, p:0, c:0, f:0, fiber:0, sugar:0, sodium:0 });

        // Calorie Ring
        $('#current-calories').textContent = totals.cal;
        $('#calorie-limit-text').textContent = `/ ${settings.calLimit} kcal`;
        const ring = $('#calorie-ring');
        const r = ring.r.baseVal.value;
        const circ = r * 2 * Math.PI;
        ring.style.strokeDashoffset = circ - Math.min(totals.cal / settings.calLimit, 1) * circ;
        ring.setAttribute('stroke', totals.cal > settings.calLimit ? 'url(#ring-gradient-danger)' : 'url(#ring-gradient)');

        // Macros
        $('#macro-protein').textContent = `${totals.p}g`;
        $('#macro-carbs').textContent = `${totals.c}g`;
        $('#macro-fats').textContent = `${totals.f}g`;
        renderMacroDonut(totals.p, totals.c, totals.f);

        // Quick Stats
        $('#stat-meals-today').textContent = todaysMeals.length;
        $('#stat-fiber').textContent = `${totals.fiber}g`;
        $('#stat-sugar').textContent = `${totals.sugar}g`;
        $('#stat-sodium').textContent = `${totals.sodium}mg`;

        // Water
        updateWater();

        // Meals List
        const ml = $('#meals-list'); ml.innerHTML = '';
        if (todaysMeals.length === 0) { ml.innerHTML = '<li class="empty-state">No meals logged yet today. Start tracking! 🍕</li>'; }
        else {
            todaysMeals.sort((a,b) => b.timestamp - a.timestamp).forEach(meal => {
                const tagsHTML = (meal.tags || []).map(t => {
                    const labels = {veg:'🥬 Veg',vegan:'🌱 Vegan',gf:'🌾 GF',hp:'💪 HP',hf:'🥦 HF'};
                    return `<span class="diet-tag ${t}">${labels[t]||t}</span>`;
                }).join('');
                const li = document.createElement('li'); li.className = 'meal-item';
                li.innerHTML = `
                    <div class="meal-info">
                        <strong>${meal.name}</strong>
                        <small>⏰ ${meal.time}${meal.servingSize && meal.servingSize !== 1 ? ` · ${meal.servingSize}x serving` : ''}</small>
                        <div class="meal-macros">
                            ${meal.protein ? `<span class="mp">P:${meal.protein}g</span>` : ''}
                            ${meal.carbs ? `<span class="mc">C:${meal.carbs}g</span>` : ''}
                            ${meal.fats ? `<span class="mf">F:${meal.fats}g</span>` : ''}
                            ${meal.fiber ? `<span class="mfi">Fi:${meal.fiber}g</span>` : ''}
                        </div>
                        ${tagsHTML ? `<div class="meal-tags">${tagsHTML}</div>` : ''}
                    </div>
                    <div class="meal-cals">${meal.calories} kcal</div>`;
                ml.appendChild(li);
            });
        }
        checkAlerts(todaysMeals, totals.cal);
        updateStreaks();
    }

    function renderMacroDonut(p, c, f) {
        const ctx = $('#macroChart').getContext('2d');
        if (macroChartInstance) macroChartInstance.destroy();
        const hasData = p + c + f > 0;
        macroChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: { labels: ['Protein','Carbs','Fats'],
                datasets: [{ data: hasData ? [p,c,f] : [1,1,1],
                    backgroundColor: hasData ? ['#f472b6','#facc15','#38bdf8'] : ['rgba(255,255,255,0.05)','rgba(255,255,255,0.05)','rgba(255,255,255,0.05)'],
                    borderWidth: 0, hoverOffset: 6 }] },
            options: { responsive: false, cutout: '70%', plugins: { legend: { display: false }, tooltip: { enabled: hasData } } }
        });
    }

    // ========== WATER TRACKER ==========
    function getWaterCount() { return waterData[getTodayStr()] || 0; }
    function setWaterCount(count) { waterData[getTodayStr()] = Math.max(0, count); save(STORAGE.water, waterData); }

    function updateWater() {
        const count = getWaterCount();
        const goal = settings.waterGoal;
        $('#water-count').textContent = count;
        $('#water-goal').textContent = goal;
        const glasses = $('#water-glasses'); glasses.innerHTML = '';
        for (let i = 0; i < goal; i++) {
            const span = document.createElement('span');
            span.className = `water-glass ${i < count ? 'filled' : 'empty'}`;
            span.textContent = '💧';
            glasses.appendChild(span);
        }
    }

    $('#btn-add-water').addEventListener('click', () => { setWaterCount(getWaterCount() + 1); updateWater(); });
    $('#btn-remove-water').addEventListener('click', () => { setWaterCount(getWaterCount() - 1); updateWater(); });

    // ========== ALERTS ==========
    function checkAlerts(todaysMeals, totalCals) {
        const c = $('#alerts-container'); c.innerHTML = '';
        if (totalCals > settings.calLimit) c.innerHTML += `<div class="alert danger">⚠️ <strong>Overeating Alert!</strong> Exceeded ${settings.calLimit} kcal by ${totalCals - settings.calLimit} kcal.</div>`;
        const late = todaysMeals.filter(m => parseInt(m.time.split(':')[0]) >= settings.lateHour);
        if (late.length) c.innerHTML += `<div class="alert warning">🌙 <strong>Late-night eating!</strong> ${late.length} meal(s) after ${settings.lateHour}:00.</div>`;
        if (totalCals > 0 && totalCals <= settings.calLimit) c.innerHTML += `<div class="alert success">✅ <strong>On track!</strong> Within your daily calorie goal.</div>`;
        if (getWaterCount() >= settings.waterGoal) c.innerHTML += `<div class="alert success">💧 <strong>Hydration goal met!</strong> Great job drinking enough water.</div>`;
    }

    // ========== STREAKS ==========
    function calculateStreak() {
        let streak = 0;
        const today = new Date(); today.setHours(0,0,0,0);
        for (let i = 0; i <= 365; i++) {
            const d = new Date(today); d.setDate(d.getDate() - i);
            const ds = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            const dm = meals.filter(m => m.date === ds);
            if (i === 0) { if (dm.length > 0) { const tc = dm.reduce((s,m) => s+(m.calories||0),0); if (tc <= settings.calLimit && tc > 0) streak++; else break; } continue; }
            if (dm.length === 0) break;
            const tc = dm.reduce((s,m) => s+(m.calories||0),0);
            if (tc > 0 && tc <= settings.calLimit) streak++; else break;
        }
        return streak;
    }
    function updateStreaks() { const s = calculateStreak(); $('#streak-count').textContent = s; $('#sidebar-streak-count').textContent = s; }

    // ========== LOG MEAL ==========
    $('#log-meal-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const servingSize = parseFloat($('#serving-size').value) || 1;
        const newMeal = {
            id: Date.now(),
            name: $('#food-name').value.trim(),
            calories: Math.round((parseInt($('#calories').value) || 0) * servingSize),
            protein: Math.round((parseInt($('#protein').value) || 0) * servingSize),
            carbs: Math.round((parseInt($('#carbs').value) || 0) * servingSize),
            fats: Math.round((parseInt($('#fats').value) || 0) * servingSize),
            fiber: Math.round((parseInt($('#fiber').value) || 0) * servingSize),
            sugar: Math.round((parseInt($('#sugar').value) || 0) * servingSize),
            sodium: Math.round((parseInt($('#sodium').value) || 0) * servingSize),
            cholesterol: Math.round((parseInt($('#cholesterol').value) || 0) * servingSize),
            time: $('#meal-time').value,
            date: getTodayStr(),
            timestamp: Date.now(),
            servingSize,
            tags: detectDietaryTags({ p: parseInt($('#protein').value)||0, f: parseInt($('#fats').value)||0, fiber: parseInt($('#fiber').value)||0 }, $('#food-name').value),
        };
        meals.push(newMeal); save(STORAGE.meals, meals);
        ['food-name','calories','protein','carbs','fats','fiber','sugar','sodium','cholesterol'].forEach(id => $(`#${id}`).value = '');
        $('#serving-size').value = '1';
        switchView('dashboard');
    });

    function detectDietaryTags(macros, name) {
        const tags = [];
        const lower = name.toLowerCase();
        const vegKeywords = ['salad','vegetable','broccoli','mushroom','tofu','paneer','cheese','egg','pasta','rice','bean'];
        const veganKeywords = ['salad','vegetable','broccoli','mushroom','tofu','falafel','hummus','edamame','fruit'];
        if (vegKeywords.some(k => lower.includes(k))) tags.push('veg');
        if (veganKeywords.some(k => lower.includes(k)) && !lower.includes('egg') && !lower.includes('cheese')) tags.push('vegan');
        if (macros.p >= 25) tags.push('hp');
        if (macros.fiber >= 5) tags.push('hf');
        return tags;
    }

    $('#btn-go-log').addEventListener('click', () => switchView('log'));

    // ========== FOOD SEARCH ==========
    $('#btn-food-search').addEventListener('click', async () => {
        const q = $('#food-search-input').value.trim(); if (!q) return;
        const rc = $('#search-results'); rc.innerHTML = '<div class="empty-state">Searching...</div>';
        try {
            const resp = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=8&fields=product_name,brands,nutriments`);
            const data = await resp.json();
            if (!data.products?.length) { rc.innerHTML = '<div class="empty-state">No results. Try different terms.</div>'; return; }
            rc.innerHTML = '';
            data.products.forEach(prod => {
                const nm = prod.product_name || 'Unknown', br = prod.brands || '';
                const kcal = Math.round(prod.nutriments?.['energy-kcal_100g'] || prod.nutriments?.['energy-kcal'] || 0);
                const pr = Math.round(prod.nutriments?.proteins_100g || 0);
                const cb = Math.round(prod.nutriments?.carbohydrates_100g || 0);
                const ft = Math.round(prod.nutriments?.fat_100g || 0);
                const fb = Math.round(prod.nutriments?.fiber_100g || 0);
                const sg = Math.round(prod.nutriments?.sugars_100g || 0);
                const na = Math.round(prod.nutriments?.sodium_100g * 1000 || 0);
                const item = document.createElement('div'); item.className = 'search-result-item';
                item.innerHTML = `<div><div class="sr-name">${nm}</div><div class="sr-brand">${br} · per 100g</div></div><div class="sr-cal">${kcal} kcal</div>`;
                item.addEventListener('click', () => {
                    $('#food-name').value = nm; $('#calories').value = kcal; $('#protein').value = pr;
                    $('#carbs').value = cb; $('#fats').value = ft; $('#fiber').value = fb;
                    $('#sugar').value = sg; $('#sodium').value = na;
                    rc.innerHTML = '<div class="alert success">✅ Food selected! Adjust serving & submit below.</div>';
                });
                rc.appendChild(item);
            });
        } catch { rc.innerHTML = '<div class="alert danger">❌ Search failed. Check connection.</div>'; }
    });
    $('#food-search-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#btn-food-search').click(); } });

    // ========== EXPORT CSV ==========
    $('#btn-export-csv').addEventListener('click', () => {
        const headers = 'Date,Time,Food,Calories,Protein,Carbs,Fats,Fiber,Sugar,Sodium,Cholesterol,Serving\n';
        const rows = meals.map(m => `${m.date},${m.time},"${m.name}",${m.calories},${m.protein||0},${m.carbs||0},${m.fats||0},${m.fiber||0},${m.sugar||0},${m.sodium||0},${m.cholesterol||0},${m.servingSize||1}`).join('\n');
        const blob = new Blob([headers + rows], { type: 'text/csv' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `nutrismart_meals_${getTodayStr()}.csv`; a.click();
    });

    // ========== ACHIEVEMENTS ==========
    const BADGES = [
        { id:'first_meal', icon:'🥇', name:'First Bite', desc:'Log your first meal', check:()=>meals.length>=1 },
        { id:'ten_meals', icon:'🎯', name:'Dedicated', desc:'Log 10 meals total', check:()=>meals.length>=10 },
        { id:'fifty_meals', icon:'💯', name:'Centurion', desc:'Log 50 meals total', check:()=>meals.length>=50 },
        { id:'streak_3', icon:'🔥', name:'Hot Streak', desc:'3-day streak', check:()=>calculateStreak()>=3 },
        { id:'streak_7', icon:'⚡', name:'Unstoppable', desc:'7-day streak', check:()=>calculateStreak()>=7 },
        { id:'first_fast', icon:'⏳', name:'First Fast', desc:'Complete a fast', check:()=>fastHistory.length>=1 },
        { id:'five_fasts', icon:'🧘', name:'Zen Faster', desc:'Complete 5 fasts', check:()=>fastHistory.length>=5 },
        { id:'mood_logger', icon:'😊', name:'In Touch', desc:'Log first mood', check:()=>moods.length>=1 },
        { id:'mood_week', icon:'🧠', name:'Self-Aware', desc:'Log 7 moods', check:()=>moods.length>=7 },
        { id:'macro_master', icon:'📊', name:'Macro Master', desc:'Log meal w/ all macros', check:()=>meals.some(m=>m.protein>0&&m.carbs>0&&m.fats>0) },
        { id:'hydrated', icon:'💧', name:'Hydrated', desc:'Meet water goal', check:()=>getWaterCount()>=settings.waterGoal },
        { id:'early_bird', icon:'🐦', name:'Early Bird', desc:'Eat before 8 AM', check:()=>meals.some(m=>parseInt(m.time?.split(':')[0])<8) },
        { id:'night_owl', icon:'🦉', name:'Night Owl', desc:'Eat after 10 PM', check:()=>meals.some(m=>parseInt(m.time?.split(':')[0])>=22) },
        { id:'ai_user', icon:'🤖', name:'AI Pioneer', desc:'Use AI food detection', check:()=>meals.some(m=>m.name&&FOOD_DB[m.name.toLowerCase().replace(/\s+/g,'_')]) },
    ];
    function renderAchievements() {
        const g = $('#achievements-grid'); g.innerHTML = '';
        BADGES.forEach(b => { const u = b.check(); const c = document.createElement('div'); c.className = `badge-card ${u?'unlocked':'locked'}`;
            c.innerHTML = `${u?'<span class="badge-check">✅</span>':''}<span class="badge-icon">${b.icon}</span><div class="badge-name">${b.name}</div><div class="badge-desc">${b.desc}</div>`; g.appendChild(c); });
    }

    // ========== FASTING TIMER ==========
    function updateFastingUI() {
        if (fastingState?.active) {
            $('#btn-start-fast').classList.add('hidden'); $('#btn-stop-fast').classList.remove('hidden');
            $('#fasting-dot').className = 'fasting-status-dot fasting'; $('#fasting-status-text').textContent = 'Currently Fasting';
            startFastingTicker();
        } else {
            $('#btn-start-fast').classList.remove('hidden'); $('#btn-stop-fast').classList.add('hidden');
            $('#fasting-dot').className = 'fasting-status-dot eating'; $('#fasting-status-text').textContent = 'Not Fasting';
            $('#fasting-elapsed').textContent = '00:00:00'; $('#fasting-ring-progress').style.strokeDashoffset = 729.12;
        }
        renderFastingHistory();
    }
    function startFastingTicker() {
        if (fastingInterval) clearInterval(fastingInterval);
        fastingInterval = setInterval(() => {
            if (!fastingState?.active) { clearInterval(fastingInterval); return; }
            const el = Date.now() - fastingState.startTime;
            $('#fasting-elapsed').textContent = formatDuration(el);
            $('#fasting-goal-text').textContent = `Goal: ${fastingState.goalHours}h`;
            const prog = Math.min(el / (fastingState.goalHours * 3600000), 1);
            $('#fasting-ring-progress').style.strokeDashoffset = 729.12 - prog * 729.12;
        }, 1000);
    }
    $('#btn-start-fast').addEventListener('click', () => { fastingState = { active:true, startTime:Date.now(), goalHours:parseInt($('#fasting-protocol').value) }; save(STORAGE.fasting, fastingState); updateFastingUI(); });
    $('#btn-stop-fast').addEventListener('click', () => {
        if (!fastingState) return;
        const el = Date.now() - fastingState.startTime;
        fastHistory.push({ id:Date.now(), startTime:fastingState.startTime, endTime:Date.now(), duration:el, goalHours:fastingState.goalHours, completed:el>=fastingState.goalHours*3600000, date:getTodayStr() });
        save(STORAGE.fastHistory, fastHistory);
        fastingState = null; save(STORAGE.fasting, null);
        if (fastingInterval) clearInterval(fastingInterval);
        updateFastingUI();
    });
    function renderFastingHistory() {
        const l = $('#fasting-history'); l.innerHTML = '';
        if (!fastHistory.length) { l.innerHTML = '<li class="empty-state">No fasts yet. ⏳</li>'; return; }
        [...fastHistory].reverse().slice(0,15).forEach(f => { const li = document.createElement('li'); li.className = 'fast-history-item'; const d = new Date(f.startTime);
            li.innerHTML = `<strong>${f.completed?'✅':'⏹️'} ${formatDuration(f.duration)} / ${f.goalHours}h</strong><small>${d.toLocaleDateString()} · ${d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small>`; l.appendChild(li); });
    }
    if (fastingState?.active) startFastingTicker();

    // ========== INSIGHTS ==========
    let weeklyChartI = null, weeklyMacroChartI = null;
    function getLast7Days() { const d = []; for(let i=6;i>=0;i--){ const dt=new Date(); dt.setDate(dt.getDate()-i); d.push({dateStr:`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`, shortLabel:`${dt.getMonth()+1}/${dt.getDate()}`}); } return d; }

    function renderInsights() {
        // Weekly Calorie Chart
        const ctx1 = $('#weeklyChart').getContext('2d'); if (weeklyChartI) weeklyChartI.destroy();
        const days = getLast7Days();
        const calData = days.map(d => meals.filter(m=>m.date===d.dateStr).reduce((s,m)=>s+(m.calories||0),0));
        weeklyChartI = new Chart(ctx1, { type:'bar', data:{ labels:days.map(d=>d.shortLabel), datasets:[
            { label:'Calories', data:calData, backgroundColor:calData.map(c=>c>settings.calLimit?'rgba(239,68,68,0.6)':'rgba(0,242,254,0.5)'), borderColor:calData.map(c=>c>settings.calLimit?'#ef4444':'#00f2fe'), borderWidth:1, borderRadius:6 },
            { label:'Limit', data:Array(7).fill(settings.calLimit), type:'line', borderColor:'rgba(239,68,68,0.5)', borderDash:[6,4], fill:false, pointRadius:0, borderWidth:2 }
        ]}, options:{ responsive:true, plugins:{legend:{labels:{color:'#f1f5f9'}}}, scales:{ y:{beginAtZero:true,grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#94a3b8'}}, x:{grid:{display:false},ticks:{color:'#94a3b8'}} } } });

        // Macro Radar
        const ctx2 = $('#weeklyMacroChart').getContext('2d'); if (weeklyMacroChartI) weeklyMacroChartI.destroy();
        let tp=0,tc=0,tf=0,dwd=0; days.forEach(d=>{const dm=meals.filter(m=>m.date===d.dateStr); if(dm.length){dwd++;tp+=dm.reduce((s,m)=>s+(m.protein||0),0);tc+=dm.reduce((s,m)=>s+(m.carbs||0),0);tf+=dm.reduce((s,m)=>s+(m.fats||0),0);}});
        weeklyMacroChartI = new Chart(ctx2, { type:'radar', data:{ labels:['Protein','Carbs','Fats'], datasets:[{label:'7-Day Avg (g)',data:[dwd?Math.round(tp/dwd):0,dwd?Math.round(tc/dwd):0,dwd?Math.round(tf/dwd):0],borderColor:'#a855f7',backgroundColor:'rgba(168,85,247,0.15)',pointBackgroundColor:'#a855f7',borderWidth:2}]},
            options:{ responsive:true, plugins:{legend:{labels:{color:'#f1f5f9'}}}, scales:{r:{beginAtZero:true,grid:{color:'rgba(255,255,255,0.08)'},angleLines:{color:'rgba(255,255,255,0.08)'},pointLabels:{color:'#94a3b8',font:{size:13}},ticks:{display:false}}} } });

        // Patterns
        const pc = $('#pattern-insights'); pc.innerHTML = '';
        let totalMin=0,mc2=0,lnc=0,od=0;
        days.forEach(d=>{const dm=meals.filter(m=>m.date===d.dateStr); const t=dm.reduce((s,m)=>s+(m.calories||0),0); if(t>settings.calLimit)od++; dm.forEach(m=>{if(m.time){const h=parseInt(m.time.split(':')[0]); totalMin+=h*60+parseInt(m.time.split(':')[1]); mc2++; if(h>=settings.lateHour)lnc++;}});});
        const insights = [];
        if(mc2>0){const am=Math.round(totalMin/mc2); insights.push(`⏰ <strong>Avg meal time</strong>: ${String(Math.floor(am/60)).padStart(2,'0')}:${String(am%60).padStart(2,'0')}`);}
        insights.push(`📝 <strong>Meals this week</strong>: ${mc2}`);
        insights.push(`🌙 <strong>Late meals</strong>: ${lnc}`);
        insights.push(`${od>0?'🔴':'🟢'} <strong>Over-limit days</strong>: ${od}/7`);
        if(od===0&&mc2>0) insights.push(`🎉 <strong>Great week!</strong> On target every day.`);
        insights.forEach(t=>{const d=document.createElement('div');d.className='insight-item';d.innerHTML=t;pc.appendChild(d);});
    }

    // ========== MOOD TRACKER ==========
    let selectedMood = null, moodChartI = null;
    $$('.mood-btn').forEach(btn => { btn.addEventListener('click', () => { $$('.mood-btn').forEach(b=>b.classList.remove('selected')); btn.classList.add('selected'); selectedMood = {score:parseInt(btn.dataset.mood),emoji:btn.dataset.emoji}; }); });
    $('#btn-log-mood').addEventListener('click', () => {
        if (!selectedMood) return;
        const todayStr = getTodayStr();
        const lastMeal = [...meals].filter(m=>m.date===todayStr).sort((a,b)=>b.timestamp-a.timestamp)[0];
        moods.push({ id:Date.now(), score:selectedMood.score, emoji:selectedMood.emoji, note:$('#mood-note').value.trim(), date:todayStr, time:`${String(new Date().getHours()).padStart(2,'0')}:${String(new Date().getMinutes()).padStart(2,'0')}`, lastMealName:lastMeal?.name||null, timestamp:Date.now() });
        save(STORAGE.moods, moods); selectedMood=null; $$('.mood-btn').forEach(b=>b.classList.remove('selected')); $('#mood-note').value=''; renderMoodView();
    });
    function renderMoodView() { renderMoodHistory(); renderMoodChart(); renderMoodCorrelations(); }
    function renderMoodHistory() {
        const l=$('#mood-history'); l.innerHTML='';
        if(!moods.length){l.innerHTML='<li class="empty-state">No moods yet. 🤔</li>';return;}
        [...moods].reverse().slice(0,20).forEach(m=>{const li=document.createElement('li');li.className='mood-item'; li.innerHTML=`<span class="mood-emoji">${m.emoji}</span><div class="mood-details"><strong>${m.note||'No note'}</strong><small>${m.date} at ${m.time}${m.lastMealName?` · After: ${m.lastMealName}`:''}</small></div>`;l.appendChild(li);});
    }
    function renderMoodChart() {
        const ctx=$('#moodChart').getContext('2d'); if(moodChartI)moodChartI.destroy();
        const days=getLast7Days(); const avg=days.map(d=>{const dm=moods.filter(m=>m.date===d.dateStr); return dm.length?Math.round(dm.reduce((s,m)=>s+m.score,0)/dm.length*10)/10:null;});
        moodChartI=new Chart(ctx,{type:'line',data:{labels:days.map(d=>d.shortLabel),datasets:[{label:'Avg Mood',data:avg,borderColor:'#facc15',backgroundColor:'rgba(250,204,21,0.1)',fill:true,tension:0.4,pointBackgroundColor:'#facc15',pointRadius:5,spanGaps:true}]},
            options:{responsive:true,plugins:{legend:{labels:{color:'#f1f5f9'}}},scales:{y:{min:0,max:5,grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#94a3b8',stepSize:1}},x:{grid:{display:false},ticks:{color:'#94a3b8'}}}}});
    }
    function renderMoodCorrelations() {
        const c=$('#mood-correlation-insights');c.innerHTML='';
        const byFood={}; moods.forEach(m=>{if(m.lastMealName){if(!byFood[m.lastMealName])byFood[m.lastMealName]=[]; byFood[m.lastMealName].push(m.score);}});
        const corr=Object.entries(byFood).map(([f,s])=>({food:f,avg:s.reduce((a,b)=>a+b,0)/s.length,count:s.length})).filter(c=>c.count>=1).sort((a,b)=>b.avg-a.avg);
        if(!corr.length){c.innerHTML='<div class="mi-item">Log moods after eating to see correlations!</div>';return;}
        c.innerHTML=`<div class="mi-item">😊 <strong>Best after:</strong> ${corr[0].food} (${corr[0].avg.toFixed(1)}/5)</div>${corr.length>1?`<div class="mi-item">😔 <strong>Lowest after:</strong> ${corr[corr.length-1].food} (${corr[corr.length-1].avg.toFixed(1)}/5)</div>`:''}`;
    }

    // ========== SETTINGS ==========
    function loadSettings() {
        $('#setting-cal-limit').value = settings.calLimit;
        $('#setting-protein-goal').value = settings.proteinGoal;
        $('#setting-water-goal').value = settings.waterGoal;
        $('#setting-late-hour').value = settings.lateHour;
    }
    $('#btn-save-settings').addEventListener('click', () => {
        settings.calLimit = parseInt($('#setting-cal-limit').value) || 2000;
        settings.proteinGoal = parseInt($('#setting-protein-goal').value) || 60;
        settings.waterGoal = parseInt($('#setting-water-goal').value) || 8;
        settings.lateHour = parseInt($('#setting-late-hour').value) || 21;
        save(STORAGE.settings, settings);
        alert('✅ Settings saved!');
    });

    // BMI Calculator
    $('#btn-calc-bmi').addEventListener('click', () => {
        const w = parseFloat($('#bmi-weight').value), h = parseFloat($('#bmi-height').value) / 100;
        if (!w || !h) return;
        const bmi = (w / (h * h)).toFixed(1);
        let cat, col;
        if (bmi < 18.5) { cat = 'Underweight'; col = '#38bdf8'; }
        else if (bmi < 25) { cat = 'Normal'; col = '#10b981'; }
        else if (bmi < 30) { cat = 'Overweight'; col = '#f59e0b'; }
        else { cat = 'Obese'; col = '#ef4444'; }
        const r = $('#bmi-result'); r.classList.remove('hidden');
        r.style.background = `${col}15`; r.style.border = `1px solid ${col}40`;
        r.innerHTML = `<span class="bmi-value" style="color:${col}">${bmi}</span><div class="bmi-category" style="color:${col}">${cat}</div>`;
    });

    // Data Management
    $('#btn-export-all').addEventListener('click', () => {
        const data = { meals, moods, fastHistory, waterData, settings };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `nutrismart_backup_${getTodayStr()}.json`; a.click();
    });
    $('#btn-clear-data').addEventListener('click', () => {
        if (confirm('⚠️ This will delete ALL your data. Are you sure?')) {
            Object.values(STORAGE).forEach(k => localStorage.removeItem(k));
            meals = []; moods = []; fastHistory = []; waterData = {}; fastingState = null;
            updateDashboard(); alert('Data cleared.');
        }
    });

    // ========== INIT ==========
    updateDashboard();
    updateFastingUI();
    loadSettings();
});
