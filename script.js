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
    { name: "Potatis och köttbullar", category: "kött" },
    { name: "Salsiccia med pasta", category: "kött" },
    { name: "Schnitzel", category: "kött" },
    { name: "Falukorv med pasta", category: "kött" },
    { name: "Korv med makaroner", category: "kött" },
   

    { name: "Lax med Potatis", category: "fisk" },
    { name: "Pannerad fisk", category: "fisk" },
    { name: "Torks i äggsås", category: "fisk" },
    { name: "Fiskbullar", category: "fisk" },

    { name: "Kyckling Curry", category: "kyckling" },
     { name: "Pannerad kyckling", category: "kött" },

    { name: "Pannakaka", category: "vegetarisk" },
    
   
   
   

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

    return mealHistory.flat();
}

function saveCurrentWeekToHistory()
 {

    if (weeklyMeals.length === 0) {
        return;
    }

    mealHistory.unshift(
        weeklyMeals.map(
            item => item.meal
        )
    );

    if (mealHistory.length > 4) {

        mealHistory.pop();

    }

    saveHistory();
    renderHistory();
}

/* =======================
   MÅLTIDSVAL
======================= */

function getBalancedMeal(
    recentMeals,
    counts,
    limits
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
                counts[meal.category] >=
                limits[meal.category]
            ) {
                return false;
            }

            return true;

        });

    if (availableMeals.length === 0) {

        availableMeals = meals;

    }

    return availableMeals[
        Math.floor(
            Math.random() *
            availableMeals.length
        )
    ];
}

/* =======================
   GENERERA VECKA
======================= */

function generateMeals() {

    saveCurrentWeekToHistory();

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

    if (weeklyMeals.length === 0) {

        weeklyMeals = [];

        days.forEach(day => {

            const meal =
                getBalancedMeal(
                    recentMeals,
                    counts,
                    limits
                );

            counts[
                meal.category
            ]++;

            weeklyMeals.push({

                day: day,
                meal: meal.name,
                category:
                    meal.category,
                locked: false

            });
        });

    } else {

        weeklyMeals.forEach(item => {

            if (!item.locked) {

                const meal =
                    getBalancedMeal(
                        recentMeals,
                        counts,
                        limits
                    );

                item.meal =
                    meal.name;

                item.category =
                    meal.category;

                counts[
                    meal.category
                ]++;

            }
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

    const randomMeal =
        meals[
            Math.floor(
                Math.random() *
                meals.length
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

                ${meal.name}

            </span>

            <div class="meal-actions">

                <span
                    class="star ${
                        favorite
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

    const value =
        input.value.trim();

    if (!value) return;

    meals.push({

        name: value,
        category: "kött"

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

renderManager();
renderFavorites();

if (
    weeklyMeals.length === 0
) {

    generateMeals();

} else {

    renderWeek();

}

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
        (week, index) => {

        container.innerHTML += `

            <div class="history-week">

                <div class="history-title">

                    Vecka ${mealHistory.length - index}

                </div>

                ${week.map(meal => `

                    <div class="history-item">

                        • ${meal}

                    </div>

                `).join("")}

            </div>

        `;
    });
}

renderManager();
renderFavorites();
renderHistory();

