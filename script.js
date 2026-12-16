const days = [
    "Måndag",
    "Tisdag",
    "Onsdag",
    "Torsdag",
    "Fredag",
    "Lördag",
    "Söndag"
];

let meals = [

    { name: "Lasagne", category: "kött" },
    { name: "Tacogratäng", category: "kött" },
    { name: "Hamburgare", category: "kött" },
    { name: "Köttfärssås", category: "kött" },
    { name: "Köttbullar", category: "kött" },
    { name: "Salsiccia med pasta", category: "kött" },
    { name: "Schnitzel", category: "kött" },
    { name: "Falukorv med pasta", category: "kött" },
    { name: "Korv med makaroner", category: "kött" },
    { name: "Carbonara", category: "kött" },
    { name: "Raggmunk med fläsk", category: "kött" },


    { name: "Lax med potatis", category: "fisk" },
    { name: "Pannerad fisk", category: "fisk" },
    { name: "Torsk i äggsås", category: "fisk" },
    { name: "Fiskbullar", category: "fisk" },
    { name: "Fiskpinnar", category: "fisk" },

    { name: "Kyckling Curry", category: "kyckling" },
    { name: "Pannerad kyckling", category: "kyckling" },
    { name: "Bjudkyckling", category: "kyckling" },

    { name: "Pannkaka", category: "vegetarisk" },





];

let customMeals =
    JSON.parse(
        localStorage.getItem("customMeals")
    ) || [];

customMeals.forEach(meal => {
    meals.push(meal);
});

let favorites =
    JSON.parse(
        localStorage.getItem("favorites")
    ) || [];

let weeklyMeals =
    JSON.parse(
        localStorage.getItem("weeklyMeals")
    ) || [];

let savedWeek =
    localStorage.getItem("weeklyMealsWeek");

let mealHistory =
    JSON.parse(
        localStorage.getItem("mealHistory")
    ) || [];

/* =======================
   SPARA
======================= */

function saveWeek() {

    localStorage.setItem(
        "weeklyMeals",
        JSON.stringify(weeklyMeals)
    );
}

function saveFavorites() {

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );
}

function saveHistory() {

    localStorage.setItem(
        "mealHistory",
        JSON.stringify(mealHistory)
    );
}

function saveCustomMeals() {

    const defaults = [
        "Lasagne",
        "Tacogratäng",
        "Hamburgare",
        "Köttfärssås",
        "Kebabtallrik",
        "Lax med Potatis",
        "Fiskgratäng",
        "Kycklingwok",
        "Kycklinggryta",
        "Kyckling Curry",
        "Halloumiburgare",
        "Vegetarisk Pasta",
        "Risotto",
        "Poké Bowl",
        "Vegetarisk Lasagne"
    ];

    const customOnly =
        meals.filter(
            meal =>
                !defaults.includes(meal.name)
        );

    localStorage.setItem(
        "customMeals",
        JSON.stringify(customOnly)
    );
}

/* =======================
   HISTORIK
======================= */

function getRecentMeals() {
    return mealHistory.flatMap(
        week => week.meals
    );
}



/* =======================
   MÅLTIDSVAL
======================= */

function getBalancedMeal(
    recentMeals,
    counts,
    limits,
    usedMeals = []
) {

    let availableMeals =
        meals.filter(meal => {

            if (
                recentMeals.includes(
                    meal.name
                )
            ) {
                return false;
            }

            if (
                usedMeals.includes(
                    meal.name
                )
            ) {
                return false;
            }

            if (
                counts[meal.category] >=
                limits[meal.category]
            ) {
                return false;
            }

            return true;

        });

    if (availableMeals.length === 0) {

        availableMeals =
            meals.filter(
                meal =>
                    !usedMeals.includes(
                        meal.name
                    )
            );

    }

    const weightedMeals = [];

    availableMeals.forEach(meal => {

        weightedMeals.push(meal);

        if (
            favorites.includes(
                meal.name
            )
        ) {

            weightedMeals.push(meal);
            weightedMeals.push(meal);

        }

    });

    return weightedMeals[
        Math.floor(
            Math.random() *
            weightedMeals.length
        )
    ];
}

/* =======================
   GENERERA VECKA
======================= */

function generateMeals() {

    localStorage.setItem(
        "weeklyMealsWeek",
        getWeekNumber(new Date())
    );

    const recentMeals =
        getRecentMeals();

    const limits = {
        fisk: 1,
        kött: 2,
        kyckling: 2,
        vegetarisk: 2
    };

    const counts = {
        fisk: 0,
        kött: 0,
        kyckling: 0,
        vegetarisk: 0
    };

    const usedMeals = [];

    weeklyMeals.forEach(item => {
        if (item.locked) {
            usedMeals.push(item.meal);

            if (counts[item.category] !== undefined) {
                counts[item.category]++;
            }
        }
    });

    if (weeklyMeals.length === 0) {

        weeklyMeals = [];

        const upcomingDays =
            getUpcomingDays();

        upcomingDays.forEach(day => {

            const meal =
                getBalancedMeal(
                    recentMeals,
                    counts,
                    limits,
                    usedMeals
                );

            counts[meal.category]++;
            usedMeals.push(meal.name);

            weeklyMeals.push({
                day: day,
                meal: meal.name,
                category: meal.category,
                locked: false
            });
        });

    } else {

        weeklyMeals.forEach(item => {

            if (item.locked) {
                return;
            }

            const meal =
                getBalancedMeal(
                    recentMeals,
                    counts,
                    limits,
                    usedMeals
                );

            item.meal = meal.name;
            item.category = meal.category;

            counts[meal.category]++;
            usedMeals.push(meal.name);
        });
    }

    saveWeek();
    renderWeek();
}

