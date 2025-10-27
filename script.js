// Komentar: Data Produk (Simulasi Database) - HARUS SINKRON dengan data-name di HTML
const products = [
    { id: 'v-101', name: 'Mclaren F1 LM', price: 19800000, qty: 1 },
    { id: 'e-911', name: 'Lamborghini Veneno', price: 4000000, qty: 1 },
];

// Komentar: Status Keranjang Belanja Global
let cart = [];

// KOMENTAR PENTING: Nomor WhatsApp tujuan
const WHATSAPP_NUMBER = '6281287226606';

// Komentar: Fungsi untuk membuat link WhatsApp dengan pesan ter-encode
const generateWhatsappLink = (message) => {
    // encodeURIComponent memastikan pesan aman untuk URL
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
};

// Komentar: Fungsi untuk Memformat Harga ke Mata Uang (USD)
const formatCurrency = (amount) => {
    // Menggunakan Intl.NumberFormat untuk format mata uang yang rapi
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
    }).format(amount);
};

// Komentar: Fungsi untuk Memperbarui Tampilan Keranjang (Cart Modal)
const updateCartDisplay = () => {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotalPrice = document.getElementById('cart-total-price');
    
    let totalItems = 0;
    let totalPrice = 0;
    
    cartItemsContainer.innerHTML = ''; 

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-message">Your vault is currently empty.</p>';
    } else {
        cart.forEach(item => {
            totalItems += item.qty;
            totalPrice += item.price * item.qty;

            const itemElement = document.createElement('div');
            itemElement.classList.add('cart-item');
            itemElement.innerHTML = `
                <div class="cart-item-info">
                    <strong>${item.name}</strong> (x${item.qty})
                </div>
                <div class="cart-item-price">
                    ${formatCurrency(item.price * item.qty)}
                </div>
                <button class="remove-from-cart" data-id="${item.id}" aria-label="Remove item">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;
            cartItemsContainer.appendChild(itemElement);
        });
    }

    cartCount.textContent = totalItems;
    cartTotalPrice.textContent = formatCurrency(totalPrice);
    
    // Re-attach event listener setelah item diupdate
    document.querySelectorAll('.remove-from-cart').forEach(button => {
        button.addEventListener('click', removeFromCart);
    });
};

// Komentar: Fungsi untuk Menambahkan Produk ke Keranjang (untuk tombol Add to Cart)
const addToCart = (event) => {
    const button = event.target;
    const productName = button.getAttribute('data-name');
    const productPrice = parseFloat(button.getAttribute('data-price'));
    const productId = button.closest('.product-card').getAttribute('data-id');

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ id: productId, name: productName, price: productPrice, qty: 1 });
    }
    
    alert(`Success! ${productName} added to your exclusive order.`);
    updateCartDisplay();
};

// Komentar: Fungsi untuk Menghapus Produk dari Keranjang
const removeFromCart = (event) => {
    const button = event.currentTarget;
    const productId = button.getAttribute('data-id');
    const itemIndex = cart.findIndex(item => item.id === productId);

    if (itemIndex > -1) {
        cart.splice(itemIndex, 1);
        updateCartDisplay();
    }
};

// KOMENTAR UTAMA: Fungsi Toggle Menu Mobile
const toggleMobileMenu = () => {
    const mobileNav = document.querySelector('.mobile-nav');
    // Menambah/menghapus class 'active' untuk menampilkan/menyembunyikan menu
    mobileNav.classList.toggle('active'); 
};

// Komentar: Inisialisasi Event Listeners saat DOM Selesai Dimuat
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Event Listener untuk Navigasi Mobile (Tombol Garis Tiga)
    document.querySelector('.menu-toggle').addEventListener('click', toggleMobileMenu);

    // 2. Event Listener untuk Tombol "Add to Cart"
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', addToCart);
    });

    // 3. Event Listener untuk Tombol "Buy Now" (MOBILE ONLY) - LANGSUNG KE WA
    document.querySelectorAll('.buy-now').forEach(button => {
        button.addEventListener('click', (event) => {
            const productName = event.target.getAttribute('data-name');
            const productPrice = formatCurrency(parseFloat(event.target.getAttribute('data-price')));
            
            const message = `Halo Velocity Vault! Saya tertarik untuk mengakuisisi mobil terbatas: ${productName} (${productPrice}). Mohon berikan informasi langkah selanjutnya untuk pembayaran eksklusif. Terima kasih.`;
            
            window.location.href = generateWhatsappLink(message);
        });
    });

    // 4. Logika Modal/Keranjang
    const modal = document.getElementById('cart-modal');
    const cartBtn = document.querySelector('.cart-btn');
    const closeBtn = document.querySelector('.close-btn');
    const checkoutBtn = document.querySelector('.checkout-btn');

    const openModal = () => {
        updateCartDisplay();
        modal.style.display = 'block';
    }

    // Buka Modal dengan mengklik ikon keranjang
    cartBtn.onclick = openModal;
    // Tutup Modal dengan (x)
    closeBtn.onclick = () => { modal.style.display = 'none'; };
    // Tutup Modal saat klik di luar area modal
    window.onclick = (event) => { 
        if (event.target == modal) { 
            modal.style.display = 'none'; 
        } 
    };
    
    // 5. Aksi Checkout (Tombol "Proceed to Checkout") - KE WA DENGAN DETAIL KERANJANG
    checkoutBtn.onclick = () => {
        if (cart.length === 0) {
            alert('Your cart is empty. Please select an item.');
            return;
        }
        
        // Kumpulkan detail item di keranjang
        const itemDetails = cart.map(item => 
            `\n- ${item.name} (x${item.qty})`
        ).join('');
        
        const totalPrice = document.getElementById('cart-total-price').textContent;
        
        const message = `Halo Velocity Vault! Saya ingin melakukan pemesanan eksklusif. Berikut daftar item yang telah saya pilih, dengan total ${totalPrice}:${itemDetails}\n\nMohon konfirmasi ketersediaan dan detail transaksi lebih lanjut. Terima kasih.`;

        window.location.href = generateWhatsappLink(message);
        modal.style.display = 'none'; 
    };
    
    // Inisialisasi tampilan keranjang saat halaman dimuat
    updateCartDisplay();
});