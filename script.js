
// آرایه اصلی عادت‌ها
let habits = JSON.parse(localStorage.getItem("habits")) || [];

// نام روزهای هفته از شنبه تا جمعه
const days = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

// پیدا کردن روز جاری
const today = (new Date().getDay() + 1) % 7;

// انتخاب قسمت‌های HTML
const input = document.querySelector(".add-section input");
const addButton = document.querySelector(".add-btn");
const habitBoard = document.querySelector(".habit-board");
const emptyState = document.querySelector(".empty-state");

// ذخیره اطلاعات عادت‌ها
function saveHabits() {
    localStorage.setItem("habits", JSON.stringify(habits));
}

// محاسبه درصد انجام عادت
function completion(checks) {
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / 7) * 100);
}

// محاسبه بهترین رکورد متوالی
function bestStreak() {
    let best = 0;

    habits.forEach(habit => {
        let current = 0;

        habit.checks.forEach(done => {
            if (done) {
                current++;
                best = Math.max(best, current);
            } else {
                current = 0;
            }
        });
    });

    return best;
}

// اضافه کردن عادت جدید
function addHabit() {
    const title = input.value.trim();

    if (title === "") {
        alert("لطفاً نام عادت را وارد کنید.");
        return;
    }

    const habit = {
        id: crypto.randomUUID(),
        title: title,
        checks: [false, false, false, false, false, false, false]
    };

    habits.push(habit);

    saveHabits();
    render();

    input.value = "";
    input.focus();
}

// ثبت عادت با دکمه
addButton.addEventListener("click", addHabit);

// ثبت عادت با کلید Enter
input.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addHabit();
    }
});

// حذف عادت
function deleteHabit(id) {
    habits = habits.filter(habit => habit.id !== id);

    saveHabits();
    render();
}

// تغییر وضعیت یک روز
function toggleDay(id, dayIndex) {
    const habit = habits.find(habit => habit.id === id);

    if (!habit) return;

    habit.checks[dayIndex] = !habit.checks[dayIndex];

    saveHabits();
    render();
}

// ریست کردن هفته
function resetWeek() {
    if (!confirm("آیا مطمئنی می‌خواهی تمام روزهای هفته پاک شوند؟")) {
        return;
    }

    habits.forEach(habit => {
        habit.checks = [false, false, false, false, false, false, false];
    });

    saveHabits();
    render();
}

// محاسبه آمار کلی
function updateStats() {
    const totalHabits = habits.length;

    const totalChecks = totalHabits * 7;

    const completedChecks = habits.reduce((sum, habit) => {
        return sum + habit.checks.filter(Boolean).length;
    }, 0);

    const percent = totalChecks === 0
        ? 0
        : Math.round((completedChecks / totalChecks) * 100);

    const todayCount = habits.filter(habit => {
        return habit.checks[today];
    }).length;

    const statCards = document.querySelectorAll(".stat-card");

    statCards[0].querySelector(".stat-number").textContent = percent + "٪";

    statCards[0].querySelector("p").textContent =
        completedChecks + " از " + totalChecks + " روز انجام شده";

    statCards[0].querySelector(".progress-fill").style.width = percent + "%";

    statCards[1].querySelector(".stat-number").textContent = bestStreak();

    statCards[2].querySelector(".stat-number").textContent = todayCount;

    statCards[2].querySelector("p").textContent =
        "از " + totalHabits + " عادت";
}

// نمایش عادت‌ها در صفحه
function render() {
    document.querySelectorAll(".habit-item").forEach(item => item.remove());

    emptyState.style.display = habits.length === 0 ? "block" : "none";

    habits.forEach(habit => {
        const item = document.createElement("div");
        item.className = "habit-item";

        const percent = completion(habit.checks);
        const completed = habit.checks.filter(Boolean).length;

        const top = document.createElement("div");
        top.className = "habit-top";

        const info = document.createElement("div");

        const name = document.createElement("div");
        name.className = "habit-name";
        name.textContent = habit.title;

        const meta = document.createElement("div");
        meta.className = "habit-meta";
        meta.textContent = completed + " از ۷ روز این هفته";

        info.append(name, meta);

        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.alignItems = "center";
        actions.style.gap = "12px";

        const percentage = document.createElement("span");
        percentage.className = "habit-percent";
        percentage.textContent = percent + "٪";

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "حذف";
        deleteButton.setAttribute("aria-label", "حذف عادت " + habit.title);

        deleteButton.addEventListener("click", () => {
            deleteHabit(habit.id);
        });

        actions.append(percentage, deleteButton);
        top.append(info, actions);

        const daysContainer = document.createElement("div");
        daysContainer.className = "days";

        days.forEach((day, index) => {
            const dayBox = document.createElement("div");
            dayBox.className = "day";

            const label = document.createElement("span");
            label.textContent = day;

            if (index === today) {
                label.classList.add("today");
            }

            const stamp = document.createElement("button");
            stamp.className = "stamp";

            if (habit.checks[index]) {
                stamp.classList.add("done");
            }

            stamp.setAttribute("aria-pressed", String(habit.checks[index]));
            stamp.setAttribute("aria-label", day + "، " + habit.title);

            stamp.addEventListener("click", () => {
                toggleDay(habit.id, index);
            });

            dayBox.append(label, stamp);
            daysContainer.appendChild(dayBox);
        });

        item.append(top, daysContainer);

        habitBoard.insertBefore(item, habitBoard.querySelector(".reset-btn"));
    });

    updateStats();
}

// اتصال دکمه ریست به تابع
document.querySelector(".reset-btn").addEventListener("click", resetWeek);

// نمایش اولیه اطلاعات
render();
// نمایش بازه تاریخ هفته از شنبه تا جمعه
function showWeekRange() {
    const now = new Date();
    const currentDay = (now.getDay() + 1) % 7;

    const saturday = new Date(now);
    saturday.setDate(now.getDate() - currentDay);

    const friday = new Date(saturday);
    friday.setDate(saturday.getDate() + 6);

    const formatDate = (date) => {
        return new Intl.DateTimeFormat("fa-IR", {
            day: "numeric",
            month: "long"
        }).format(date);
    };

    document.querySelector("#week-range").textContent =
        formatDate(saturday) + " تا " + formatDate(friday);
}

showWeekRange();