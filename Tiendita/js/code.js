odoo.define('tienda_basic.main', function (require) {
    'use strict';

    var publicWidget = require('web.public.widget');

    // =====================
    // DATOS DE PRODUCTOS
    // =====================
    const PRODUCTS = [
        { id: 0,  name: "Termo - Negro",                  price: 37245 },
        { id: 1,  name: "Termo - Rosado",                 price: 37245 },
        { id: 2,  name: "Termo - Azul",                   price: 37245 },
        { id: 3,  name: "Termo - Café",                   price: 37245 },
        { id: 4,  name: "Dentyfarm - Pequeño",            price: 12994 },
        { id: 5,  name: "Dentyfarm - Grande",             price: 20167 },
        { id: 6,  name: "Basic Fresh",                    price: 13158 },
        { id: 7,  name: "Orenda PAW Bálsamo",             price: 19500 },
        { id: 8,  name: "Orenda Solución Ótica",          price: 24628 },
        { id: 9,  name: "Orenda Crema 30g",               price: 21660 },
        { id: 10, name: "Baxidin Champú",                 price: 29200 },
        { id: 11, name: "Otofarm",                        price: 18526 },
        { id: 12, name: "Otocure",                        price: 28512 },
        { id: 13, name: "Orenda Sol. Ótica Limpiadora",   price: 19743 },
    ];

    function getProductById(id) {
        return PRODUCTS.find(p => p.id === id) || null;
    }

    function formatPrice(price) {
        return '$' + price.toLocaleString('es-CO');
    }

    // =====================
    // TIENDA
    // =====================
    publicWidget.registry.TiendaShop = publicWidget.Widget.extend({
        selector: '.tienda-shop-page',

        start: function () {
            this._initFilters();
            this._initCart();
            return this._super.apply(this, arguments);
        },

        _initFilters: function () {
            var self = this;
            this.$('.filter-item').on('click', function () {
                self.$('.filter-item').removeClass('active');
                $(this).addClass('active');
                const cat = $(this).data('filter');
                self.$('.product').each(function () {
                    $(this).toggle(cat === 'todos' || $(this).data('category') === cat);
                });
            });
        },

        _initCart: function () {
            var self = this;
            this.cart = {};

            this.$modal      = this.$('#cart-modal');
            this.$cartList   = this.$('#cart-list-modal');
            this.$cartTotal  = this.$('#cart-total-modal');

            this.$('.add').on('click', function () {
                const id = parseInt($(this).data('id'));
                const product = getProductById(id);
                if (!product) return;
                self.cart[id] = (self.cart[id] || 0) + 1;
                self._updateCartModal();
                self.$modal.removeClass('hidden');
            });

            this.$('#close-modal').on('click',       () => this.$modal.addClass('hidden'));
            this.$('#continue-shopping').on('click', () => this.$modal.addClass('hidden'));
            this.$('#finish-purchase').on('click',   () => {
                alert('¡Compra terminada! Gracias 🎉');
                this.cart = {};
                this._updateCartModal();
                this.$modal.addClass('hidden');
            });
        },

        _updateCartModal: function () {
            this.$cartList.empty();
            let total = 0;
            Object.entries(this.cart).forEach(([id, qty]) => {
                const product = getProductById(parseInt(id));
                if (!product) return;
                const subtotal = product.price * qty;
                total += subtotal;
                this.$cartList.append(`<li>${product.name} x${qty} — ${formatPrice(subtotal)}</li>`);
            });
            this.$cartTotal.text('Total: ' + formatPrice(total));
        },
    });

// =====================
// CARRITO
// =====================

const cartContainer = document.getElementById("cart-products");

let cart = JSON.parse(localStorage.getItem("cart")) || [];

// RENDER

function renderCart() {

    if (!cartContainer) return;

    cartContainer.innerHTML = "";

    let subtotal = 0;

    cart.forEach((product, index) => {

        subtotal += product.price * product.quantity;

        const oldPrice = product.price + 5000;

        cartContainer.innerHTML += `

            <div class="cart-item">

                <div class="cart-left">

                    <div class="cart-check">
                        <input type="checkbox" checked>
                    </div>

                    <div class="cart-image">
                        <img src="${product.image}">
                    </div>

                    <div class="cart-info">

                        <h3>${product.name}</h3>

                        <p class="brand">
                            TIENDITA BASIC
                        </p>

                        <span class="shipping">
                            Envío gratis
                        </span>

                    </div>

                </div>

                <div class="cart-right">

                    <div class="cart-price">

                        <span class="current-price">
                            $${(product.price * product.quantity).toLocaleString()}
                        </span>

                        <span class="old-price">
                            $${oldPrice.toLocaleString()}
                        </span>

                    </div>

                    <div class="quantity">

                        <button onclick="decreaseQuantity(${index})">
                            -
                        </button>

                        <span>${product.quantity}</span>

                        <button onclick="increaseQuantity(${index})">
                            +
                        </button>

                    </div>

                </div>

            </div>

        `;
    });

    const discount = subtotal * 0.10;
    const total = subtotal - discount;

    document.getElementById("summary-products").innerText =
        `$${subtotal.toLocaleString()}`;

    document.getElementById("summary-discount").innerText =
        `-$${discount.toLocaleString()}`;

    document.getElementById("summary-total").innerText =
        `$${total.toLocaleString()}`;
}

// AGREGAR PRODUCTOS DESDE SHOP

const addButtons = document.querySelectorAll(".add");

addButtons.forEach(button => {

    button.addEventListener("click", () => {

        const productCard = button.closest(".product");

        const product = {

            id: button.dataset.id,

            name: productCard.querySelector("h4").innerText,

            price: parseInt(
                productCard
                    .querySelector(".price")
                    .innerText
                    .replace("$", "")
                    .replace(/\./g, "")
            ),

            image: productCard.querySelector("img").src,

            quantity: 1
        };

        const existingProduct = cart.find(item => item.id === product.id);

        if (existingProduct) {

            existingProduct.quantity++;

        } else {

            cart.push(product);

        }

        localStorage.setItem("cart", JSON.stringify(cart));
    });
});

// AUMENTAR

function increaseQuantity(index) {

    cart[index].quantity++;

    updateCart();
}

// DISMINUIR

function decreaseQuantity(index) {

    if (cart[index].quantity > 1) {

        cart[index].quantity--;

    } else {

        cart.splice(index, 1);
    }

    updateCart();
}

// ACTUALIZAR

function updateCart() {

    localStorage.setItem("cart", JSON.stringify(cart));

    renderCart();
}

// INICIAR

renderCart();
});