/* =======================
   VISA VECKA
======================= */

function renderWeek() {

    const mealList =
        document.getElementById(
            "mealList"
        );

    mealList.innerHTML = "";

    weeklyMeals.forEach(
        (item, index) => {

            mealList.innerHTML += `

        <div class="meal-card ${item.locked ? 'locked' : ''}">

            <div class="meal-content">

                <div class="day">
                    ${item.day}
                    ${item.locked ? ' 🔒' : ''}
                </div>

                <div class="meal">
                    ${item.meal}
                </div>

            </div>

            <div class="card-actions">

                <span
                    class="lock-btn ${item.locked ? 'locked' : ''}"
                    onclick="toggleLock(${index})">

                    ${item.locked ? "🔒" : "🔓"}

                </span>

                <span
                    class="refresh-btn"
                    onclick="regenerateDay(${index})">

                    ⟳

                </span>

            </div>

        </div>

        `;

        });
}

/* =======================
   LÅS DAG
======================= */

function toggleLock(index) {

    weeklyMeals[index].locked =
        !weeklyMeals[index].locked;

    saveWeek();

    renderWeek();
}

/* =======================
   EN DAG
======================= */

function regenerateDay(index) {

    if (
        weeklyMeals[index].locked
    ) {
        return;
    }

    const usedMeals =
        weeklyMeals
            .filter((item, i) =>
                i !== index
            )
            .map(item =>
                item.meal
            );

    let availableMeals =
        meals.filter(
            meal =>
                !usedMeals.includes(
                    meal.name
                )
        );

    if (
        availableMeals.length === 0
    ) {
        return;
    }

    const weightedMeals = [];

    availableMeals.forEach(meal => {

        weightedMeals.push(meal);

        if (
            favorites.includes(
                meal.name
            )
        ) {

            weightedMeals.push(meal);
            weightedMeals.push(meal);

        }

    });

    const randomMeal =
        weightedMeals[
        Math.floor(
            Math.random() *
            weightedMeals.length
        )
        ];

    weeklyMeals[index].meal =
        randomMeal.name;

    weeklyMeals[index].category =
        randomMeal.category;

    saveWeek();

    renderWeek();
}


/* =======================
   FAVORITER
======================= */

function toggleMealFavorite(
    element,
    meal
) {

    if (
        favorites.includes(meal)
    ) {

        favorites =
            favorites.filter(
                m => m !== meal
            );

        element.textContent =
            "☆";

    } else {

        favorites.push(meal);

        element.textContent =
            "⭐";
    }

    saveFavorites();

    renderManager();
    renderFavorites();
}

function renderFavorites() {

    const container =
        document.getElementById(
            "favoriteMeals"
        );

    container.innerHTML = "";

    favorites.forEach(meal => {

        container.innerHTML += `

            <div class="favorite-item">
                ${meal}
            </div>

        `;

    });
}

/* =======================
   MÅLTIDSLISTA
======================= */

function renderManager() {

    const manager =
        document.getElementById(
            "mealManager"
        );

    manager.innerHTML = "";

    meals.forEach(
        (meal, index) => {

            const favorite =
                favorites.includes(
                    meal.name
                );

            manager.innerHTML += `

        <div class="manage-item">

            <span class="meal-name">

               ${getCategoryEmoji(meal.category)}
${meal.name}

            </span>

            <div class="meal-actions">

                <span
                    class="star ${favorite
                    ? "favorite"
                    : ""
                }"

                    onclick="toggleMealFavorite(this,'${meal.name}')">

                    ${favorite ? "⭐" : "☆"}

                </span>

                <button
                    class="delete-btn"
                    onclick="deleteMeal(${index})">

                    🗑️

                </button>

            </div>

        </div>

        `;

        });
}

/* =======================
   LÄGG TILL
======================= */

function addMeal() {

    const input =
        document.getElementById(
            "newMeal"
        );

    const category =
        document.getElementById(
            "mealCategory"
        );

    const value =
        input.value.trim();

    if (!value) return;

    if (
        meals.some(
            meal =>
                meal.name.toLowerCase() ===
                value.toLowerCase()
        )
    ) {
        alert(
            "Den här rätten finns redan."
        );
        return;
    }

    meals.push({

        name: value,
        category: category.value

    });

    saveCustomMeals();

    renderManager();

    input.value = "";
}

