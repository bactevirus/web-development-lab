const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = amount => new Intl.NumberFormat("mn-MN").format(amount) + "₮";

const products = [
    { id: 1, brand: "Pentair", name: "Pentair OMNIFilter U25", price: 1290000, image: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=900&q=86" },
    { id: 2, brand: "iSpring", name: "iSpring RCC7AK 6-Step", price: 980000, image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=900&q=86" },
    { id: 3, brand: "Aquasana", name: "Aquasana SmartFlow 2-Stage", price: 760000, image: "https://images.unsplash.com/photo-1564419320498-dc0f3114a0fe?auto=format&fit=crop&w=900&q=86" },
    { id: 4, brand: "BWT", name: "BWT Mg2+ Office System", price: 1450000, image: "https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=900&q=86" }
];

let cart = [];
let reminders = [];
try {
    const storedCart = JSON.parse(localStorage.getItem("tungalagCart") || "[]");
    cart = storedCart.map(saved => {
        const product = products.find(item => item.id === saved.id);
        return product && Number.isInteger(saved.quantity) && saved.quantity > 0
            ? { ...product, quantity: saved.quantity }
            : null;
    }).filter(Boolean);
} catch (error) {
    localStorage.removeItem("tungalagCart");
}
try {
    reminders = JSON.parse(localStorage.getItem("tungalagReminders") || "[]");
} catch (error) {
    localStorage.removeItem("tungalagReminders");
}

function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function saveCart() {
    localStorage.setItem("tungalagCart", JSON.stringify(
        cart.map(({ id, quantity }) => ({ id, quantity }))
    ));
}

function renderCart() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    $("#cartCount").textContent = `(${count})`;
    $("#floatingCount").textContent = count;
    $("#cartTotal").textContent = money(total);
    $("#cartItems").innerHTML = cart.length ? cart.map(item => `
        <article class="cart-line">
            <img src="${item.image}" alt="">
            <div>
                <h3>${item.name}</h3>
                <p>${money(item.price)}</p>
                <div class="cart-quantity">
                    <button type="button" data-quantity="-1" data-id="${item.id}" aria-label="Хасах">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-quantity="1" data-id="${item.id}" aria-label="Нэмэх">+</button>
                </div>
            </div>
            <strong>${money(item.price * item.quantity)}</strong>
        </article>
    `).join("") : `<div class="cart-empty">Таны сагс хоосон байна.</div>`;
}

function openCart() {
    $("#cartDrawer").classList.add("open");
    $("#drawerScrim").classList.add("open");
    $("#cartDrawer").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeCart() {
    $("#cartDrawer").classList.remove("open");
    $("#drawerScrim").classList.remove("open");
    $("#cartDrawer").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

$("#productGrid").addEventListener("click", event => {
    const button = event.target.closest("[data-add]");
    if (!button) return;
    const product = products.find(item => item.id === Number(button.dataset.add));
    const existing = cart.find(item => item.id === product.id);
    if (existing) existing.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    saveCart();
    renderCart();
    showToast(`${product.name} сагсанд нэмэгдлээ`);
});

$("#cartItems").addEventListener("click", event => {
    const button = event.target.closest("[data-quantity]");
    if (!button) return;
    const item = cart.find(product => product.id === Number(button.dataset.id));
    item.quantity += Number(button.dataset.quantity);
    cart = cart.filter(product => product.quantity > 0);
    saveCart();
    renderCart();
});

$("#floatingCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#drawerScrim").addEventListener("click", closeCart);
$("#checkoutButton").addEventListener("click", closeCart);

$("#brandTabs").addEventListener("click", event => {
    const button = event.target.closest("[data-brand]");
    if (!button) return;
    $$("#brandTabs button").forEach(tab => {
        const active = tab === button;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", String(active));
    });
    $$("#productGrid .product-card").forEach(card => {
        card.classList.toggle("hidden", button.dataset.brand !== "all" && card.dataset.brand !== button.dataset.brand);
    });
});

const menuButton = $("#menuButton");
menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!open));
    $("#mainNavigation").classList.toggle("open", !open);
});
$("#mainNavigation").addEventListener("click", event => {
    if (!event.target.closest("a")) return;
    $("#mainNavigation").classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
});

const topbar = $(".topbar");
function updateTopbar() {
    topbar.classList.toggle("scrolled", window.scrollY > 70);
}
window.addEventListener("scroll", updateTopbar, { passive: true });
updateTopbar();

function animateLoading() {
    const count = $("#loadingCount");
    const startedAt = performance.now();
    const duration = 1250;
    const tick = now => {
        const progress = Math.min((now - startedAt) / duration, 1);
        count.textContent = Math.round(progress * 100);
        if (progress < 1) requestAnimationFrame(tick);
        else setTimeout(() => $("#loadingScreen").classList.add("done"), 180);
    };
    requestAnimationFrame(tick);
}
animateLoading();

