const days = [
    "Måndag",
    "Tisdag",
    "Onsdag",
    "Torsdag",
    "Fredag",
    "Lördag",
    "Söndag"
];

let meals =
JSON.parse(localStorage.getItem("allMeals")) || [
    "Lasagne",
    "Tacos",
    "Pizza",
    "Hamburgare",
    "Pasta Carbonara",
    "Kycklinggryta",
    "Kycklingwok",
    "Tacogratäng",
    "Lax med Potatis",
    "Köttfärssås",
    "Korv Stroganoff",
    "Fiskgratäng",
    "Chili Con Carne",
    "Fläskfilé",
    "Kebabtallrik"
];

let favorites =
JSON.parse(localStorage.getItem("favorites")) || [];

/* =========================
   SPARA DATA
========================= */

function saveMeals() {
    localStorage.setItem(
        "allMeals",
        JSON.stringify(meals)
    );
}

function saveFavorites() {
    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );
}

/* =========================
   GENERERA VECKOMENY
========================= */

function generateMeals() {

    const shuffled = [...meals]
        .sort(() => Math.random() - 0.5)
        .slice(0, 7);

    localStorage.setItem(
        "weeklyMeals",
        JSON.stringify(shuffled)
    );

    renderWeek(shuffled);
}

/* =========================
   VISA VECKOMENY
========================= */

function renderWeek(weekMeals) {

    const mealList =
        document.getElementById("mealList");

    mealList.innerHTML = "";

    weekMeals.forEach((meal, index) => {

        mealList.innerHTML += `

        <div class="meal-card">

            <div class="day">
                ${days[index]}
            </div>

            <div class="meal">
                ${meal}
            </div>

        </div>

        `;
    });
}

/* =========================
   FAVORITER
========================= */

function toggleMealFavorite(element, meal) {

    if (favorites.includes(meal)) {

        favorites = favorites.filter(
            m => m !== meal
        );

        element.classList.remove(
            "favorite"
        );

        element.textContent = "☆";

    } else {

        favorites.push(meal);

        element.classList.add(
            "favorite"
        );

        element.textContent = "⭐";
    }

    saveFavorites();

    renderFavorites();
}

function renderFavorites() {

    const favoriteContainer =
        document.getElementById(
            "favoriteMeals"
        );

    favoriteContainer.innerHTML = "";

    if (favorites.length === 0) {

        favoriteContainer.innerHTML = `
            <div class="favorite-item">
                Inga favoriter ännu
            </div>
        `;

        return;
    }

    favorites.forEach(meal => {

        favoriteContainer.innerHTML += `

            <div class="favorite-item">
                ${meal}
            </div>

        `;
    });
}

/* =========================
   ÖPPNA/STÄNG PANEL
========================= */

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

/* =========================
   LÄGG TILL MÅLTID
========================= */

function addMeal() {

    const input =
        document.getElementById(
            "newMeal"
        );

    const value =
        input.value.trim();

    if (!value) return;

    meals.push(value);

    saveMeals();

    renderManager();

    input.value = "";
}

/* =========================
   TA BORT MÅLTID
========================= */

function deleteMeal(index) {

    const meal = meals[index];

    favorites =
        favorites.filter(
            f => f !== meal
        );

    meals.splice(index, 1);

    saveMeals();
    saveFavorites();

    renderManager();
    renderFavorites();
}

/* =========================
   VISA ALLA MÅLTIDER
========================= */

function renderManager() {

    const manager =
        document.getElementById(
            "mealManager"
        );

    manager.innerHTML = "";

    meals.forEach((meal, index) => {

        const isFavorite =
            favorites.includes(meal);

        manager.innerHTML += `

        <div class="manage-item">

            <span class="meal-name">
                ${meal}
            </span>

            <div class="meal-actions">

                <span
                    class="star ${isFavorite ? 'favorite' : ''}"
                    onclick="toggleMealFavorite(this,'${meal}')">

                    ${isFavorite ? '⭐' : '☆'}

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

/* =========================
   STARTA APPEN
========================= */

renderManager();
renderFavorites();

const savedWeek =
JSON.parse(
    localStorage.getItem(
        "weeklyMeals"
    )
);

if (savedWeek) {

    renderWeek(savedWeek);

} else {

    generateMeals();
}