/* =======================
   TA BORT
======================= */

function deleteMeal(index) {

    meals.splice(index, 1);

    saveCustomMeals();

    renderManager();
}

/* =======================
   PANEL
======================= */

function toggleSheet() {

    document
        .getElementById("sheet")
        .classList.toggle("open");
}

function closeSheet() {

    document
        .getElementById("sheet")
        .classList.remove("open");
}

/* =======================
   START
======================= */



function renderHistory() {

    const container =
        document.getElementById(
            "historyContainer"
        );

    container.innerHTML = "";

    if (mealHistory.length === 0) {

        container.innerHTML = `
            <div class="history-week">
                Ingen historik ännu
            </div>
        `;

        return;
    }

    mealHistory.forEach(
        historyWeek => {

            container.innerHTML += `

            <div class="history-week">

                <div class="history-title">

                    📅 Vecka ${historyWeek.week}

                </div>

                ${historyWeek.meals.map(meal => `

                    <div class="history-item">

                        • ${meal}

                    </div>

                `).join("")}

            </div>

        `;
        });
}

function getCategoryEmoji(category) {

    switch (category) {

        case "kött":
            return "🥩";

        case "kyckling":
            return "🍗";

        case "fisk":
            return "🐟";

        case "vegetarisk":
            return "🌱";

        default:
            return "🍽️";
    }
}

function toggleHistory() {

    const wrapper =
        document.getElementById(
            "historyWrapper"
        );

    const arrow =
        document.getElementById(
            "historyArrow"
        );

    wrapper.classList.toggle(
        "history-visible"
    );

    if (
        wrapper.classList.contains(
            "history-visible"
        )
    ) {

        arrow.textContent = "▲";

    } else {

        arrow.textContent = "▼";

    }
}

function finalizeWeek() {

    if (weeklyMeals.length === 0) {
        return;
    }

    if (
        mealHistory.length > 0 &&
        mealHistory[0].week ===
        getWeekNumber(new Date())
    ) {

        showToast(
            `👍 Vecka ${
                getWeekNumber(new Date())
            } är redan sparad`
        );

        return;
    }

    mealHistory.unshift({

        week: getWeekNumber(
            new Date()
        ),

        meals: weeklyMeals.map(
            item => item.meal
        )

    });

    if (mealHistory.length > 4) {

        mealHistory.pop();

    }

    saveHistory();

    renderHistory();

    document.getElementById(
        "saveWeekBtn"
    ).textContent =
        `👍 Sparad för vecka ${
            getWeekNumber(new Date())
        }`;
}

function showToast(message) {

    const toast =
        document.getElementById(
            "toast"
        );

    toast.textContent =
        message;

    toast.classList.add(
        "show"
    );

    setTimeout(() => {

        toast.classList.remove(
            "show"
        );

    }, 2500);
}

function getWeekNumber(date) {

    const d = new Date(date);

    d.setHours(0, 0, 0, 0);

    d.setDate(
        d.getDate() + 4 -
        (d.getDay() || 7)
    );

    const yearStart =
        new Date(
            d.getFullYear(),
            0,
            1
        );

    const weekNo =
        Math.ceil(
            ((((d - yearStart) / 86400000) + 1) / 7)
        );

    return weekNo;
}

function renderCurrentDate() {

    const today =
        new Date();

    const dayNames = [
        "Söndag",
        "Måndag",
        "Tisdag",
        "Onsdag",
        "Torsdag",
        "Fredag",
        "Lördag"
    ];

    document.getElementById(
        "weekNumber"
    ).textContent =
        `📅 Vecka ${getWeekNumber(today)}`;

    document.getElementById(
        "todayName"
    ).textContent =
        dayNames[today.getDay()];
}

function getUpcomingDays() {

    const weekDays = [
        "Söndag",
        "Måndag",
        "Tisdag",
        "Onsdag",
        "Torsdag",
        "Fredag",
        "Lördag"
    ];

    const today =
        new Date().getDay();

    const upcomingDays = [];

    for (let i = 1; i <= 7; i++) {

        upcomingDays.push(
            weekDays[
            (today + i) % 7
            ]
        );
    }

    return upcomingDays;
}
checkForNewWeek();
renderCurrentDate();
renderManager();
renderFavorites();
renderHistory();

if (
    weeklyMeals.length === 0
) {

    generateMeals();

} else {

    renderWeek();

}

function checkForNewWeek() {
    const currentWeek =
        getWeekNumber(new Date());

    if (
        String(savedWeek) !==
        String(currentWeek)
    ) {
        weeklyMeals = [];

        localStorage.setItem(
            "weeklyMealsWeek",
            currentWeek
        );

        saveWeek();
    }
}


localStorage.removeItem("weeklyMeals");
localStorage.removeItem("weeklyMealsWeek");
localStorage.removeItem("mealHistory");
localStorage.removeItem("favorites");
localStorage.removeItem("customMeals");


