const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = amount => new Intl.NumberFormat("mn-MN").format(amount) + "₮";
const toast = message => {
    const element = $("#toast");
    element.textContent = message;
    element.classList.add("s");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => element.classList.remove("s"), 2600);
};

window.addEventListener("load", () => {
    setTimeout(() => document.body.classList.add("hero-filled"), 450);
});

const products = [
    { id: 1, cat: "home", type: "ГЭРИЙН СИСТЕМ", name: "Гэрийн үндсэн шүүлтүүр", price: 289000, image: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=700&q=82", tag: "ОНЦЛОХ" },
    { id: 2, cat: "drink", type: "УНДНЫ УС", name: "Осмос ундны усны систем", price: 425000, image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=700&q=82", tag: "ШИНЭ" },
    { id: 3, cat: "drink", type: "УС УУДАГ САВ", name: "Шүүлтүүртэй ус уудаг сав 1.5л", price: 59000, image: "https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=700&q=82", tag: "" },
    { id: 4, cat: "drink", type: "УС УУДАГ ХУРУУ САВ", name: "Шүүлтүүртэй ундны сав 600мл", price: 39000, image: "https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=700&q=82", tag: "ХЯМД" },
    { id: 5, cat: "drink", type: "УНДНЫ УС", name: "Крантанд суурилуулах шүүгч", price: 79000, image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=700&q=82", tag: "" },
    { id: 6, cat: "home", type: "ГАЛ ТОГООНЫ", name: "Гал тогооны усны шүүлтүүр", price: 179000, image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=82", tag: "" },
    { id: 7, cat: "replacement", type: "СОЛИХ ШҮҮЛТҮҮР", name: "Нүүрсэн блок шүүлтүүр", price: 68000, image: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=700&q=82&sat=-35", tag: "" },
    { id: 8, cat: "replacement", type: "СЭЛБЭГ", name: "Мембран, UV чийдэн иж бүрдэл", price: 119000, image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=700&q=82", tag: "" }
];

const grid = $("#grid");
const cartItems = $("#cartItems");
const drawer = $("#cartDrawer");
const drawerScrim = $("#drawerScrim");
let category = "all";
let query = "";
let cart = [];
let reminders = [];

try {
    const savedCart = JSON.parse(localStorage.getItem("tungalagCart") || "[]");
    cart = savedCart.map(saved => {
        const product = products.find(item => item.id === saved.id);
        return product && Number.isInteger(saved.quantity) && saved.quantity > 0
            ? { ...product, quantity: saved.quantity }
            : null;
    }).filter(Boolean);
} catch (error) {
    localStorage.removeItem("tungalagCart");
}

function renderProducts() {
    const visibleProducts = products.filter(product =>
        (category === "all" || product.cat === category) &&
        product.name.toLocaleLowerCase("mn").includes(query)
    );

    grid.innerHTML = visibleProducts.length ? visibleProducts.map((product, index) => `
        <article class="pc" style="animation-delay:${index * 45}ms">
            <div class="pv">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                ${product.tag ? `<span class="tg">${product.tag}</span>` : ""}
            </div>
            <small>${product.type}</small>
            <h3>${product.name}</h3>
            <div class="pr">
                <span>${money(product.price)}</span>
                <button class="add" data-id="${product.id}" aria-label="${product.name} сагсанд нэмэх">＋</button>
            </div>
        </article>
    `).join("") : `<p class="no-results">Таны хайлтад тохирох бүтээгдэхүүн олдсонгүй.</p>`;
}

function saveCart() {
    localStorage.setItem("tungalagCart", JSON.stringify(
        cart.map(({ id, quantity }) => ({ id, quantity }))
    ));
}

function renderCart() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    $("#cn").textContent = count;
    $("#drawerCount").textContent = `(${count})`;
    $("#cartTotal").textContent = money(total);

    cartItems.innerHTML = cart.length ? cart.map(item => `
        <li class="cart-line">
            <img src="${item.image}" alt="">
            <div>
                <h3>${item.name}</h3>
                <p>${money(item.price)}</p>
                <div class="quantity-control">
                    <button type="button" data-quantity="-1" data-id="${item.id}" aria-label="Тоо ширхэг хасах">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-quantity="1" data-id="${item.id}" aria-label="Тоо ширхэг нэмэх">+</button>
                </div>
            </div>
            <strong>${money(item.price * item.quantity)}</strong>
        </li>
    `).join("") : `<li class="drawer-empty">Таны сагс хоосон байна.</li>`;
}

function openCart() {
    drawer.classList.add("open");
    drawerScrim.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $("#closeCart").focus();
}

function closeCart() {
    drawer.classList.remove("open");
    drawerScrim.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

grid.addEventListener("click", event => {
    const button = event.target.closest("[data-id]");
    if (!button) return;
    const product = products.find(item => item.id === Number(button.dataset.id));
    const existing = cart.find(item => item.id === product.id);
    if (existing) existing.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    saveCart();
    renderCart();
    toast(`${product.name} сагсанд нэмэгдлээ`);
});

cartItems.addEventListener("click", event => {
    const button = event.target.closest("[data-quantity]");
    if (!button) return;
    const item = cart.find(product => product.id === Number(button.dataset.id));
    item.quantity += Number(button.dataset.quantity);
    cart = cart.filter(product => product.quantity > 0);
    saveCart();
    renderCart();
});

$("#tabs").addEventListener("click", event => {
    const button = event.target.closest("button[data-c]");
    if (!button) return;
    category = button.dataset.c;
    $$("#tabs button").forEach(tab => {
        const active = tab === button;
        tab.classList.toggle("on", active);
        tab.setAttribute("aria-pressed", String(active));
    });
    renderProducts();
});

$("#productSearch").addEventListener("input", event => {
    query = event.target.value.trim().toLocaleLowerCase("mn");
    renderProducts();
});

$("#cb").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
drawerScrim.addEventListener("click", closeCart);
$("#clearCart").addEventListener("click", () => {
    cart = [];
    saveCart();
    renderCart();
});
$(".checkout").addEventListener("click", closeCart);
document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        $("#productSearch").focus();
        $("#shop").scrollIntoView({ behavior: "smooth" });
    }
    if (event.key === "Escape") {
        closeCart();
        $("#mainNav").classList.remove("open");
        $("#menuToggle").setAttribute("aria-expanded", "false");
    }
});

$("#menuToggle").addEventListener("click", event => {
    const button = event.currentTarget;
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    $("#mainNav").classList.toggle("open", !expanded);
});
$("#mainNav").addEventListener("click", event => {
    if (!event.target.closest("a")) return;
    $("#mainNav").classList.remove("open");
    $("#menuToggle").setAttribute("aria-expanded", "false");
});

/* Filter replacement reminders */
const REMINDER_KEY = "tungalagReminders";
try {
    reminders = JSON.parse(localStorage.getItem(REMINDER_KEY) || "[]");
} catch (error) {
    localStorage.removeItem(REMINDER_KEY);
}
const saveReminders = () => localStorage.setItem(REMINDER_KEY, JSON.stringify(reminders));
const formatDate = date =>
    `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;

function getReminderStatus(reminder) {
    const installed = new Date(`${reminder.date}T00:00:00`);
    const due = new Date(installed);
    due.setMonth(due.getMonth() + reminder.months);
    const daysLeft = Math.ceil((due - new Date()) / 864e5);
    const totalDays = Math.max(1, (due - installed) / 864e5);
    const progress = Math.min(100, Math.max(0, (1 - daysLeft / totalDays) * 100));
    const status = daysLeft < 0 ? "over" : daysLeft <= reminder.notice ? "soon" : "ok";
    return { due, daysLeft, progress, status };
}

function renderReminders() {
    $("#rl").innerHTML = reminders.length ? reminders.map(reminder => {
        const info = getReminderStatus(reminder);
        const message = info.status === "over"
            ? `${-info.daysLeft} хоногоор хэтэрсэн — солих шаардлагатай`
            : info.status === "soon"
                ? `Солих хугацаа дөхөж байна — ${info.daysLeft} хоног үлдсэн`
                : `${info.daysLeft} хоног үлдсэн`;
        return `<article class="ri ${info.status}">
            <span class="chip">${message}</span>
            <h3>${reminder.name}</h3>
            <p>Суулгасан: ${formatDate(new Date(`${reminder.date}T00:00:00`))} · Солих: <b>${formatDate(info.due)}</b> · ${reminder.months} сар тутам</p>
            <div class="pg"><i style="width:${info.progress}%"></i></div>
            <div class="ra">${info.status !== "ok" ? `<a href="#shop" data-go="replacement">Сэлбэг үзэх</a>` : ""}
                <button type="button" data-del="${reminder.id}">Устгах</button></div>
        </article>`;
    }).join("") : `<div class="empty">Сануулга алга байна. Шүүлтүүрийнхээ мэдээллийг оруулж нэмнэ үү.</div>`;

    const urgent = reminders.map(reminder => ({ reminder, info: getReminderStatus(reminder) }))
        .filter(item => item.info.status !== "ok");
    const alertBox = $("#al");
    if (urgent.length && !sessionStorage.getItem("alx")) {
        const { reminder, info } = urgent.sort((a, b) => a.info.daysLeft - b.info.daysLeft)[0];
        $("#alt").textContent = info.status === "over"
            ? `${reminder.name} солих хугацаа хэтэрсэн байна.`
            : `${reminder.name} солиход ${info.daysLeft} хоног үлдлээ.`;
        alertBox.classList.add("show");
    } else {
        alertBox.classList.remove("show");
    }
    return urgent;
}

function notifyUrgent(urgent) {
    if (!("Notification" in window) || Notification.permission !== "granted" || !urgent.length) return;
    const today = new Date().toDateString();
    if (localStorage.getItem("tungalagNotified") === today) return;
    localStorage.setItem("tungalagNotified", today);
    urgent.forEach(({ reminder, info }) => new Notification("Тунгалаг — шүүлтүүр солих сануулга", {
        body: `${reminder.name}: ${info.daysLeft < 0 ? "солих хугацаа хэтэрсэн" : `${info.daysLeft} хоногийн дараа солино`}`
    }));
}

$("#rd").value = new Date().toISOString().slice(0, 10);
$("#rd").max = $("#rd").value;
$("#rf").addEventListener("submit", event => {
    event.preventDefault();
    const date = $("#rd").value;
    if (new Date(`${date}T00:00:00`) > new Date()) {
        $("#rd").setCustomValidity("Ирээдүйн огноо сонгох боломжгүй.");
        $("#rd").reportValidity();
        return;
    }
    $("#rd").setCustomValidity("");
    reminders.push({
        id: Date.now(),
        name: $("#rn").value,
        date,
        months: Number($("#rm").value),
        notice: Number($("#rb").value)
    });
    saveReminders();
    sessionStorage.removeItem("alx");
    notifyUrgent(renderReminders());
    toast("Шүүлтүүр солих сануулга нэмэгдлээ.");
});
$("#rd").addEventListener("input", event => event.currentTarget.setCustomValidity(""));
$("#rl").addEventListener("click", event => {
    const removeButton = event.target.closest("[data-del]");
    if (removeButton) {
        reminders = reminders.filter(item => item.id !== Number(removeButton.dataset.del));
        saveReminders();
        renderReminders();
        return;
    }
    const spareLink = event.target.closest("[data-go]");
    if (spareLink) {
        category = spareLink.dataset.go;
        $$("#tabs button").forEach(button => {
            const active = button.dataset.c === category;
            button.classList.toggle("on", active);
            button.setAttribute("aria-pressed", String(active));
        });
        renderProducts();
    }
});
$("#alx").addEventListener("click", () => {
    sessionStorage.setItem("alx", "1");
    $("#al").classList.remove("show");
});
$("#nt").addEventListener("click", async () => {
    if (!("Notification" in window)) {
        toast("Таны хөтөч мэдэгдэл дэмжихгүй байна.");
        return;
    }
    const permission = await Notification.requestPermission();
    toast(permission === "granted" ? "Хөтчийн мэдэгдэл асаалаа." : "Мэдэгдэл зөвшөөрөгдсөнгүй.");
    if (permission === "granted") notifyUrgent(renderReminders());
});
notifyUrgent(renderReminders());

$("#f").addEventListener("submit", event => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    toast("Баярлалаа! Тун удахгүй тантай холбогдоно.");
    event.currentTarget.reset();
});

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        entry.target.querySelectorAll("[data-n]").forEach(element => {
            const target = Number(element.dataset.n);
            const startedAt = performance.now();
            const animate = now => {
                const progress = Math.min((now - startedAt) / 1200, 1);
                element.textContent = Math.round(target * (1 - Math.pow(1 - progress, 4))) + "+";
                if (progress < 1) requestAnimationFrame(animate);
            };
            requestAnimationFrame(animate);
        });
        revealObserver.unobserve(entry.target);
    });
}, { threshold: 0.15 });
$$(".rv").forEach(element => revealObserver.observe(element));

renderProducts();
renderCart();
