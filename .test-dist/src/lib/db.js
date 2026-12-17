"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = exports.SEED_COUPONS = exports.SEED_SECTIONS = exports.SEED_BANNERS = exports.SEED_PRODUCTS = exports.SEED_REFUNDS = exports.SEED_PAYOUTS = exports.SEED_SELLERS = exports.CATEGORY_COMMISSION_RATES = exports.SEED_CATEGORIES = void 0;
exports.getCommissionRateForCategory = getCommissionRateForCategory;
// ==========================================
// SEED CATEGORIES
// ==========================================
exports.SEED_CATEGORIES = [
    {
        id: "cat-grocery",
        name: "Grocery",
        slug: "grocery",
        icon: "ShoppingBasket",
        subcategories: [
            { name: "Staples & Pulses", slug: "staples", popularItems: ["Basmati Rice", "Atta & Flour", "Cold Pressed Oils", "Ghee & Spices"] },
            { name: "Snacks & Packaged Food", slug: "snacks", popularItems: ["Biscuits", "Chocolates", "Instant Noodles", "Breakfast Cereals"] },
            { name: "Dry Fruits & Nuts", slug: "dry-fruits", popularItems: ["California Almonds", "Cashews", "Walnuts", "Raisins"] },
            { name: "Beverages", slug: "beverages", popularItems: ["Organic Green Tea", "Artisan Coffee", "Juices & Drinks"] },
        ],
    },
    {
        id: "cat-mobiles",
        name: "Mobiles",
        slug: "mobiles",
        icon: "Smartphone",
        subcategories: [
            { name: "All Mobile Phones", slug: "all-mobiles", popularItems: ["Apple iPhone", "Samsung Galaxy", "Google Pixel", "OnePlus", "Nothing Phone"] },
            { name: "Tablets & iPads", slug: "tablets", popularItems: ["Apple iPad Pro", "Samsung Tab S9", "Xiaomi Pad 6"] },
            { name: "Mobile Accessories", slug: "mobile-accessories", popularItems: ["Cases & Covers", "Fast GaN Chargers", "Tempered Glass", "Power Banks"] },
            { name: "Smart Wearables", slug: "smart-wearables", popularItems: ["Apple Watch Ultra", "Galaxy Watch", "Fitness Bands"] },
        ],
    },
    {
        id: "cat-fashion",
        name: "Fashion",
        slug: "fashion",
        icon: "Shirt",
        subcategories: [
            { name: "Men's Top Wear", slug: "mens-top-wear", popularItems: ["Casual Shirts", "Graphic T-Shirts", "Formal Shirts", "Jackets"] },
            { name: "Men's Bottom Wear", slug: "mens-bottom-wear", popularItems: ["Slim Fit Jeans", "Formal Trousers", "Cargo Pants", "Shorts"] },
            { name: "Women's Ethnic", slug: "womens-ethnic", popularItems: ["Designer Kurtas", "Kanjeevaram Sarees", "Anarkalis", "Lehengas"] },
            { name: "Footwear", slug: "footwear", popularItems: ["Nike Air Jordan", "Running Shoes", "Formal Leather Oxford", "Sliders"] },
            { name: "Watches & Accessories", slug: "fashion-accessories", popularItems: ["Chronographs", "Aviator Sunglasses", "Italian Leather Belts"] },
        ],
    },
    {
        id: "cat-electronics",
        name: "Electronics",
        slug: "electronics",
        icon: "Laptop",
        subcategories: [
            { name: "Laptops & MacBooks", slug: "laptops", popularItems: ["Apple MacBook Air", "Gaming Laptops", "Thin & Light", "Intel Evo"] },
            { name: "Audio & Headphones", slug: "audio", popularItems: ["Sony WH-1000XM5", "Marshall Stanmore", "AirPods Pro", "True Wireless"] },
            { name: "Cameras & Photography", slug: "cameras", popularItems: ["Mirrorless Cameras", "DSLR Lenses", "Gimbals", "Action Cams"] },
            { name: "PC & Gaming Accessories", slug: "computer-accessories", popularItems: ["4K OLED Monitors", "Mechanical Keyboards", "Wireless Mice", "NVMe SSDs"] },
        ],
    },
    {
        id: "cat-home",
        name: "Home & Furniture",
        slug: "home-furniture",
        icon: "Armchair",
        subcategories: [
            { name: "Living Room Furniture", slug: "living-room", popularItems: ["Sectional Sofas", "Recliners", "Solid Wood Coffee Tables"] },
            { name: "Bedroom Furniture", slug: "bedroom", popularItems: ["King Size Beds", "Ortho Mattresses", "Wardrobes", "Bedside Tables"] },
            { name: "Work & Study", slug: "office-furniture", popularItems: ["Ergonomic Mesh Chairs", "Solid Sheesham Desks", "Bookshelves"] },
            { name: "Home Decor & Furnishing", slug: "home-decor", popularItems: ["Designer Curtains", "Wall Clocks", "Floor Lamps", "Bed Linen"] },
        ],
    },
    {
        id: "cat-appliances",
        name: "Appliances",
        slug: "appliances",
        icon: "Tv",
        subcategories: [
            { name: "Televisions", slug: "televisions", popularItems: ["LG OLED Evo 4K", "Samsung QLED", "Smart Google TVs", "Soundbars"] },
            { name: "Air Conditioners", slug: "air-conditioners", popularItems: ["1.5 Ton Inverter ACs", "Split 5-Star ACs", "Hot & Cold ACs"] },
            { name: "Refrigerators", slug: "refrigerators", popularItems: ["Double Door Frost Free", "Side by Side Multi-Door", "Inverter Compressors"] },
            { name: "Washing Machines", slug: "washing-machines", popularItems: ["Front Load AI Wash", "Top Load Fully Automatic", "Washer Dryers"] },
            { name: "Kitchen Appliances", slug: "kitchen-appliances", popularItems: ["Dyson Vacuum Cleaners", "Philips Air Fryers", "Microwave Ovens", "Mixer Grinders"] },
        ],
    },
    {
        id: "cat-travel",
        name: "Travel",
        slug: "travel",
        icon: "Plane",
        subcategories: [
            { name: "Flight Bookings", slug: "flights", popularItems: ["Domestic Flights", "International Routes", "Zero Convenience Fee"] },
            { name: "Hotel Reservations", slug: "hotels", popularItems: ["Luxury Resorts", "Business Hotels", "Homestays & Villas"] },
            { name: "Bus & Train Tickets", slug: "bus-train", popularItems: ["IRCTC Authorized", "AC Sleeper Buses", "Instant Refund"] },
            { name: "Luggage & Travel Gear", slug: "travel-gear", popularItems: ["Polycarbonate Hard Trolleys", "Backpacks", "Duffle Bags"] },
        ],
    },
    {
        id: "cat-beauty",
        name: "Beauty & Toys",
        slug: "beauty",
        icon: "Sparkles",
        subcategories: [
            { name: "Luxury Skincare", slug: "skincare", popularItems: ["Forest Essentials", "Saffron Night Creams", "Vitamin C Serums", "Sunscreen"] },
            { name: "Fragrances & Perfumes", slug: "fragrances", popularItems: ["Eau De Parfum", "Luxury Body Mists", "Artisan Attars"] },
            { name: "Men's Grooming", slug: "grooming", popularItems: ["Beard Care Kits", "Electric Trimmers", "Shaving Essentials"] },
            { name: "Toys & Games", slug: "toys", popularItems: ["Remote Control Cars", "STEM Learning Kits", "LEGO Building Sets", "Board Games"] },
        ],
    },
    {
        id: "cat-two-wheelers",
        name: "Two Wheelers",
        slug: "two-wheelers",
        icon: "Bike",
        subcategories: [
            { name: "Electric Two Wheelers", slug: "ev-scooters", popularItems: ["Ather 450X", "Ola S1 Pro", "TVS iQube", "Bajaj Chetak"] },
            { name: "Petrol Motorcycles & Scooters", slug: "bikes-scooters", popularItems: ["Commuter Bikes", "Sports Bikes", "Cruisers"] },
            { name: "Riding Gear & Helmets", slug: "riding-gear", popularItems: ["DOT Certified Helmets", "Riding Jackets", "Gloves & Boots"] },
            { name: "Two Wheeler Accessories", slug: "auto-accessories", popularItems: ["Mobile Mounts", "Rain Covers", "Security Alarms", "Tyre Inflators"] },
        ],
    },
];
// ==========================================
// CATEGORY COMMISSION RATES
// ==========================================
exports.CATEGORY_COMMISSION_RATES = {
    electronics: 0.08,
    mobiles: 0.07,
    fashion: 0.15,
    "home-furniture": 0.12,
    appliances: 0.10,
    grocery: 0.05,
    default: 0.10,
};
function getCommissionRateForCategory(category) {
    return exports.CATEGORY_COMMISSION_RATES[category.toLowerCase()] || exports.CATEGORY_COMMISSION_RATES.default;
}
// ==========================================
// SEED SELLERS
// ==========================================
exports.SEED_SELLERS = [
    {
        id: "seller-retailnet",
        userId: "user-seller-retailnet",
        name: "RetailNet SuperStore",
        email: "orders@retailnet.com",
        phone: "9876543211",
        gstin: "29AABCR1234F1Z5",
        pan: "AABCR1234F",
        bankDetails: {
            accountNumber: "912345678901",
            ifsc: "HDFC0001234",
            bankName: "HDFC Bank",
            accountHolder: "RetailNet Technologies Private Limited",
        },
        pickupAddress: {
            addressLine: "Warehouse 4B, Electronic City Phase 1",
            city: "Bengaluru",
            state: "Karnataka",
            pincode: "560100",
        },
        category: "electronics",
        status: "VERIFIED",
        commissionRate: 0.08,
        rating: 4.8,
        joinedYear: 2018,
        city: "Bengaluru",
        state: "Karnataka",
        badge: "Platinum Assured Seller",
        createdAt: "2018-04-15T00:00:00.000Z",
    },
    {
        id: "seller-omnitech",
        userId: "user-seller-omnitech",
        name: "OmniTech India Retail",
        email: "support@omnitech.in",
        phone: "9876543212",
        gstin: "27AAFCO5678G1Z2",
        pan: "AAFCO5678G",
        bankDetails: {
            accountNumber: "812345678902",
            ifsc: "ICIC0005678",
            bankName: "ICICI Bank",
            accountHolder: "OmniTech India Retail LLP",
        },
        pickupAddress: {
            addressLine: "MIDC Industrial Area, Andheri East",
            city: "Mumbai",
            state: "Maharashtra",
            pincode: "400093",
        },
        category: "electronics",
        status: "VERIFIED",
        commissionRate: 0.08,
        rating: 4.6,
        joinedYear: 2020,
        city: "Mumbai",
        state: "Maharashtra",
        badge: "Top Electronics Seller",
        createdAt: "2020-08-20T00:00:00.000Z",
    },
    {
        id: "seller-truecom",
        userId: "user-seller-truecom",
        name: "TrueCom Lifestyle & Fashion",
        email: "contact@truecomlifestyle.com",
        phone: "9876543213",
        gstin: "07AAACT9012H1Z9",
        pan: "AAACT9012H",
        bankDetails: {
            accountNumber: "712345678903",
            ifsc: "SBIN0009012",
            bankName: "State Bank of India",
            accountHolder: "TrueCom Lifestyle & Retail",
        },
        pickupAddress: {
            addressLine: "Okhla Industrial Area Phase 3",
            city: "New Delhi",
            state: "Delhi",
            pincode: "110020",
        },
        category: "fashion",
        status: "VERIFIED",
        commissionRate: 0.15,
        rating: 4.5,
        joinedYear: 2021,
        city: "New Delhi",
        state: "Delhi",
        badge: "Authorized Brand Partner",
        createdAt: "2021-02-10T00:00:00.000Z",
    },
    {
        id: "seller-livingspaces",
        userId: "user-seller-livingspaces",
        name: "LivingSpaces Atelier",
        email: "sales@livingspacesatelier.in",
        phone: "9876543214",
        gstin: "27AABCL3456J1Z1",
        pan: "AABCL3456J",
        bankDetails: {
            accountNumber: "612345678904",
            ifsc: "UTIB0003456",
            bankName: "Axis Bank",
            accountHolder: "LivingSpaces Atelier Pvt Ltd",
        },
        pickupAddress: {
            addressLine: "Plot 88, Hadapsar Industrial Estate",
            city: "Pune",
            state: "Maharashtra",
            pincode: "411028",
        },
        category: "home-furniture",
        status: "VERIFIED",
        commissionRate: 0.12,
        rating: 4.7,
        joinedYear: 2019,
        city: "Pune",
        state: "Maharashtra",
        badge: "Handcrafted Direct",
        createdAt: "2019-11-05T00:00:00.000Z",
    },
    {
        id: "seller-apex-gadgets",
        userId: "user-seller-apex",
        name: "Apex Gadgets & Tech",
        email: "onboarding@apexgadgets.com",
        phone: "9812345678",
        gstin: "29AABCA7788P1Z3",
        pan: "AABCA7788P",
        bankDetails: {
            accountNumber: "512345678905",
            ifsc: "KKBK0007788",
            bankName: "Kotak Mahindra Bank",
            accountHolder: "Apex Gadgets India Pvt Ltd",
        },
        pickupAddress: {
            addressLine: "Tech Park Phase 2, Whitefield",
            city: "Bengaluru",
            state: "Karnataka",
            pincode: "560066",
        },
        category: "mobiles",
        status: "PENDING_VERIFICATION",
        commissionRate: 0.08,
        rating: 0,
        joinedYear: 2026,
        city: "Bengaluru",
        state: "Karnataka",
        createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    },
];
// ==========================================
// SEED PAYOUTS
// ==========================================
exports.SEED_PAYOUTS = [
    {
        id: "PAYOUT-1001",
        sellerId: "seller-retailnet",
        sellerName: "RetailNet SuperStore",
        amount: 145000,
        status: "PAID",
        utr: "CMS829104819280",
        period: "Nov 2026 - Cycle 1",
        createdAt: new Date(Date.now() - 7 * 86400 * 1000).toISOString(),
        processedAt: new Date(Date.now() - 6 * 86400 * 1000).toISOString(),
    },
    {
        id: "PAYOUT-1002",
        sellerId: "seller-omnitech",
        sellerName: "OmniTech India Retail",
        amount: 62450,
        status: "PAID",
        utr: "CMS918273645100",
        period: "Nov 2026 - Cycle 1",
        createdAt: new Date(Date.now() - 5 * 86400 * 1000).toISOString(),
        processedAt: new Date(Date.now() - 4 * 86400 * 1000).toISOString(),
    },
    {
        id: "PAYOUT-1003",
        sellerId: "seller-retailnet",
        sellerName: "RetailNet SuperStore",
        amount: 88500,
        status: "PENDING",
        period: "Nov 2026 - Cycle 2",
        createdAt: new Date(Date.now() - 1 * 86400 * 1000).toISOString(),
    },
];
// ==========================================
// SEED REFUNDS
// ==========================================
exports.SEED_REFUNDS = [
    {
        id: "REF-2001",
        orderId: "OD82910481928",
        productId: "prod-sony-wh1000xm5",
        sellerId: "seller-omnitech",
        customerName: "Rahul Sharma",
        customerEmail: "rahul.sharma@example.com",
        amount: 24990,
        reason: "Wrong color sent by warehouse. Outer box shows black, requested silver replacement.",
        status: "REQUESTED",
        createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    },
    {
        id: "REF-2002",
        orderId: "OD502910481900",
        productId: "prod-apple-iphone-15-pro",
        sellerId: "seller-retailnet",
        customerName: "Priya Patel",
        customerEmail: "priya.patel@example.com",
        amount: 134999,
        reason: "Customer ordered 256GB by mistake, requested exchange for 512GB model.",
        status: "REQUESTED",
        createdAt: new Date(Date.now() - 1800 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1800 * 1000).toISOString(),
    },
];
// ==========================================
// SEED PRODUCTS
// ==========================================
exports.SEED_PRODUCTS = [
    {
        id: "prod-apple-iphone-15-pro",
        title: "Apple iPhone 15 Pro (Natural Titanium, 128 GB)",
        brand: "Apple",
        category: "mobiles",
        subCategory: "all-mobiles",
        price: 124999,
        originalPrice: 134900,
        discountPercentage: 7,
        rating: 4.7,
        ratingCount: 14280,
        reviewCount: 1845,
        thumbnail: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 42,
        isAssured: true,
        featuredDeal: "Deal of the Day",
        description: "Experience aerospace-grade titanium design with Apple iPhone 15 Pro. Powered by the groundbreaking A17 Pro chip for pro-level gaming and camera performance. Features customizable Action button and versatile 48MP main camera system.",
        highlights: [
            "128 GB ROM",
            "15.49 cm (6.1 inch) Super Retina XDR OLED Display",
            "48MP + 12MP + 12MP | 12MP Front Camera",
            "A17 Pro Chip, 6 Core Processor",
            "Titanium frame with textured matte glass back",
            "Action button for instant shortcuts",
        ],
        specifications: [
            {
                category: "General",
                items: [
                    { key: "Model Name", value: "iPhone 15 Pro" },
                    { key: "Color", value: "Natural Titanium" },
                    { key: "SIM Type", value: "Dual SIM (Nano + eSIM)" },
                    { key: "Quick Charging", value: "Yes, up to 50% in 30 mins" },
                ],
            },
            {
                category: "Display Features",
                items: [
                    { key: "Display Size", value: "15.49 cm (6.1 inch)" },
                    { key: "Resolution", value: "2556 x 1179 Pixels" },
                    { key: "Refresh Rate", value: "ProMotion 120Hz" },
                    { key: "Peak Brightness", value: "2000 nits" },
                ],
            },
            {
                category: "Camera Features",
                items: [
                    { key: "Primary Camera", value: "48MP Main + 12MP Ultra Wide + 12MP 3x Telephoto" },
                    { key: "Front Camera", value: "12MP TrueDepth" },
                    { key: "Video Recording", value: "4K at 60 fps in ProRes log" },
                ],
            },
        ],
        variants: [
            { id: "v1", name: "Natural Titanium - 128 GB", sku: "IP15P-NT-128", price: 124999, originalPrice: 134900, stock: 42, color: "Natural Titanium", storage: "128 GB" },
            { id: "v2", name: "Natural Titanium - 256 GB", sku: "IP15P-NT-256", price: 134999, originalPrice: 144900, stock: 25, color: "Natural Titanium", storage: "256 GB" },
            { id: "v3", name: "Black Titanium - 128 GB", sku: "IP15P-BT-128", price: 124999, originalPrice: 134900, stock: 18, color: "Black Titanium", storage: "128 GB" },
            { id: "v4", name: "Natural Titanium - 512 GB", sku: "IP15P-NT-512", price: 154999, originalPrice: 164900, stock: 15, color: "Natural Titanium", storage: "512 GB" },
            { id: "v5", name: "Black Titanium - 256 GB", sku: "IP15P-BT-256", price: 134999, originalPrice: 144900, stock: 20, color: "Black Titanium", storage: "256 GB" },
        ],
        seller: exports.SEED_SELLERS[0],
        bankOffers: [
            "Bank Offer: 5% Unlimited Cashback on BharatKart Axis Bank Credit Card",
            "Bank Offer: ₹5,000 Instant Discount on HDFC Bank Credit Card EMI",
            "Special Price: Get extra ₹9,901 off (price inclusive of cashback/coupon)",
            "Partner Offer: Sign-up for BharatKart Pay Later and get ₹500 Gift Card",
        ],
        warranty: "1 Year Manufacturer Warranty for Phone and 6 Months for In-Box Accessories",
        fastestDeliveryDays: 1,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-samsung-galaxy-s24-ultra",
        title: "SAMSUNG Galaxy S24 Ultra 5G (Titanium Gray, 256 GB, 12 GB RAM)",
        brand: "Samsung",
        category: "mobiles",
        subCategory: "all-mobiles",
        price: 119999,
        originalPrice: 134999,
        discountPercentage: 11,
        rating: 4.6,
        ratingCount: 11520,
        reviewCount: 1320,
        thumbnail: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 30,
        isAssured: true,
        featuredDeal: "Top Offers",
        description: "Welcome to the era of mobile AI with the Samsung Galaxy S24 Ultra. Built with durable titanium and Corning Gorilla Armor. Enjoy Circle to Search with Google, Live Translate, and stunning 200MP Quad Tele camera zoom.",
        highlights: [
            "12 GB RAM | 256 GB ROM",
            "17.27 cm (6.8 inch) Quad HD+ Dynamic AMOLED 2X Display",
            "200MP + 50MP + 12MP + 10MP | 12MP Front Camera",
            "5000 mAh Lithium-ion Battery with 45W Fast Charging",
            "Snapdragon 8 Gen 3 for Galaxy Processor",
            "Integrated S Pen Included",
        ],
        specifications: [
            {
                category: "General",
                items: [
                    { key: "Model Name", value: "Galaxy S24 Ultra 5G" },
                    { key: "Color", value: "Titanium Gray" },
                    { key: "Network Type", value: "5G, 4G VOLTE, 3G" },
                ],
            },
            {
                category: "Display Features",
                items: [
                    { key: "Display Size", value: "17.27 cm (6.8 inch)" },
                    { key: "Resolution", value: "3120 x 1440 Pixels" },
                    { key: "Peak Brightness", value: "2600 nits" },
                ],
            },
        ],
        variants: [
            { id: "s24-gray-256", name: "Titanium Gray - 256 GB", sku: "S24U-TG-256", price: 119999, originalPrice: 134999, stock: 28, color: "Titanium Gray", storage: "256 GB" },
            { id: "s24-gray-512", name: "Titanium Gray - 512 GB", sku: "S24U-TG-512", price: 129999, originalPrice: 144999, stock: 15, color: "Titanium Gray", storage: "512 GB" },
            { id: "s24-black-256", name: "Titanium Black - 256 GB", sku: "S24U-TB-256", price: 119999, originalPrice: 134999, stock: 20, color: "Titanium Black", storage: "256 GB" },
        ],
        seller: exports.SEED_SELLERS[0],
        bankOffers: [
            "Bank Offer: ₹6,000 Instant Discount on ICICI Bank Cards",
            "No Cost EMI available starting ₹9,999/month",
        ],
        fastestDeliveryDays: 1,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-sony-wh1000xm5",
        title: "SONY WH-1000XM5 Wireless Active Noise Cancelling Bluetooth Headphones",
        brand: "Sony",
        category: "electronics",
        subCategory: "audio",
        price: 24990,
        originalPrice: 34990,
        discountPercentage: 28,
        rating: 4.8,
        ratingCount: 8430,
        reviewCount: 940,
        thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 65,
        isAssured: true,
        featuredDeal: "Best of Electronics",
        description: "Industry-leading noise cancellation with two processors and 8 microphones. Magnificent sound quality engineered with the new 30mm driver unit. Up to 30 hours battery life with quick charging.",
        highlights: [
            "Industry Leading Noise Cancellation with 2 processors & 8 microphones",
            "Up to 30 Hours Battery Life",
            "3-minute charge for 3 hours of playback",
            "Crystal Clear Hands-Free Calling with 4 beamforming microphones",
            "Multipoint connection: Pair two Bluetooth devices simultaneously",
        ],
        specifications: [
            {
                category: "Sound Features",
                items: [
                    { key: "Driver Unit", value: "30 mm Carbon Fiber" },
                    { key: "Frequency Response", value: "4 Hz - 40,000 Hz" },
                    { key: "Noise Cancellation", value: "Auto NC Optimizer" },
                ],
            },
        ],
        variants: [
            { id: "sony-black", name: "Black", sku: "WHXM5-BLK", price: 24990, originalPrice: 34990, stock: 35, color: "Black" },
            { id: "sony-silver", name: "Platinum Silver", sku: "WHXM5-SLV", price: 24990, originalPrice: 34990, stock: 22, color: "Platinum Silver" },
            { id: "sony-blue", name: "Midnight Blue", sku: "WHXM5-BLU", price: 26990, originalPrice: 34990, stock: 14, color: "Midnight Blue" },
        ],
        seller: exports.SEED_SELLERS[1],
        bankOffers: [
            "Bank Offer: 10% Instant Discount on Axis Bank Credit Cards",
            "Special Price: Flat ₹10,000 off on MRP",
        ],
        fastestDeliveryDays: 1,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-macbook-air-m3",
        title: "Apple MacBook Air Apple M3 - (16 GB/512 GB SSD/macOS Sonoma) Midnight",
        brand: "Apple",
        category: "electronics",
        subCategory: "laptops",
        price: 124900,
        originalPrice: 134900,
        discountPercentage: 7,
        rating: 4.8,
        ratingCount: 3120,
        reviewCount: 420,
        thumbnail: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 15,
        isAssured: true,
        featuredDeal: "Best of Electronics",
        description: "Lean, mean M3 machine. Incredibly thin and blazing fast, MacBook Air sails through work and play with Apple's M3 chip. Delivers up to 18 hours of battery life in a striking Midnight anodized finish.",
        highlights: [
            "Apple M3 Chip (8-Core CPU, 10-Core GPU)",
            "16 GB Unified Memory | 512 GB SSD",
            "34.54 cm (13.6 inch) Liquid Retina Display with True Tone",
            "Up to 18 Hours Battery Life",
            "1080p FaceTime HD Camera & MagSafe 3 Charging",
        ],
        specifications: [
            {
                category: "Processor And Memory",
                items: [
                    { key: "Processor", value: "Apple M3" },
                    { key: "RAM", value: "16 GB Unified" },
                    { key: "SSD Capacity", value: "512 GB" },
                ],
            },
        ],
        variants: [
            { id: "mba-mid-512", name: "Midnight - 512 GB SSD", sku: "MBA-M3-MID-512", price: 124900, originalPrice: 134900, stock: 20, color: "Midnight", storage: "512 GB" },
            { id: "mba-slv-512", name: "Silver - 512 GB SSD", sku: "MBA-M3-SLV-512", price: 124900, originalPrice: 134900, stock: 15, color: "Silver", storage: "512 GB" },
            { id: "mba-star-512", name: "Starlight - 512 GB SSD", sku: "MBA-M3-STR-512", price: 124900, originalPrice: 134900, stock: 12, color: "Starlight", storage: "512 GB" },
        ],
        seller: exports.SEED_SELLERS[0],
        bankOffers: [
            "Bank Offer: ₹5,000 Instant Discount on SBI Credit Card",
            "No Cost EMI available starting ₹10,408/month",
        ],
        fastestDeliveryDays: 1,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-lg-55-oled-evo",
        title: "LG OLED evo 139 cm (55 inch) Ultra HD (4K) Smart WebOS TV (OLED55C3PSA)",
        brand: "LG",
        category: "appliances",
        subCategory: "televisions",
        price: 114990,
        originalPrice: 179990,
        discountPercentage: 36,
        rating: 4.7,
        ratingCount: 4210,
        reviewCount: 680,
        thumbnail: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 18,
        isAssured: true,
        featuredDeal: "Top Offers",
        description: "Self-lit pixels that illuminate independently with infinite contrast. The α9 AI Processor Gen6 boosts picture and sound to cinematic heights. Features Dolby Vision IQ, Dolby Atmos, and NVIDIA G-Sync for ultimate 120Hz 4K gaming.",
        highlights: [
            "Ultra HD (4K) 3840 x 2160 Pixels",
            "120 Hz Refresh Rate with HDMI 2.1 & VRR",
            "α9 AI Processor Gen6 with Brightness Booster",
            "Dolby Vision IQ & Dolby Atmos Sound (40W)",
            "Magic Remote with AI Voice Control",
        ],
        specifications: [
            {
                category: "Display",
                items: [
                    { key: "Screen Size", value: "139 cm (55 inch)" },
                    { key: "Panel Type", value: "OLED evo" },
                    { key: "HDR", value: "Cinema HDR, Dolby Vision, HDR10 Pro" },
                ],
            },
        ],
        variants: [
            { id: "lg-55-c3", name: "55 Inch (139 cm)", sku: "OLED55C3", price: 114990, originalPrice: 179990, stock: 12, size: "55 Inch" },
            { id: "lg-65-c3", name: "65 Inch (164 cm)", sku: "OLED65C3", price: 169990, originalPrice: 239990, stock: 8, size: "65 Inch" },
        ],
        seller: exports.SEED_SELLERS[1],
        bankOffers: [
            "Bank Offer: ₹4,000 Instant Discount on HDFC Credit Card",
            "Free Installation & Demo within 48 hours",
        ],
        fastestDeliveryDays: 2,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-dyson-v15-detect",
        title: "Dyson V15 Detect Extra Cordless Vacuum Cleaner with Laser Fluffy Cleaner Head",
        brand: "Dyson",
        category: "appliances",
        subCategory: "kitchen-appliances",
        price: 52900,
        originalPrice: 65900,
        discountPercentage: 19,
        rating: 4.8,
        ratingCount: 1980,
        reviewCount: 310,
        thumbnail: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 22,
        isAssured: true,
        featuredDeal: "Deal of the Day",
        description: "Dyson's most powerful, intelligent cordless vacuum. Engineered with laser illumination that reveals invisible dust on hard floors. Piezo sensor continuously counts and measures dust particles to automatically increase suction power.",
        highlights: [
            "Laser reveals microscopic dust",
            "240 AW of powerful suction with Dyson Hyperdymium motor",
            "Up to 60 minutes run time with click-in battery",
            "LCD screen displays real-time particle count and battery countdown",
        ],
        specifications: [
            {
                category: "General",
                items: [
                    { key: "Suction Power", value: "240 AW" },
                    { key: "Weight", value: "3.1 kg" },
                    { key: "Bin Volume", value: "0.76 L" },
                ],
            },
        ],
        seller: exports.SEED_SELLERS[1],
        bankOffers: ["Bank Offer: ₹3,000 Instant Discount on Axis Bank Cards"],
        fastestDeliveryDays: 1,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-nike-air-jordan-1",
        title: "NIKE Air Jordan 1 Retro High OG Men's High-Top Sneakers (Chicago Lost & Found)",
        brand: "Nike",
        category: "fashion",
        subCategory: "footwear",
        price: 16995,
        originalPrice: 19995,
        discountPercentage: 15,
        rating: 4.9,
        ratingCount: 5620,
        reviewCount: 780,
        thumbnail: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 14,
        isAssured: true,
        featuredDeal: "Fashion deals",
        description: "The icon that started it all. The Air Jordan 1 Retro High OG reimagines the classic silhouette with aged leather aesthetics and vintage packaging storytelling.",
        highlights: [
            "Premium cracked leather upper for vintage aesthetic",
            "Encapsulated Nike Air-Sole unit in heel for cushioning",
            "Solid rubber cupsole with deep flex grooves",
            "Signature Wings logo on collar",
        ],
        specifications: [
            {
                category: "Product Details",
                items: [
                    { key: "Color", value: "Varsity Red / Black / Sail" },
                    { key: "Closure", value: "Lace-Up" },
                    { key: "Sole Material", value: "Rubber" },
                ],
            },
        ],
        variants: [
            { id: "sz-8", name: "UK 8", sku: "AJ1-UK8", price: 16995, originalPrice: 19995, stock: 5, size: "UK 8" },
            { id: "sz-9", name: "UK 9", sku: "AJ1-UK9", price: 16995, originalPrice: 19995, stock: 6, size: "UK 9" },
            { id: "sz-10", name: "UK 10", sku: "AJ1-UK10", price: 16995, originalPrice: 19995, stock: 3, size: "UK 10" },
        ],
        seller: exports.SEED_SELLERS[2],
        bankOffers: ["10% off on first fashion purchase with coupon WELCOME200"],
        fastestDeliveryDays: 2,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-wakefit-ergonomic-chair",
        title: "Wakefit High Back Ergonomic Mesh Office Chair with Adjustable Lumbar Support",
        brand: "Wakefit",
        category: "home-furniture",
        subCategory: "office-furniture",
        price: 8999,
        originalPrice: 14999,
        discountPercentage: 40,
        rating: 4.5,
        ratingCount: 9810,
        reviewCount: 1240,
        thumbnail: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 45,
        isAssured: true,
        featuredDeal: "Home and furniture",
        description: "Designed for all-day comfort during long work and study hours. Features breathable Korean mesh, multi-directional 3D armrests, synchro-tilt mechanism with lock, and heavy-duty nylon wheelbase.",
        highlights: [
            "Breathable high-density mesh back prevents heat buildup",
            "Adjustable 2D Lumbar support for spine alignment",
            "Multi-lock tilt mechanism up to 135 degrees",
            "BIFMA certified Class-4 gas lift tested for up to 135 kg",
            "3 Years Comprehensive Manufacturer Warranty",
        ],
        specifications: [
            {
                category: "Dimensions",
                items: [
                    { key: "Height", value: "115 - 125 cm" },
                    { key: "Seat Width", value: "50 cm" },
                    { key: "Max Weight Capacity", value: "135 kg" },
                ],
            },
        ],
        seller: exports.SEED_SELLERS[3],
        bankOffers: ["Bank Offer: Flat ₹1,000 off on all credit cards"],
        fastestDeliveryDays: 2,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-apple-watch-ultra-2",
        title: "Apple Watch Ultra 2 GPS + Cellular 49mm Titanium Case with Ocean Band",
        brand: "Apple",
        category: "mobiles",
        subCategory: "smart-wearables",
        price: 84900,
        originalPrice: 89900,
        discountPercentage: 5,
        rating: 4.9,
        ratingCount: 2890,
        reviewCount: 340,
        thumbnail: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 16,
        isAssured: true,
        featuredDeal: "Best of Electronics",
        description: "The most rugged and capable Apple Watch. Powered by the S9 SiP with Double Tap gesture. Unbelievable 3000 nits display brightness for maximum visibility under direct desert sun.",
        highlights: [
            "49 mm aerospace-grade titanium case",
            "Dual-frequency GPS for precision pacing and route calculation",
            "Up to 36 hours regular battery life, 72 hours in Low Power Mode",
            "100m water resistance and certified EN13319 for recreational scuba diving",
        ],
        specifications: [
            {
                category: "Features",
                items: [
                    { key: "Display", value: "Always-On Retina 3000 nits" },
                    { key: "Sensors", value: "Depth gauge, Water temp, ECG, Blood Oxygen" },
                ],
            },
        ],
        seller: exports.SEED_SELLERS[0],
        bankOffers: ["Bank Offer: ₹4,000 Instant Discount on HDFC Credit Cards"],
        fastestDeliveryDays: 1,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-philips-air-fryer-xxl",
        title: "PHILIPS Connected Airfryer XXL 1.4 kg, 7.2 L with Rapid Air Technology",
        brand: "Philips",
        category: "appliances",
        subCategory: "kitchen-appliances",
        price: 14999,
        originalPrice: 22995,
        discountPercentage: 35,
        rating: 4.6,
        ratingCount: 7120,
        reviewCount: 890,
        thumbnail: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 38,
        isAssured: true,
        featuredDeal: "Top Offers",
        description: "Healthy cooking made effortless. Cook with up to 90% less fat with Rapid Air Technology. Connect to the NutriU App to monitor your cooking from anywhere.",
        highlights: [
            "7.2 Liter Capacity (1.4 kg food capacity)",
            "2000 Watts powerful heating for fast cooking",
            "Digital touch screen with 16-in-1 cooking functions",
            "QuickClean basket with non-stick mesh",
        ],
        specifications: [
            {
                category: "General",
                items: [
                    { key: "Capacity", value: "7.2 Liters" },
                    { key: "Power", value: "2000 W" },
                    { key: "Dishwasher Safe", value: "Yes" },
                ],
            },
        ],
        seller: exports.SEED_SELLERS[1],
        bankOffers: ["Bank Offer: 5% Cashback on BharatKart Axis Bank Card"],
        fastestDeliveryDays: 1,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-forest-essentials-saffron-cream",
        title: "Forest Essentials Ayurvedic Kashmiri Saffron & Neem Tejasvi Night Emulsion (50g)",
        brand: "Forest Essentials",
        category: "beauty",
        subCategory: "skincare",
        price: 3250,
        originalPrice: 3850,
        discountPercentage: 15,
        rating: 4.8,
        ratingCount: 3410,
        reviewCount: 520,
        thumbnail: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 50,
        isAssured: true,
        featuredDeal: "Top Offers",
        description: "Infused with pure saffron grown in the valleys of Kashmir, sweet almond oil, and potent Ayurvedic botanicals to restore radiance and deep cellular hydration overnight.",
        highlights: [
            "100% Ayurvedic Formulation",
            "Infused with Pure Kashmiri Kumkuma (Saffron)",
            "Free from Parabens, Sulfates, and Petrochemicals",
            "Non-comedogenic and dermatologically tested",
        ],
        specifications: [
            {
                category: "Product Details",
                items: [
                    { key: "Quantity", value: "50 g" },
                    { key: "Skin Type", value: "All Skin Types" },
                    { key: "Formulation", value: "Emulsion Cream" },
                ],
            },
        ],
        seller: exports.SEED_SELLERS[2],
        bankOffers: ["Flat 15% off on luxury beauty essentials"],
        fastestDeliveryDays: 2,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-marshall-stanmore-iii",
        title: "Marshall Stanmore III Bluetooth Wireless Home Speaker (Black)",
        brand: "Marshall",
        category: "electronics",
        subCategory: "audio",
        price: 38999,
        originalPrice: 44999,
        discountPercentage: 13,
        rating: 4.9,
        ratingCount: 2190,
        reviewCount: 310,
        thumbnail: "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 20,
        isAssured: true,
        featuredDeal: "Best of Electronics",
        description: "Heavyweight sound for your living room. Re-engineered with outward-angled tweeters and updated waveguides to deliver a consistently solid sound that is so wide it chases you around the room.",
        highlights: [
            "80 Watts RMS Total Power Output",
            "Bluetooth 5.2 with Next-Gen LE Audio Ready",
            "Classic Marshall vintage design with brass accents",
            "Analog volume, bass, and treble control knobs",
        ],
        specifications: [
            {
                category: "Audio Specs",
                items: [
                    { key: "Amplifiers", value: "One 50 Watt Class D (Woofer), Two 15 Watt Class D (Tweeters)" },
                    { key: "Inputs", value: "3.5 mm AUX, RCA, Bluetooth" },
                ],
            },
        ],
        seller: exports.SEED_SELLERS[1],
        bankOffers: ["Bank Offer: ₹2,500 off on Axis Bank Cards"],
        fastestDeliveryDays: 1,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-solid-sheesham-desk",
        title: "UrbanWood Solid Sheesham Wood Work & Study Desk with 3 Drawers (Teak Finish)",
        brand: "UrbanWood",
        category: "home-furniture",
        subCategory: "office-furniture",
        price: 14499,
        originalPrice: 24999,
        discountPercentage: 42,
        rating: 4.7,
        ratingCount: 3210,
        reviewCount: 412,
        thumbnail: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 18,
        isAssured: true,
        featuredDeal: "Home & Furniture",
        description: "Crafted from 100% natural seasoned Sheesham rosewood. Designed with ergonomic cable management grommets and three smooth-sliding solid wood storage drawers.",
        highlights: [
            "100% Solid Indian Rosewood (Sheesham)",
            "Termite and borer resistant vacuum pressure treated",
            "Pre-assembled top with easy DIY leg attachment",
            "5 Years Comprehensive Wood Warranty",
        ],
        specifications: [
            { category: "Dimensions", items: [{ key: "Width", value: "120 cm" }, { key: "Depth", value: "60 cm" }, { key: "Height", value: "76 cm" }] },
        ],
        seller: exports.SEED_SELLERS[3],
        bankOffers: ["Bank Offer: Flat ₹1,500 off with HDFC Card"],
        fastestDeliveryDays: 3,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-sleepwell-ortho-mattress",
        title: "Sleepwell Dual Ortho 6-Inch High Density Pocket Spring & Memory Foam Mattress (King)",
        brand: "Sleepwell",
        category: "home-furniture",
        subCategory: "bedroom",
        price: 13999,
        originalPrice: 21999,
        discountPercentage: 36,
        rating: 4.6,
        ratingCount: 5410,
        reviewCount: 680,
        thumbnail: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 24,
        isAssured: true,
        featuredDeal: "Home & Furniture",
        description: "Dual comfort technology offering a firm orthopedic support layer on one side and a plush contouring memory foam surface on the other.",
        highlights: [
            "Size: 78 x 72 inches (King Size)",
            "Zero Motion Transfer Pocket Springs",
            "NASA-certified temperature regulating memory foam",
            "10 Years Manufacturer Warranty",
        ],
        specifications: [
            { category: "Specifications", items: [{ key: "Thickness", value: "6 Inches" }, { key: "Comfort", value: "Dual Firm & Medium Soft" }] },
        ],
        seller: exports.SEED_SELLERS[3],
        bankOffers: ["Bank Offer: No Cost EMI starting at ₹2,333/month"],
        fastestDeliveryDays: 3,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-levis-511-jeans",
        title: "Levi's Men's 511 Slim Fit Advanced Stretchable Dark Indigo Denim Jeans",
        brand: "Levi's",
        category: "fashion",
        subCategory: "mens-bottom-wear",
        price: 2499,
        originalPrice: 4299,
        discountPercentage: 41,
        rating: 4.6,
        ratingCount: 14210,
        reviewCount: 1890,
        thumbnail: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 60,
        isAssured: true,
        featuredDeal: "Fashion Deals",
        description: "The modern slim with room to move. A contemporary alternative to straight jeans, the 511 Slim Jeans are cut close without feeling too tight.",
        highlights: [
            "99% Cotton, 1% Elastane with Levi's Flex stretch",
            "Sits below the waist with a slim leg from hip to ankle",
            "Classic 5-pocket styling and signature red tab",
        ],
        specifications: [
            { category: "Fit & Fabric", items: [{ key: "Fit", value: "Slim Fit" }, { key: "Rise", value: "Mid Rise" }] },
        ],
        variants: [
            { id: "lev-30", name: "30 Waist", sku: "LEV-511-30", price: 2499, originalPrice: 4299, stock: 15, size: "30" },
            { id: "lev-32", name: "32 Waist", sku: "LEV-511-32", price: 2499, originalPrice: 4299, stock: 24, size: "32" },
            { id: "lev-34", name: "34 Waist", sku: "LEV-511-34", price: 2499, originalPrice: 4299, stock: 18, size: "34" },
            { id: "lev-36", name: "36 Waist", sku: "LEV-511-36", price: 2499, originalPrice: 4299, stock: 9, size: "36" },
        ],
        seller: exports.SEED_SELLERS[2],
        bankOffers: ["Buy 2 get extra 10% off"],
        fastestDeliveryDays: 2,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-rayban-aviator-classic",
        title: "Ray-Ban Classic Polarized Pilot Sunglasses (Gold Metal Frame, Green G-15 Lens)",
        brand: "Ray-Ban",
        category: "fashion",
        subCategory: "fashion-accessories",
        price: 7890,
        originalPrice: 10490,
        discountPercentage: 24,
        rating: 4.8,
        ratingCount: 6410,
        reviewCount: 820,
        thumbnail: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 30,
        isAssured: true,
        featuredDeal: "Fashion Deals",
        description: "Currently one of the most iconic sunglass models in the world. Originally designed for U.S. aviators in 1937, offering exceptional clarity, comfort and 100% UV protection.",
        highlights: [
            "100% UV400 Protection with Polarized G-15 glass lenses",
            "Ultra-durable polished gold arista metal frame",
            "Includes original Ray-Ban leather protective case and cleaning cloth",
        ],
        specifications: [
            { category: "Frame & Lens", items: [{ key: "Size", value: "Standard 58 mm" }, { key: "Polarized", value: "Yes" }] },
        ],
        seller: exports.SEED_SELLERS[2],
        bankOffers: ["Bank Offer: Flat ₹1,000 off with Axis Bank Card"],
        fastestDeliveryDays: 1,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-samsung-side-by-side-fridge",
        title: "SAMSUNG 653 L Convertible 5-in-1 AI Inverter Frost Free Side-by-Side Refrigerator",
        brand: "Samsung",
        category: "appliances",
        subCategory: "refrigerators",
        price: 79990,
        originalPrice: 112990,
        discountPercentage: 29,
        rating: 4.7,
        ratingCount: 3120,
        reviewCount: 410,
        thumbnail: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 12,
        isAssured: true,
        featuredDeal: "Top Offers",
        description: "SpaceMax technology creates thinner walls for more interior storage space without increasing exterior dimensions. Features 5 convertible modes, SmartThings AI energy optimization, and digital inverter compressor.",
        highlights: [
            "653 Liters Massive Capacity for large families",
            "Convertible 5-in-1 smart cooling modes",
            "Twin Cooling Plus independent evaporator system",
            "20 Years Warranty on Digital Inverter Compressor",
        ],
        specifications: [
            { category: "General", items: [{ key: "Type", value: "Side by Side" }, { key: "Capacity", value: "653 Liters" }] },
        ],
        seller: exports.SEED_SELLERS[1],
        bankOffers: ["Bank Offer: ₹5,000 Instant Discount on ICICI Bank Cards"],
        fastestDeliveryDays: 2,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-ifb-front-load-washing-machine",
        title: "IFB 8 Kg 5 Star AI Powered Front Load Washing Machine with Steam Wash",
        brand: "IFB",
        category: "appliances",
        subCategory: "washing-machines",
        price: 36990,
        originalPrice: 44990,
        discountPercentage: 17,
        rating: 4.6,
        ratingCount: 1840,
        reviewCount: 220,
        thumbnail: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 15,
        isAssured: true,
        featuredDeal: "Appliances Fest",
        description: "Equipped with AI neural processor that senses fabric type and load weight to optimize wash duration, water level, and mechanical action. Built-in heater with 99.9% steam allergy care certification.",
        highlights: [
            "8 Kg Capacity suitable for 4-5 member families",
            "5 Star BEE Energy Rating with Eco Inverter Motor",
            "Steam Spa 99.99% allergen and germ removal",
            "Aqua Energie water softening filter",
        ],
        specifications: [
            { category: "General", items: [{ key: "Type", value: "Fully Automatic Front Load" }, { key: "Capacity", value: "8 Kg" }] },
            { category: "Performance", items: [{ key: "Spin Speed", value: "1400 RPM" }, { key: "Energy Rating", value: "5 Star" }] },
        ],
        seller: exports.SEED_SELLERS[1],
        bankOffers: ["Bank Offer: ₹2,000 Instant Discount on HDFC Bank Credit Cards"],
        fastestDeliveryDays: 2,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-urban-ladder-fabric-sofa",
        title: "Urban Ladder 3 Seater Fabric Chesterfield Sofa in Royal Teal Blue",
        brand: "Urban Ladder",
        category: "home-furniture",
        subCategory: "sofas",
        price: 32499,
        originalPrice: 59999,
        discountPercentage: 45,
        rating: 4.8,
        ratingCount: 950,
        reviewCount: 110,
        thumbnail: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 8,
        isAssured: true,
        featuredDeal: "Mega Furniture Sale",
        description: "Classic deep-buttoned Chesterfield styling handcrafted with high resilience 32-density foam and kiln-dried solid hardwood frame. Wrapped in premium stain-resistant velvet fabric.",
        highlights: [
            "Solid Sal wood framing with 5 years structural warranty",
            "High density 32D foam cushioning for long-lasting comfort",
            "Deep tufted backrest with rolled armrests",
            "Free doorstep assembly included",
        ],
        specifications: [
            { category: "Dimensions", items: [{ key: "Seating Capacity", value: "3 Seater" }, { key: "Length", value: "208 cm" }] },
            { category: "Material", items: [{ key: "Frame", value: "Kiln-dried Hardwood" }, { key: "Upholstery", value: "Velvet Polyfabric" }] },
        ],
        seller: exports.SEED_SELLERS[3],
        bankOffers: ["No Cost EMI starting from ₹2,709/month"],
        fastestDeliveryDays: 3,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-solimo-engineered-wood-wardrobe",
        title: "Solimo 3-Door Engineered Wood Wardrobe with Mirror & Drawer (Walnut Finish)",
        brand: "Solimo",
        category: "home-furniture",
        subCategory: "wardrobes",
        price: 13999,
        originalPrice: 24999,
        discountPercentage: 44,
        rating: 4.5,
        ratingCount: 2100,
        reviewCount: 340,
        thumbnail: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 18,
        isAssured: true,
        featuredDeal: "Top Offers",
        description: "Premium European grade engineered wood with scratch-resistant melamine finish. Features integrated hanging rail, 4 spacious shelves, dedicated security lock drawer, and full-length dressing mirror.",
        highlights: [
            "Sturdy 17mm thick particle board tested for humidity resistance",
            "Full length mirror and lockable internal drawer",
            "Soft-close hydraulic door hinges tested for 10,000 cycles",
            "Free expert assembly at delivery",
        ],
        specifications: [
            { category: "Dimensions", items: [{ key: "Height", value: "185 cm" }, { key: "Width", value: "115 cm" }, { key: "Depth", value: "48 cm" }] },
            { category: "Material", items: [{ key: "Wood Type", value: "Engineered Particle Board" }, { key: "Finish", value: "Walnut Matte" }] },
        ],
        seller: exports.SEED_SELLERS[3],
        bankOffers: ["10% off with SBI Credit Cards"],
        fastestDeliveryDays: 2,
        createdAt: new Date().toISOString(),
    },
    {
        id: "prod-zara-linen-formal-shirt",
        title: "Zara Man Regular Fit 100% Pure French Linen Casual & Office Shirt",
        brand: "Zara",
        category: "fashion",
        subCategory: "clothing",
        price: 3490,
        originalPrice: 4990,
        discountPercentage: 30,
        rating: 4.6,
        ratingCount: 840,
        reviewCount: 95,
        thumbnail: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
        ],
        inStock: true,
        stockCount: 25,
        isAssured: true,
        featuredDeal: "Fashion Spotlight",
        description: "Crafted from yarn-dyed 100% Normandy French flax linen. Soft washed finish delivers breathable luxury and lightweight comfort in warm climates. Spread collar with mother-of-pearl buttons.",
        highlights: [
            "100% European Flax certified pure linen",
            "Enzyme garment-washed for ultra-soft handfeel",
            "Classic spread collar with reinforced placket",
            "Breathable moisture-wicking open weave",
        ],
        specifications: [
            { category: "Fabric & Fit", items: [{ key: "Fabric", value: "100% Pure Linen" }, { key: "Fit", value: "Regular Fit" }, { key: "Sleeve", value: "Long Sleeve" }] },
        ],
        seller: exports.SEED_SELLERS[2],
        bankOffers: ["Buy 2 get additional 10% off"],
        fastestDeliveryDays: 1,
        createdAt: new Date().toISOString(),
    },
];
// ==========================================
// SEED PROMOTIONAL BANNERS
// ==========================================
exports.SEED_BANNERS = [
    {
        id: "banner-1",
        title: "THE BIG BILLION DAYS",
        subtitle: "India's Biggest Festival of Savings is Live! Up to 80% Off on Top Brands",
        ctaText: "Shop Electronics",
        ctaLink: "/search?category=electronics",
        imageUrl: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1600&q=85",
        badge: "FESTIVE BLOCKBUSTER",
        backgroundColor: "#1c2b59",
        textColor: "#ffffff",
        active: true,
    },
    {
        id: "banner-2",
        title: "NEXT-GEN SMARTPHONES",
        subtitle: "iPhone 15 Pro, Galaxy S24 Ultra & more. Up to ₹10,000 Exchange Bonus",
        ctaText: "Explore Mobiles",
        ctaLink: "/search?category=mobiles",
        imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1600&q=85",
        badge: "EXTRA CASHBACK",
        backgroundColor: "#0d1b2a",
        textColor: "#ffffff",
        active: true,
    },
    {
        id: "banner-3",
        title: "PREMIUM AUDIO & HOME LIVING",
        subtitle: "Sony, Marshall, Dyson, and LG. Upgrade Your Living Space Today",
        ctaText: "Grab Top Deals",
        ctaLink: "/search?category=appliances",
        imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=85",
        badge: "LIMITED STOCKS",
        backgroundColor: "#202020",
        textColor: "#ffffff",
        active: true,
    },
];
// ==========================================
// SEED HOMEPAGE SECTIONS
// ==========================================
exports.SEED_SECTIONS = [
    {
        id: "sec-electronics",
        title: "Best of Electronics",
        subtitle: "Smartphones, Laptops, Audio & Wearables",
        dealTag: "From ₹24,990",
        type: "carousel",
        productIds: [
            "prod-apple-iphone-15-pro",
            "prod-samsung-galaxy-s24-ultra",
            "prod-sony-wh1000xm5",
            "prod-macbook-air-m3",
            "prod-marshall-stanmore-iii",
            "prod-apple-watch-ultra-2",
        ],
        viewAllLink: "/search?category=electronics",
        timerEndTime: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString(),
        order: 1,
        active: true,
    },
    {
        id: "sec-fashion-deals",
        title: "Fashion Deals & Lifestyle",
        subtitle: "Iconic Sneakers, Luxury Eyewear & Premium Denim",
        dealTag: "Min 40% Off",
        type: "carousel",
        productIds: [
            "prod-nike-air-jordan-1",
            "prod-levis-511-jeans",
            "prod-rayban-aviator-classic",
            "prod-zara-linen-formal-shirt",
            "prod-forest-essentials-saffron-cream",
            "prod-apple-watch-ultra-2",
        ],
        viewAllLink: "/search?category=fashion",
        order: 2,
        active: true,
    },
    {
        id: "sec-top-offers",
        title: "Top Offers on Appliances",
        subtitle: "OLED Smart TVs, AI Refrigerators & Cordless Vacuums",
        dealTag: "Up to 36% Off",
        type: "carousel",
        productIds: [
            "prod-lg-55-oled-evo",
            "prod-samsung-side-by-side-fridge",
            "prod-ifb-front-load-washing-machine",
            "prod-dyson-v15-detect",
            "prod-philips-air-fryer-xxl",
        ],
        viewAllLink: "/search?category=appliances",
        order: 3,
        active: true,
    },
    {
        id: "sec-home-furniture",
        title: "Home & Furniture",
        subtitle: "Ergonomic Office Chairs, Sheesham Desks & Ortho Mattresses",
        dealTag: "Up to 50% Off",
        type: "carousel",
        productIds: [
            "prod-wakefit-ergonomic-chair",
            "prod-solid-sheesham-desk",
            "prod-urban-ladder-fabric-sofa",
            "prod-solimo-engineered-wood-wardrobe",
            "prod-sleepwell-ortho-mattress",
        ],
        viewAllLink: "/search?category=home-furniture",
        order: 4,
        active: true,
    },
];
// ==========================================
// SEED COUPONS
// ==========================================
exports.SEED_COUPONS = [
    {
        code: "WELCOME200",
        discountType: "FIXED",
        discountValue: 200,
        minOrderValue: 999,
        description: "Flat ₹200 off on your first order above ₹999",
        expiresAt: "2027-12-31",
    },
    {
        code: "FESTIVE10",
        discountType: "PERCENT",
        discountValue: 10,
        minOrderValue: 4999,
        maxDiscount: 2000,
        description: "10% Instant Discount up to ₹2,000 on festive orders",
        expiresAt: "2027-12-31",
    },
    {
        code: "FLIPDEAL",
        discountType: "FIXED",
        discountValue: 500,
        minOrderValue: 9999,
        description: "Special ₹500 discount on orders above ₹9,999",
        expiresAt: "2027-12-31",
    },
    {
        code: "AXISBANK5",
        discountType: "PERCENT",
        discountValue: 5,
        minOrderValue: 1000,
        maxDiscount: 1500,
        description: "5% Unlimited Cashback with Partner Bank Card",
        expiresAt: "2027-12-31",
    },
];
// ==========================================
// IN-MEMORY DATABASE STATE (WITH FILE-BACKED PERSISTENCE)
// ==========================================
function getStorageFile() {
    if (typeof window !== "undefined")
        return null;
    try {
        const fs = require("fs");
        const path = require("path");
        const dir = path.join(process.cwd(), ".data");
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        return path.join(dir, "marketplace_store.json");
    }
    catch (e) {
        return null;
    }
}
class MarketplaceDatabase {
    products = [...exports.SEED_PRODUCTS];
    categories = [...exports.SEED_CATEGORIES];
    banners = [...exports.SEED_BANNERS];
    sections = [...exports.SEED_SECTIONS];
    coupons = [...exports.SEED_COUPONS];
    sellers = [...exports.SEED_SELLERS];
    orders = [];
    payouts = [...exports.SEED_PAYOUTS];
    refunds = [...exports.SEED_REFUNDS];
    processedWebhookEvents = [];
    inventoryLockChain = Promise.resolve();
    constructor() {
        // Ensure all seed products have approved status, sellerId, and optimistic lock version assigned
        this.products = this.products.map((p) => ({
            ...p,
            version: p.version || 1,
            approvalStatus: p.approvalStatus || "APPROVED",
            sellerId: p.sellerId || p.seller?.id || "seller-retailnet",
        }));
        // Seed a pending product for testing approval workflow
        this.products.unshift({
            id: "prod-pending-oneplus-12r",
            title: "OnePlus 12R 5G (Cool Blue, 16GB RAM, 256GB Storage)",
            brand: "OnePlus",
            category: "mobiles",
            subCategory: "all-mobiles",
            price: 45999,
            originalPrice: 49999,
            discountPercentage: 8,
            rating: 0,
            ratingCount: 0,
            reviewCount: 0,
            thumbnail: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
            images: ["https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80"],
            inStock: true,
            stockCount: 40,
            isAssured: true,
            description: "Snapdragon 8 Gen 2 processor, 100W SUPERVOOC fast charge, 120Hz ProXDR display with 4th Gen LTPO.",
            highlights: [
                "16GB LPDDR5X RAM & 256GB UFS 3.1 storage",
                "5500 mAh battery with 100W SUPERVOOC charging",
                "50MP Sony IMX890 camera system with OIS",
            ],
            specifications: [
                {
                    category: "General",
                    items: [
                        { key: "Processor", value: "Qualcomm Snapdragon 8 Gen 2" },
                        { key: "RAM", value: "16 GB" },
                    ],
                },
            ],
            seller: exports.SEED_SELLERS[0],
            sellerId: "seller-retailnet",
            approvalStatus: "PENDING_APPROVAL",
            fastestDeliveryDays: 2,
            createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
        });
        // Seed initial orders for tracking and multi-vendor demo
        this.orders.push({
            id: "OD502910481900",
            userId: "user-1",
            customerName: "Priya Patel",
            customerEmail: "priya.patel@example.com",
            customerPhone: "+91 98112 33445",
            items: [
                {
                    productId: "prod-apple-iphone-15-pro",
                    title: "Apple iPhone 15 Pro (Natural Titanium - 256 GB)",
                    brand: "Apple",
                    thumbnail: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80",
                    quantity: 1,
                    price: 134999,
                    sellerId: "seller-retailnet",
                    sellerName: "RetailNet SuperStore",
                    status: "ORDER_PLACED",
                    commissionRate: 0.08,
                    commissionAmount: 10800,
                    sellerEarnings: 124199,
                },
            ],
            shippingAddress: {
                id: "addr-priya",
                fullName: "Priya Patel",
                phone: "+91 98112 33445",
                pincode: "400050",
                locality: "Bandra West, Hill Road",
                addressLine: "Flat 12, Ocean View Apartments",
                city: "Mumbai",
                state: "Maharashtra",
                type: "HOME",
                isDefault: true,
            },
            paymentMethod: "COD",
            paymentStatus: "COD_PENDING",
            subtotal: 134999,
            discount: 9901,
            deliveryFee: 0,
            totalAmount: 134999,
            currentStatus: "Order Confirmed",
            trackingSteps: [
                { status: "Ordered", date: "Today, 10:00 AM", completed: true, description: "Your order has been placed" },
                { status: "Order Confirmed", date: "Today, 10:30 AM", completed: true, description: "Seller received order" },
                { status: "Shipped", date: "Pending packing", completed: false, description: "Will be dispatched soon" },
                { status: "Out For Delivery", date: "Pending dispatch", completed: false, description: "Courier on the way" },
                { status: "Delivered", date: "Expected in 2 days", completed: false, description: "Safe delivery" },
            ],
            expectedDeliveryDate: "Expected in 2 days",
            createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
        });
        this.orders.push({
            id: "OD82910481928",
            userId: "user-1",
            customerName: "Rahul Sharma",
            customerEmail: "rahul.sharma@example.com",
            customerPhone: "+91 98765 43210",
            items: [
                {
                    productId: "prod-sony-wh1000xm5",
                    title: "SONY WH-1000XM5 Wireless Active Noise Cancelling Headphones",
                    brand: "Sony",
                    thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
                    quantity: 1,
                    price: 24990,
                    sellerId: "seller-omnitech",
                    sellerName: "OmniTech India Retail",
                    status: "SHIPPED",
                    courierPartner: "BlueDart Express",
                    trackingNumber: "BD992819280IN",
                    commissionRate: 0.08,
                    commissionAmount: 1999,
                    sellerEarnings: 22991,
                },
            ],
            shippingAddress: {
                id: "addr-1",
                fullName: "Rahul Sharma",
                phone: "+91 98765 43210",
                pincode: "560001",
                locality: "Indiranagar, 100ft Road",
                addressLine: "Flat 402, Skyline Residency",
                city: "Bengaluru",
                state: "Karnataka",
                landmark: "Near Metro Station",
                type: "HOME",
                isDefault: true,
            },
            paymentMethod: "UPI",
            paymentStatus: "PAID",
            subtotal: 24990,
            discount: 10000,
            couponCode: "WELCOME200",
            couponDiscount: 200,
            deliveryFee: 0,
            totalAmount: 24790,
            currentStatus: "Out For Delivery",
            trackingSteps: [
                { status: "Ordered", date: "24 Nov, 10:30 AM", completed: true, description: "Your order has been placed" },
                { status: "Order Confirmed", date: "24 Nov, 11:15 AM", completed: true, description: "Seller processed your item" },
                { status: "Shipped", date: "25 Nov, 08:00 AM", completed: true, description: "Item dispatched via BlueDart Express" },
                { status: "Out For Delivery", date: "Today, 09:30 AM", completed: true, description: "Courier executive out for delivery" },
                { status: "Delivered", date: "Expected by 07:00 PM", completed: false, description: "Package arriving today" },
            ],
            expectedDeliveryDate: "Today by 7:00 PM",
            createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
        });
        this.loadPersistedState();
    }
    persist() {
        try {
            const filePath = getStorageFile();
            if (!filePath)
                return;
            const fs = require("fs");
            const data = {
                products: this.products,
                categories: this.categories,
                banners: this.banners,
                sections: this.sections,
                coupons: this.coupons,
                sellers: this.sellers,
                orders: this.orders,
                payouts: this.payouts,
                refunds: this.refunds,
                processedWebhookEvents: this.processedWebhookEvents,
            };
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
        }
        catch (e) { }
    }
    loadPersistedState() {
        try {
            const filePath = getStorageFile();
            if (!filePath)
                return;
            const fs = require("fs");
            if (fs.existsSync(filePath)) {
                const raw = fs.readFileSync(filePath, "utf-8");
                const parsed = JSON.parse(raw);
                if (parsed.orders && Array.isArray(parsed.orders) && parsed.orders.length > 0) {
                    const existingIds = new Set(this.orders.map((o) => o.id));
                    for (const order of parsed.orders) {
                        if (!existingIds.has(order.id)) {
                            this.orders.push(order);
                            existingIds.add(order.id);
                        }
                    }
                }
                if (parsed.sellers && Array.isArray(parsed.sellers)) {
                    this.sellers = parsed.sellers;
                }
                if (parsed.products && Array.isArray(parsed.products)) {
                    this.products = parsed.products;
                }
                if (parsed.payouts && Array.isArray(parsed.payouts)) {
                    this.payouts = parsed.payouts;
                }
                if (parsed.refunds && Array.isArray(parsed.refunds)) {
                    this.refunds = parsed.refunds;
                }
                if (parsed.banners && Array.isArray(parsed.banners)) {
                    this.banners = parsed.banners;
                }
                if (parsed.sections && Array.isArray(parsed.sections)) {
                    this.sections = parsed.sections;
                }
                if (parsed.processedWebhookEvents && Array.isArray(parsed.processedWebhookEvents)) {
                    this.processedWebhookEvents = parsed.processedWebhookEvents;
                }
            }
        }
        catch (e) { }
    }
    // PRODUCTS
    getAllProducts(includeUnapproved = false) {
        if (includeUnapproved) {
            return this.products;
        }
        return this.products.filter((p) => p.approvalStatus === "APPROVED" || !p.approvalStatus);
    }
    getSellerProducts(sellerId) {
        return this.products.filter((p) => p.sellerId === sellerId || p.seller?.id === sellerId);
    }
    getProductById(id) {
        return this.products.find((p) => p.id === id);
    }
    addProduct(productData) {
        const newProduct = {
            ...productData,
            id: `prod-${Date.now()}`,
            approvalStatus: productData.approvalStatus || "APPROVED",
            sellerId: productData.sellerId || productData.seller?.id || "seller-retailnet",
            createdAt: new Date().toISOString(),
        };
        this.products.unshift(newProduct);
        this.persist();
        return newProduct;
    }
    submitProduct(productData) {
        const newProduct = {
            ...productData,
            id: `prod-${Date.now()}`,
            approvalStatus: "PENDING_APPROVAL",
            sellerId: productData.sellerId || productData.seller?.id || "seller-retailnet",
            createdAt: new Date().toISOString(),
        };
        this.products.unshift(newProduct);
        this.persist();
        return newProduct;
    }
    approveProduct(id, status, reason) {
        const product = this.getProductById(id);
        if (!product)
            return null;
        product.approvalStatus = status;
        if (reason)
            product.rejectionReason = reason;
        this.persist();
        return product;
    }
    updateProductStock(id, stockCount, inStock, price) {
        const product = this.getProductById(id);
        if (!product)
            return null;
        product.stockCount = Math.max(0, stockCount);
        product.inStock = inStock !== undefined ? inStock : product.stockCount > 0;
        if (price !== undefined && price > 0) {
            product.price = price;
        }
        this.persist();
        return product;
    }
    updateProduct(id, updates) {
        const index = this.products.findIndex((p) => p.id === id);
        if (index === -1)
            return null;
        this.products[index] = { ...this.products[index], ...updates };
        this.persist();
        return this.products[index];
    }
    deleteProduct(id) {
        const initialLength = this.products.length;
        this.products = this.products.filter((p) => p.id !== id);
        const removed = this.products.length < initialLength;
        if (removed)
            this.persist();
        return removed;
    }
    // CATEGORIES
    getAllCategories() {
        return this.categories;
    }
    getCategoryBySlug(slug) {
        const s = slug.toLowerCase().trim();
        return this.categories.find((c) => c.slug.toLowerCase() === s || c.id.toLowerCase() === s || c.name.toLowerCase() === s);
    }
    // BANNERS
    getAllBanners() {
        return this.banners.filter((b) => b.active);
    }
    getAllBannersAdmin() {
        return this.banners;
    }
    addBanner(banner) {
        const newBanner = { ...banner, id: `banner-${Date.now()}` };
        this.banners.push(newBanner);
        this.persist();
        return newBanner;
    }
    updateBanner(id, updates) {
        const index = this.banners.findIndex((b) => b.id === id);
        if (index === -1)
            return null;
        this.banners[index] = { ...this.banners[index], ...updates };
        this.persist();
        return this.banners[index];
    }
    deleteBanner(id) {
        const len = this.banners.length;
        this.banners = this.banners.filter((b) => b.id !== id);
        const removed = this.banners.length < len;
        if (removed)
            this.persist();
        return removed;
    }
    // HOMEPAGE SECTIONS
    getAllSections() {
        return this.sections.filter((s) => s.active).sort((a, b) => a.order - b.order);
    }
    getAllSectionsAdmin() {
        return this.sections.sort((a, b) => a.order - b.order);
    }
    addSection(section) {
        const newSection = { ...section, id: `sec-${Date.now()}` };
        this.sections.push(newSection);
        this.persist();
        return newSection;
    }
    updateSection(id, updates) {
        const index = this.sections.findIndex((s) => s.id === id);
        if (index === -1)
            return null;
        this.sections[index] = { ...this.sections[index], ...updates };
        this.persist();
        return this.sections[index];
    }
    deleteSection(id) {
        const len = this.sections.length;
        this.sections = this.sections.filter((s) => s.id !== id);
        const removed = this.sections.length < len;
        if (removed)
            this.persist();
        return removed;
    }
    // ORDERS & MULTI-VENDOR
    getAllOrders() {
        return this.orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    getOrderById(id) {
        return this.orders.find((o) => o.id === id);
    }
    getSellerOrders(sellerId) {
        return this.orders
            .filter((o) => o.items.some((item) => item.sellerId === sellerId))
            .map((o) => ({
            order: o,
            items: o.items.filter((item) => item.sellerId === sellerId),
        }));
    }
    updateOrderItemStatus(orderId, productId, status, trackingNumber, courierPartner) {
        const order = this.getOrderById(orderId);
        if (!order)
            return false;
        const item = order.items.find((i) => i.productId === productId);
        if (!item)
            return false;
        item.status = status;
        if (trackingNumber)
            item.trackingNumber = trackingNumber;
        if (courierPartner)
            item.courierPartner = courierPartner;
        // If all items in this order have progressed, update master order status and tracking timeline
        const allDelivered = order.items.every((i) => i.status === "DELIVERED");
        const allShipped = order.items.every((i) => i.status === "SHIPPED" || i.status === "DELIVERED");
        let newMasterStatus = null;
        if (allDelivered) {
            newMasterStatus = "Delivered";
        }
        else if (allShipped) {
            newMasterStatus = "Shipped";
        }
        if (newMasterStatus) {
            order.currentStatus = newMasterStatus;
            const statusOrder = [
                "Ordered",
                "Order Confirmed",
                "Shipped",
                "Out For Delivery",
                "Delivered",
            ];
            const targetIdx = statusOrder.indexOf(newMasterStatus);
            order.trackingSteps = order.trackingSteps.map((step) => {
                const stepIdx = statusOrder.indexOf(step.status);
                if (stepIdx <= targetIdx && stepIdx !== -1) {
                    let desc = step.description;
                    if (step.status === "Shipped" && trackingNumber) {
                        desc = `Dispatched via ${courierPartner || "BlueDart Express"} (${trackingNumber})`;
                    }
                    return {
                        ...step,
                        completed: true,
                        date: step.completed ? step.date : "Today, just now",
                        description: desc,
                    };
                }
                return step;
            });
        }
        this.persist();
        return true;
    }
    // INVENTORY LOCKING & CONCURRENCY CONTROL
    async withInventoryLock(task) {
        let release;
        const nextLock = new Promise((res) => {
            release = res;
        });
        const prev = this.inventoryLockChain;
        this.inventoryLockChain = nextLock;
        await prev;
        try {
            return await task();
        }
        finally {
            release();
        }
    }
    hasWebhookEvent(eventId) {
        return this.processedWebhookEvents.includes(eventId);
    }
    recordWebhookEvent(eventId) {
        if (!this.processedWebhookEvents.includes(eventId)) {
            this.processedWebhookEvents.unshift(eventId);
            if (this.processedWebhookEvents.length > 1000) {
                this.processedWebhookEvents = this.processedWebhookEvents.slice(0, 1000);
            }
            this.persist();
        }
    }
    markOrderPaid(orderIdOrPaymentId, paymentId) {
        const matched = this.orders.find((o) => o.id === orderIdOrPaymentId || (paymentId && o.paymentId === paymentId));
        if (!matched)
            return null;
        if (matched.paymentStatus !== "PAID") {
            matched.paymentStatus = "PAID";
            if (paymentId)
                matched.paymentId = paymentId;
            if (matched.currentStatus === "Ordered") {
                matched.currentStatus = "Order Confirmed";
            }
            this.persist();
        }
        return matched;
    }
    async createOrderAtomic(orderData, expectedVersions) {
        return this.withInventoryLock(async () => {
            // Simulate optional async transactional boundary check cleanly inside lock
            for (const item of orderData.items) {
                if (!Number.isInteger(item.quantity) || item.quantity < 1) {
                    throw new Error(`INVALID_QUANTITY: Invalid quantity ${item.quantity} for ${item.productId}`);
                }
                const prod = this.getProductById(item.productId);
                if (!prod) {
                    throw new Error(`PRODUCT_NOT_FOUND: Product ${item.productId} not found`);
                }
                const currentVer = prod.version || 1;
                if (expectedVersions && expectedVersions[prod.id] !== undefined && expectedVersions[prod.id] !== currentVer) {
                    throw new Error(`CONCURRENT_MODIFICATION: Inventory for "${prod.title}" changed during checkout. Please retry.`);
                }
                if (!prod.inStock || prod.stockCount < item.quantity) {
                    throw new Error(`INSUFFICIENT_STOCK: Insufficient stock for "${prod.title}". Only ${prod.stockCount} units remaining.`);
                }
                if (item.variantId && prod.variants?.length) {
                    const variant = prod.variants.find((v) => v.id === item.variantId);
                    if (!variant) {
                        throw new Error(`VARIANT_NOT_FOUND: Selected variant does not exist for "${prod.title}"`);
                    }
                    if (variant.stock < item.quantity) {
                        throw new Error(`INSUFFICIENT_STOCK: Insufficient stock for variant "${variant.name}". Only ${variant.stock} units remaining.`);
                    }
                }
            }
            // Check payment idempotency inside lock too
            if (orderData.paymentId) {
                const dup = this.orders.find((o) => o.paymentId === orderData.paymentId);
                if (dup) {
                    return dup;
                }
            }
            return this.createOrder(orderData);
        });
    }
    cancelOrder(orderId, reason = "Customer requested cancellation before dispatch") {
        const order = this.getOrderById(orderId);
        if (!order) {
            return { success: false, error: "Order not found" };
        }
        if (order.currentStatus === "Cancelled") {
            return { success: false, error: "Order is already cancelled" };
        }
        if (["Shipped", "Out For Delivery", "Delivered"].includes(order.currentStatus)) {
            return {
                success: false,
                error: `Cannot cancel order after dispatch (current status: ${order.currentStatus}). Use Return / Refund after delivery.`,
            };
        }
        // Restore stock atomically & bump optimistic lock version
        for (const item of order.items) {
            const prod = this.getProductById(item.productId);
            if (prod) {
                prod.stockCount += item.quantity;
                prod.inStock = prod.stockCount > 0;
                prod.version = (prod.version || 1) + 1;
                if (item.variantId && prod.variants) {
                    const v = prod.variants.find((vr) => vr.id === item.variantId);
                    if (v)
                        v.stock += item.quantity;
                }
            }
            item.status = "CANCELLED";
        }
        order.currentStatus = "Cancelled";
        order.cancelledAt = new Date().toISOString();
        order.cancellationReason = reason;
        order.trackingSteps = [
            ...order.trackingSteps.filter((s) => s.completed && s.status !== "Cancelled"),
            {
                status: "Cancelled",
                date: new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
                completed: true,
                description: `Order cancelled pre-dispatch: ${reason}`,
            },
        ];
        let createdRefund;
        if (order.paymentStatus === "PAID") {
            order.paymentStatus = "REFUNDED";
            const firstItem = order.items[0];
            createdRefund = this.createRefund({
                orderId: order.id,
                productId: firstItem?.productId || "order-full",
                sellerId: firstItem?.sellerId || "seller-retailnet",
                customerName: order.customerName,
                customerEmail: order.customerEmail,
                amount: order.totalAmount,
                reason: `Pre-dispatch cancellation: ${reason}`,
                status: "APPROVED",
                refundMethod: `Original Source (${order.paymentMethod})`,
                expectedCompletionDate: "Within 3-5 business days",
            });
        }
        this.persist();
        return { success: true, order, refund: createdRefund };
    }
    createOrder(orderData) {
        const orderId = `OD${Date.now().toString().slice(-8)}${Math.floor(1000 + Math.random() * 9000)}`;
        // Enrich items with automated commission & split order status
        const enrichedItems = orderData.items.map((item) => {
            const prod = this.getProductById(item.productId);
            const cat = prod?.category || "default";
            const rate = getCommissionRateForCategory(cat);
            const itemTotal = item.price * item.quantity;
            const commissionAmount = Math.round(itemTotal * rate);
            const sellerEarnings = itemTotal - commissionAmount;
            return {
                ...item,
                status: item.status || "ORDER_PLACED",
                commissionRate: rate,
                commissionAmount,
                sellerEarnings,
            };
        });
        const newOrder = {
            ...orderData,
            id: orderId,
            items: enrichedItems,
            currentStatus: "Order Confirmed",
            trackingSteps: [
                { status: "Ordered", date: "Just now", completed: true, description: "Order has been placed successfully." },
                { status: "Order Confirmed", date: "Just now", completed: true, description: "Seller received your order." },
                { status: "Shipped", date: "Expected in 24 hours", completed: false, description: "Package will be dispatched soon." },
                { status: "Out For Delivery", date: "Pending dispatch", completed: false, description: "Courier on the way." },
                { status: "Delivered", date: orderData.expectedDeliveryDate, completed: false, description: "Will be delivered safely." },
            ],
            createdAt: new Date().toISOString(),
        };
        // Deduct product & variant stock and increment optimistic lock version
        orderData.items.forEach((item) => {
            const prod = this.getProductById(item.productId);
            if (prod) {
                prod.stockCount = Math.max(0, prod.stockCount - item.quantity);
                if (prod.stockCount === 0) {
                    prod.inStock = false;
                }
                prod.version = (prod.version || 1) + 1;
                if (item.variantId && prod.variants) {
                    const variant = prod.variants.find((v) => v.id === item.variantId);
                    if (variant) {
                        variant.stock = Math.max(0, variant.stock - item.quantity);
                    }
                }
            }
        });
        this.orders.unshift(newOrder);
        this.persist();
        return newOrder;
    }
    updateOrderStatus(orderId, status) {
        const order = this.getOrderById(orderId);
        if (!order)
            return null;
        order.currentStatus = status;
        const statusOrder = [
            "Ordered",
            "Order Confirmed",
            "Shipped",
            "Out For Delivery",
            "Delivered",
        ];
        const targetIdx = statusOrder.indexOf(status);
        if (targetIdx !== -1) {
            order.trackingSteps = order.trackingSteps.map((step) => {
                const stepIdx = statusOrder.indexOf(step.status);
                if (stepIdx <= targetIdx && stepIdx !== -1) {
                    return { ...step, completed: true, date: step.completed ? step.date : "Updated just now" };
                }
                return step;
            });
        }
        this.persist();
        return order;
    }
    // COUPONS
    getCoupon(code) {
        return this.coupons.find((c) => c.code.toUpperCase() === code.toUpperCase());
    }
    // SELLERS
    getAllSellers() {
        return this.sellers;
    }
    getSellerById(id) {
        return this.sellers.find((s) => s.id === id);
    }
    getSellerByUserId(userId) {
        return this.sellers.find((s) => s.userId === userId);
    }
    createSeller(data) {
        const newSeller = {
            ...data,
            id: `seller-${Date.now()}`,
            status: "PENDING_VERIFICATION",
            commissionRate: getCommissionRateForCategory(data.category),
            rating: 0,
            joinedYear: new Date().getFullYear(),
            createdAt: new Date().toISOString(),
        };
        this.sellers.push(newSeller);
        this.persist();
        return newSeller;
    }
    verifySeller(id, status, reason) {
        const seller = this.getSellerById(id);
        if (!seller)
            return null;
        seller.status = status;
        if (reason)
            seller.rejectionReason = reason;
        this.persist();
        return seller;
    }
    updateSeller(id, updates) {
        const index = this.sellers.findIndex((s) => s.id === id);
        if (index === -1)
            return null;
        this.sellers[index] = { ...this.sellers[index], ...updates };
        this.persist();
        return this.sellers[index];
    }
    getSellerFinancials(sellerId) {
        let grossSales = 0;
        let totalCommission = 0;
        let totalItemsSold = 0;
        this.orders.forEach((o) => {
            o.items.forEach((item) => {
                if (item.sellerId === sellerId) {
                    const itemTotal = item.price * item.quantity;
                    const comm = item.commissionAmount || Math.round(itemTotal * (item.commissionRate || 0.1));
                    grossSales += itemTotal;
                    totalCommission += comm;
                    totalItemsSold += item.quantity;
                }
            });
        });
        const netEarnings = grossSales - totalCommission;
        const sellerPayouts = this.payouts.filter((p) => p.sellerId === sellerId);
        const paidOut = sellerPayouts
            .filter((p) => p.status === "PAID")
            .reduce((sum, p) => sum + p.amount, 0);
        const pendingPayouts = sellerPayouts
            .filter((p) => p.status === "PENDING" || p.status === "PROCESSING")
            .reduce((sum, p) => sum + p.amount, 0);
        const availableBalance = Math.max(0, netEarnings - paidOut - pendingPayouts);
        return {
            grossSales,
            totalCommission,
            netEarnings,
            paidOut,
            pendingPayouts,
            availableBalance,
            totalItemsSold,
        };
    }
    // PAYOUTS
    getPayouts(sellerId) {
        if (sellerId) {
            return this.payouts.filter((p) => p.sellerId === sellerId);
        }
        return this.payouts;
    }
    requestPayout(sellerId, amount) {
        const seller = this.getSellerById(sellerId);
        const newPayout = {
            id: `PAYOUT-${Date.now().toString().slice(-6)}`,
            sellerId,
            sellerName: seller?.name || "Seller",
            amount,
            status: "PENDING",
            period: `Cycle ${new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`,
            createdAt: new Date().toISOString(),
        };
        this.payouts.unshift(newPayout);
        this.persist();
        return newPayout;
    }
    processPayout(id, utr, settlementMethod = "NEFT", verifiedBy = "admin@bharatkart.com") {
        const payout = this.payouts.find((p) => p.id === id);
        if (!payout)
            return null;
        const seller = this.getSellerById(payout.sellerId);
        payout.status = "PAID";
        payout.utr = utr;
        payout.processedAt = new Date().toISOString();
        payout.settlementMethod = settlementMethod;
        payout.verifiedBy = verifiedBy;
        payout.reconciliationStatus = "VERIFIED";
        if (seller?.bankDetails) {
            payout.bankAccountMasked = `${seller.bankDetails.bankName} (A/C: ••••${seller.bankDetails.accountNumber.slice(-4)})`;
        }
        this.persist();
        return payout;
    }
    // REFUNDS
    getRefunds(sellerId, orderId) {
        let list = this.refunds;
        if (sellerId) {
            list = list.filter((r) => r.sellerId === sellerId);
        }
        if (orderId) {
            list = list.filter((r) => r.orderId === orderId);
        }
        return list;
    }
    buildRefundTimeline(status, createdAt, refundMethod = "Original Payment Source", arn) {
        const createdStr = new Date(createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
        const nowStr = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
        if (status === "REJECTED") {
            return [
                { stage: "Refund Requested", date: createdStr, completed: true, description: "Return/refund request received." },
                { stage: "Request Declined", date: nowStr, completed: true, description: "Refund request was rejected after review." },
            ];
        }
        const isApproved = status === "APPROVED" || status === "PROCESSED";
        const isProcessed = status === "PROCESSED";
        return [
            { stage: "Refund Requested", date: createdStr, completed: true, description: "Request registered with BharatKart." },
            {
                stage: "Pickup & Quality Check",
                date: isApproved ? nowStr : "Scheduled within 48 hrs",
                completed: isApproved,
                description: isApproved ? "Seller & QC verified return eligibility." : "Courier pickup & QC pending.",
            },
            {
                stage: `Refund Initiated to ${refundMethod}`,
                date: isApproved ? nowStr : "Pending QC",
                completed: isApproved,
                description: isApproved ? "Gateway refund instruction triggered." : "Awaiting QC approval.",
            },
            {
                stage: "Credited to Source Account",
                date: isProcessed ? nowStr : "Est. 3-5 business days",
                completed: isProcessed,
                description: isProcessed
                    ? `Settled to source account${arn ? ` (ARN: ${arn})` : ""}.`
                    : "Banks typically reflect credit within 3-5 business days.",
            },
        ];
    }
    createRefund(data) {
        const now = new Date().toISOString();
        const newRefund = {
            ...data,
            id: `REF-${Date.now().toString().slice(-6)}`,
            refundMethod: data.refundMethod || "Original Payment Source",
            expectedCompletionDate: data.expectedCompletionDate || "Within 3-5 business days",
            timeline: data.timeline ||
                this.buildRefundTimeline(data.status, now, data.refundMethod || "Original Payment Source", data.arn),
            createdAt: now,
            updatedAt: now,
        };
        this.refunds.unshift(newRefund);
        this.persist();
        return newRefund;
    }
    updateRefundStatus(id, status, reason, gatewayRefundId, arn) {
        const refund = this.refunds.find((r) => r.id === id);
        if (!refund)
            return null;
        refund.status = status;
        if (reason)
            refund.rejectionReason = reason;
        if (status === "PROCESSED") {
            refund.paymentGatewayRefundId = gatewayRefundId || `rfnd_rzp_${Date.now().toString().slice(-8)}`;
            refund.gatewayConfirmationStatus = "PROCESSED";
            refund.arn = arn || `ARN${Date.now().toString().slice(-10)}`;
        }
        else if (status === "REJECTED") {
            refund.gatewayConfirmationStatus = "FAILED";
        }
        refund.timeline = this.buildRefundTimeline(status, refund.createdAt, refund.refundMethod || "Original Payment Source", refund.arn);
        refund.updatedAt = new Date().toISOString();
        this.persist();
        return refund;
    }
}
if (!global.__dbInstance) {
    global.__dbInstance = new MarketplaceDatabase();
}
exports.db = global.__dbInstance;
