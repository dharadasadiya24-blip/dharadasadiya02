
// ========================================
// ROYAL SCENTS - MAIN JAVASCRIPT
// ========================================

// Cart
let cart = JSON.parse(localStorage.getItem("royalScentsCart")) || [];

// Current products
let allProducts = window.products || [];

// ========================================
// PAGE INITIALIZATION
// ========================================

document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
    updateCartCount();
    setupSearch();
    setupFilters();
    setupSorting();
    setupMobileMenu();
    setupCart();
});

// ========================================
// PRODUCT RENDERING
// ========================================

function renderProducts(products = allProducts) {
    const container = document.getElementById("productGrid");

    if (!container) return;

    if (products.length === 0) {
        container.innerHTML = `
            <div class="no-products">
                <h3>No perfumes found</h3>
                <p>Try another search or filter.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = products.map(product => `
        <div class="product-card">

            <div class="product-image">
                <img 
                    src="${product.image || 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600'}"
                    alt="${product.name}"
                    loading="lazy"
                >

                <span class="product-badge">
                    ${product.badge || "Luxury"}
                </span>

                <button 
                    class="quick-view"
                    onclick="showProductDetails('${product.id}')">
                    Quick View
                </button>
            </div>

            <div class="product-info">

                <span class="product-category">
                    ${product.category || "Luxury Fragrance"}
                </span>

                <h3>${product.name}</h3>

                <p class="product-family">
                    ${product.family || "Premium Fragrance"}
                </p>

                <div class="product-price">
                    <strong>₹${Number(product.price).toLocaleString("en-IN")}</strong>
                    ${
                        product.oldPrice
                        ? `<del>₹${Number(product.oldPrice).toLocaleString("en-IN")}</del>`
                        : ""
                    }
                </div>

                <button 
                    class="add-cart-btn"
                    onclick="addToCart('${product.id}')">
                    ADD TO CART
                </button>

            </div>
        </div>
    `).join("");
}

// ========================================
// SEARCH FUNCTIONALITY
// ========================================

function setupSearch() {
    const searchInput = document.getElementById("searchInput");

    if (!searchInput) return;

    searchInput.addEventListener("input", () => {
        const searchText = searchInput.value.toLowerCase().trim();

        const filtered = allProducts.filter(product => {
            return (
                product.name?.toLowerCase().includes(searchText) ||
                product.category?.toLowerCase().includes(searchText) ||
                product.family?.toLowerCase().includes(searchText) ||
                product.topNotes?.toLowerCase().includes(searchText) ||
                product.heartNotes?.toLowerCase().includes(searchText) ||
                product.baseNotes?.toLowerCase().includes(searchText)
            );
        });

        renderProducts(filtered);
    });
}

// ========================================
// FILTER FUNCTIONALITY
// ========================================

function setupFilters() {
    const filterButtons = document.querySelectorAll("[data-filter]");

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            const filter = button.dataset.filter;

            let filtered = allProducts;

            if (filter !== "all") {
                filtered = allProducts.filter(product =>
                    product.category?.toLowerCase() === filter.toLowerCase()
                );
            }

            renderProducts(filtered);

            filterButtons.forEach(btn =>
                btn.classList.remove("active")
            );

            button.classList.add("active");
        });
    });
}

// ========================================
// SORTING FUNCTIONALITY
// ========================================

function setupSorting() {
    const sortSelect = document.getElementById("sortSelect");

    if (!sortSelect) return;

    sortSelect.addEventListener("change", () => {
        let sorted = [...allProducts];

        switch (sortSelect.value) {

            case "price-low":
                sorted.sort((a, b) => a.price - b.price);
                break;

            case "price-high":
                sorted.sort((a, b) => b.price - a.price);
                break;

            case "name":
                sorted.sort((a, b) =>
                    a.name.localeCompare(b.name)
                );
                break;

            case "popular":
                sorted.sort((a, b) =>
                    (b.popularity || 0) - (a.popularity || 0)
                );
                break;
        }

        renderProducts(sorted);
    });
}

// ========================================
// PRODUCT DETAILS MODAL
// ========================================

function showProductDetails(productId) {
    const product = allProducts.find(
        item => String(item.id) === String(productId)
    );

    if (!product) return;

    let modal = document.getElementById("productModal");

    if (!modal) {
        modal = document.createElement("div");
        modal.id = "productModal";
        modal.className = "modal";
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="modal-content product-detail-modal">

            <button class="close-modal" onclick="closeProductModal()">
                &times;
            </button>

            <div class="detail-layout">

                <div class="detail-image">
                    <img 
                        src="${product.image || 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600'}"
                        alt="${product.name}">
                </div>

                <div class="detail-info">

                    <span class="product-category">
                        ${product.category || "Luxury Perfume"}
                    </span>

                    <h2>${product.name}</h2>

                    <h3>₹${Number(product.price).toLocaleString("en-IN")}</h3>

                    <p>${product.description || "Discover a luxurious fragrance experience."}</p>

                    <div class="fragrance-notes">
                        <h4>Fragrance Family</h4>
                        <p>${product.family || "Premium"}</p>

                        <h4>Top Notes</h4>
                        <p>${product.topNotes || "Fresh fragrance accords"}</p>

                        <h4>Heart Notes</h4>
                        <p>${product.heartNotes || "Floral and aromatic accords"}</p>

                        <h4>Base Notes</h4>
                        <p>${product.baseNotes || "Warm woody accords"}</p>

                        <h4>Ingredient Inspiration</h4>
                        <p>${product.ingredients || "Inspired by premium fragrance ingredients."}</p>
                    </div>

                    <button 
                        class="add-cart-btn"
                        onclick="addToCart('${product.id}')">
                        ADD TO CART
                    </button>

                </div>
            </div>
        </div>
    `;

    modal.style.display = "flex";
}

function closeProductModal() {
    const modal = document.getElementById("productModal");

    if (modal) {
        modal.style.display = "none";
    }
}

// ========================================
// ADD TO CART
// ========================================

function addToCart(productId) {
    const product = allProducts.find(
        item => String(item.id) === String(productId)
    );

    if (!product) return;

    const existingItem = cart.find(
        item => String(item.id) === String(productId)
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            quantity: 1
        });
    }

    saveCart();
    updateCartCount();

    showNotification(product.name + " added to cart!");

    closeProductModal();
}

