const products = [
    {id:1,name:"Базовая футболка",price:120,color:"Черный",sizes:["S","M","L","XL"],emoji:"👕",badge:"ХИТ"},
    {id:2,name:"Худи Oversize",price:280,color:"Серый",sizes:["M","L","XL"],emoji:"🧥",badge:"NEW"},
    {id:3,name:"Классическая рубашка",price:190,color:"Белый",sizes:["S","M","L"],emoji:"👔",badge:""},
    {id:4,name:"Спортивные брюки",price:220,color:"Черный",sizes:["S","M","L","XL"],emoji:"👖",badge:""},
    {id:5,name:"Свитшот Comfort",price:250,color:"Бежевый",sizes:["XS","S","M","L"],emoji:"🧶",badge:"NEW"},
    {id:6,name:"Джинсовая куртка",price:350,color:"Синий",sizes:["S","M","L","XL"],emoji:"🧥",badge:""},
    {id:7,name:"Зелёная футболка",price:130,color:"Зеленый",sizes:["XS","S","M","L"],emoji:"👕",badge:""},
    {id:8,name:"Серые шорты",price:160,color:"Серый",sizes:["S","M","L","XL"],emoji:"🩳",badge:""}
];

const $ = id => document.getElementById(id);

let cart = JSON.parse(localStorage.getItem("stylehub-cart") || "[]");
let favorites = JSON.parse(localStorage.getItem("stylehub-favorites") || "[]");
let favoriteOnly = false;

function saveState() {
    localStorage.setItem("stylehub-cart", JSON.stringify(cart));
    localStorage.setItem("stylehub-favorites", JSON.stringify(favorites));
}

function money(value) {
    return value.toLocaleString("ru-RU") + " сомони";
}

function renderProducts() {
    const search = $("searchInput").value.toLowerCase();
    const size = $("sizeFilter").value;
    const color = $("colorFilter").value;
    const sort = $("sortFilter").value;

    let list = products.filter(p =>
        p.name.toLowerCase().includes(search) &&
        (!size || p.sizes.includes(size)) &&
        (!color || p.color === color) &&
        (!favoriteOnly || favorites.includes(p.id))
    );

    if (sort === "low") list.sort((a,b) => a.price-b.price);
    if (sort === "high") list.sort((a,b) => b.price-a.price);

    $("resultCount").textContent = list.length + " товаров";
    $("emptyState").classList.toggle("hidden", list.length !== 0);

    $("productsGrid").innerHTML = list.map(p => `
        <article class="product-card">
            <div class="product-image">
                ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
                <button class="favorite-btn ${favorites.includes(p.id) ? "active" : ""}"
                    data-favorite="${p.id}">
                    ${favorites.includes(p.id) ? "♥" : "♡"}
                </button>
                <span class="emoji">${p.emoji}</span>
            </div>

            <div class="product-info">
                <div class="product-top">
                    <div>
                        <div class="product-name">${p.name}</div>
                        <div class="product-color">${p.color}</div>
                    </div>
                    <div class="price">${money(p.price)}</div>
                </div>

                <div class="sizes">
                    ${p.sizes.map(s => `<span class="size-chip">${s}</span>`).join("")}
                </div>

                <button class="add-btn" data-add="${p.id}">
                    ДОБАВИТЬ В КОРЗИНУ
                </button>
            </div>
        </article>
    `).join("");
}

function renderCounts() {
    $("cartCount").textContent =
        cart.reduce((sum,item) => sum + item.qty, 0);

    $("favoriteCount").textContent = favorites.length;
}

function addToCart(id) {
    const item = cart.find(x => x.id === id);

    if (item) {
        item.qty++;
    } else {
        cart.push({id,qty:1});
    }

    saveState();
    renderCart();
    renderCounts();
    showToast("Товар добавлен в корзину");
}

function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(x => x !== id);
    } else {
        favorites.push(id);
    }

    saveState();
    renderProducts();
    renderCounts();
}

function renderCart() {
    const items = cart.map(item => ({
        ...item,
        product: products.find(p => p.id === item.id)
    })).filter(item => item.product);

    $("cartItems").innerHTML = items.length
        ? items.map(item => `
            <div class="cart-row">
                <div class="cart-thumb">${item.product.emoji}</div>

                <div>
                    <h4>${item.product.name}</h4>
                    <p>${item.product.color} · ${money(item.product.price)}</p>

                    <div class="quantity">
                        <button data-qty="${item.id}" data-change="-1">−</button>
                        <span>${item.qty}</span>
                        <button data-qty="${item.id}" data-change="1">+</button>
                    </div>
                </div>

                <button class="remove-btn" data-remove="${item.id}">×</button>
            </div>
        `).join("")
        : `<div class="empty-state">Корзина пока пуста 🛒</div>`;

    const total = items.reduce(
        (sum,item) => sum + item.product.price * item.qty, 0
    );

    $("cartTotal").textContent = money(total);
}

function showToast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");

    setTimeout(() => {
        $("toast").classList.remove("show");
    }, 1900);
}

function openCart() {
    $("cartPanel").classList.add("open");
    $("overlay").classList.remove("hidden");
}

function closeCart() {
    $("cartPanel").classList.remove("open");
    $("overlay").classList.add("hidden");
}

$("productsGrid").addEventListener("click", e => {
    const add = e.target.closest("[data-add]");
    const fav = e.target.closest("[data-favorite]");

    if (add) addToCart(Number(add.dataset.add));
    if (fav) toggleFavorite(Number(fav.dataset.favorite));
});

$("cartItems").addEventListener("click", e => {
    const qty = e.target.closest("[data-qty]");
    const remove = e.target.closest("[data-remove]");

    if (qty) {
        const item = cart.find(x => x.id === Number(qty.dataset.qty));

        item.qty += Number(qty.dataset.change);

        if (item.qty <= 0) {
            cart = cart.filter(x => x.id !== item.id);
        }

        saveState();
        renderCart();
        renderCounts();
    }

    if (remove) {
        cart = cart.filter(x => x.id !== Number(remove.dataset.remove));

        saveState();
        renderCart();
        renderCounts();
    }
});

["searchInput","sizeFilter","colorFilter","sortFilter"].forEach(id => {
    $(id).addEventListener(
        id === "searchInput" ? "input" : "change",
        renderProducts
    );
});

$("resetBtn").addEventListener("click", () => {
    $("searchInput").value = "";
    $("sizeFilter").value = "";
    $("colorFilter").value = "";
    $("sortFilter").value = "default";

    favoriteOnly = false;
    $("favoritesBtn").classList.remove("selected");

    renderProducts();
});

$("favoritesBtn").addEventListener("click", () => {
    favoriteOnly = !favoriteOnly;

    renderProducts();

    $("catalog").scrollIntoView({behavior:"smooth"});
});

$("cartBtn").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);

$("checkoutBtn").addEventListener("click", () => {
    if (!cart.length) {
        showToast("Сначала добавь товар в корзину");
        return;
    }

    showToast("Демонстрация: оплата пока не подключена");
});

renderProducts();
renderCart();
renderCounts();