const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        const target = Number(element.dataset.count);
        const startedAt = performance.now();
        const animate = now => {
            const progress = Math.min((now - startedAt) / 1200, 1);
            element.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3))).toLocaleString("mn-MN");
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
        counterObserver.unobserve(element);
    });
}, { threshold: 0.6 });
$$("[data-count]").forEach(element => counterObserver.observe(element));

const saveReminders = () => localStorage.setItem("tungalagReminders", JSON.stringify(reminders));
const dateText = date => `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;

function reminderInfo(reminder) {
    const installed = new Date(`${reminder.date}T00:00:00`);
    const due = new Date(installed);
    due.setMonth(due.getMonth() + reminder.months);
    const left = Math.ceil((due - new Date()) / 864e5);
    const urgent = left <= reminder.notice;
    return { due, left, urgent };
}

function renderReminders() {
    const list = $("#reminderList");
    list.innerHTML = reminders.length ? reminders.map(reminder => {
        const info = reminderInfo(reminder);
        const message = info.left < 0
            ? `Солих огноо ${-info.left} хоногоор хэтэрсэн`
            : info.urgent
                ? `Солиход ${info.left} хоног үлдлээ`
                : `${info.left} хоног үлдлээ`;
        return `<article class="reminder-card">
            <div><h3>${reminder.name}</h3><p>${message} · ${dateText(info.due)} ${reminder.months}-сарын солилт</p></div>
            <button type="button" data-remove="${reminder.id}">Устгах</button>
        </article>`;
    }).join("") : "";

    if (reminders.length) {
        const soonest = reminders
            .map(reminder => ({ reminder, info: reminderInfo(reminder) }))
            .sort((a, b) => a.info.left - b.info.left)[0];
        $("#replacementStatus").innerHTML = `
            <span>Санаамж</span>
            <strong>${soonest.reminder.name} — ${soonest.info.left < 0 ? "солих огноо хэтэрсэн" : `${soonest.info.left} хоног үлдсэн`}</strong>
        `;
    } else {
        $("#replacementStatus").innerHTML = `<span>Санаамж</span><strong>Төхөөрөмж бүртгэгдсэн байхгүй</strong>`;
    }

    return reminders
        .map(reminder => ({ reminder, info: reminderInfo(reminder) }))
        .filter(item => item.info.urgent);
}

const today = new Date().toISOString().slice(0, 10);
$("#installedDate").value = today;
$("#installedDate").max = today;
$("#replacementForm").addEventListener("submit", event => {
    event.preventDefault();
    const date = $("#installedDate").value;
    const name = $("#filterName").value;
    if (!name) {
        $("#filterName").reportValidity();
        return;
    }
    if (!date || new Date(`${date}T00:00:00`) > new Date()) {
        $("#installedDate").setCustomValidity("Ирээдүйн огноо сонгох боломжгүй.");
        $("#installedDate").reportValidity();
        return;
    }
    $("#installedDate").setCustomValidity("");
    reminders.push({
        id: Date.now(),
        name,
        date,
        months: Number($("#replaceMonths").value),
        notice: Number($("#noticeDays").value)
    });
    saveReminders();
    renderReminders();
    showToast("Шүүлтүүр солих санаамж үүсгэлээ.");
});
$("#installedDate").addEventListener("input", event => event.currentTarget.setCustomValidity(""));
$("#reminderList").addEventListener("click", event => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    reminders = reminders.filter(reminder => reminder.id !== Number(button.dataset.remove));
    saveReminders();
    renderReminders();
});

$("#notificationButton").addEventListener("click", async () => {
    if (!("Notification" in window)) {
        showToast("Таны хөтөч мэдэгдэл дэмжихгүй байна.");
        return;
    }
    const permission = await Notification.requestPermission();
    showToast(permission === "granted" ? "Хөтчийн мэдэгдэл идэвхжлээ." : "Мэдэгдэл зөвшөөрөгдсөнгүй.");
    if (permission === "granted") sendReminderNotifications();
});

function sendReminderNotifications() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const urgent = reminders
        .map(reminder => ({ reminder, info: reminderInfo(reminder) }))
        .filter(item => item.info.urgent);
    if (!urgent.length) return;
    const todayKey = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem("tungalagNotified") === todayKey) return;
    localStorage.setItem("tungalagNotified", todayKey);
    urgent.forEach(({ reminder, info }) => {
        new Notification("Шүүлтүүр солих сануулга", {
            body: `${reminder.name}: ${info.left < 0 ? "солих огноо хэтэрсэн" : `${info.left} хоног үлдлээ`}`
        });
    });
}

$("#contactForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    $("#contactMessage").textContent = "Таны хүсэлт амжилттай илгээгдлээ. Бид удахгүй холбогдоно.";
    event.currentTarget.reset();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeCart();
        $("#mainNavigation").classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
    }
});

renderCart();
renderReminders();
sendReminderNotifications();