// ========================================
// SAVE CART
// ========================================

function saveCart() {
    localStorage.setItem(
        "royalScentsCart",
        JSON.stringify(cart)
    );
}

// ========================================
// CART COUNT
// ========================================

function updateCartCount() {
    const count = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    document.querySelectorAll(".cart-count").forEach(element => {
        element.textContent = count;
    });
}

// ========================================
// CART DISPLAY
// ========================================

function setupCart() {
    const cartButton = document.getElementById("cartButton");

    if (cartButton) {
        cartButton.addEventListener("click", openCart);
    }

    const closeButton = document.getElementById("closeCart");

    if (closeButton) {
        closeButton.addEventListener("click", closeCart);
    }

    const checkoutButton = document.getElementById("checkoutButton");

    if (checkoutButton) {
        checkoutButton.addEventListener("click", checkout);
    }
}

function openCart() {
    const cartModal = document.getElementById("cartModal");

    if (cartModal) {
        cartModal.style.display = "flex";
        renderCart();
    }
}

function closeCart() {
    const cartModal = document.getElementById("cartModal");

    if (cartModal) {
        cartModal.style.display = "none";
    }
}

// ========================================
// RENDER CART ITEMS
// ========================================

function renderCart() {
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");

    if (!cartItems || !cartTotal) return;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <p class="empty-cart">
                Your shopping bag is empty.
            </p>
        `;

        cartTotal.textContent = "₹0";
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">

            <img 
                src="${item.image || 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=200'}"
                alt="${item.name}">

            <div class="cart-item-info">
                <h4>${item.name}</h4>

                <p>₹${item.price.toLocaleString("en-IN")}</p>

                <div class="quantity-control">

                    <button onclick="changeQuantity('${item.id}', -1)">
                        -
                    </button>

                    <span>${item.quantity}</span>

                    <button onclick="changeQuantity('${item.id}', 1)">
                        +
                    </button>

                </div>
            </div>

            <button 
                class="remove-item"
                onclick="removeFromCart('${item.id}')">
                Remove
            </button>

        </div>
    `).join("");

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    cartTotal.textContent = "₹" + total.toLocaleString("en-IN");
}

// ========================================
// CHANGE QUANTITY
// ========================================

function changeQuantity(productId, amount) {
    const item = cart.find(
        product => String(product.id) === String(productId)
    );

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(
            product => String(product.id) !== String(productId)
        );
    }

    saveCart();
    updateCartCount();
    renderCart();
}

// ========================================
// REMOVE FROM CART
// ========================================

function removeFromCart(productId) {
    cart = cart.filter(
        item => String(item.id) !== String(productId)
    );

    saveCart();
    updateCartCount();
    renderCart();
}

// ========================================
// CHECKOUT
// ========================================

function checkout() {
    if (cart.length === 0) {
        showNotification("Your cart is empty!");
        return;
    }

    showNotification(
        "Checkout is not connected yet. Online payment setup is required."
    );
}

// ========================================
// MOBILE MENU
// ========================================

function setupMobileMenu() {
    const menuButton = document.getElementById("menuButton");
    const navMenu = document.getElementById("navMenu");

    if (!menuButton || !navMenu) return;

    menuButton.addEventListener("click", () => {
        navMenu.classList.toggle("active");
        menuButton.classList.toggle("active");
    });
}

// ========================================
// NOTIFICATION
// ========================================

function showNotification(message) {
    let notification = document.getElementById("notification");

    if (!notification) {
        notification = document.createElement("div");
        notification.id = "notification";
        notification.className = "notification";
        document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.classList.add("show");

    clearTimeout(window.notificationTimer);

    window.notificationTimer = setTimeout(() => {
        notification.classList.remove("show");
    }, 2500);
}

// ========================================
// CLOSE MODALS ON OUTSIDE CLICK
// ========================================

window.addEventListener("click", event => {
    const productModal = document.getElementById("productModal");
    const cartModal = document.getElementById("cartModal");

    if (event.target === productModal) {
        closeProductModal();
    }

    if (event.target === cartModal) {
        closeCart();
    }
});

// ========================================
// END OF ROYAL SCENTS JAVASCRIPT
// ========================================
