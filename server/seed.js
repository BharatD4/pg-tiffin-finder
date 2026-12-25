const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Listing = require('./models/Listing');
const Inquiry = require('./models/Inquiry');
const Review = require('./models/Review');
const Notification = require('./models/Notification');
const { recalculateListingRatings } = require('./utils/listingStats');

dotenv.config();

const seedData = async () => {
  await connectDB();

  await Promise.all([
    Notification.deleteMany({}),
    Review.deleteMany({}),
    Inquiry.deleteMany({}),
    Listing.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('Cleared existing collections...');

  // 1. Create Users
  const users = await User.create([
    {
      name: 'Aarav Sharma',
      email: 'student@demo.com',
      password: 'password123',
      phone: '+91 9876543210',
      role: 'student',
      city: 'Bengaluru',
    },
    {
      name: 'Priya Nair',
      email: 'priya@demo.com',
      password: 'password123',
      phone: '+91 9823456789',
      role: 'student',
      city: 'Pune',
    },
    {
      name: 'Rohan Verma',
      email: 'rohan@demo.com',
      password: 'password123',
      phone: '+91 9811122233',
      role: 'student',
      city: 'Delhi',
    },
    {
      name: 'Rajesh Kulkarni (PG Host)',
      email: 'owner@demo.com',
      password: 'password123',
      phone: '+91 9900112233',
      role: 'owner',
      city: 'Bengaluru',
    },
    {
      name: 'Annapurna Kitchens (Tiffin Host)',
      email: 'tiffinowner@demo.com',
      password: 'password123',
      phone: '+91 9944556677',
      role: 'owner',
      city: 'Bengaluru',
    },
    {
      name: 'Platform Admin',
      email: 'admin@demo.com',
      password: 'password123',
      phone: '+91 9000000001',
      role: 'admin',
      city: 'Bengaluru',
    },
  ]);

  const [aarav, priya, rohan, pgOwner, tiffinOwner, admin] = users;

  // 2. Create 6 PG / Hostels
  const pgs = await Listing.create([
    {
      owner: pgOwner._id,
      listingType: 'pg',
      title: 'GreenLeaf Executive Boys PG',
      description:
        'Modern student & IT-professional PG located in the heart of Koramangala 4th Block. Offers high-speed dual-ISP fiber Wi-Fi, 3-time freshly cooked North & South Indian meals, daily housekeeping, and biometric main-gate security.',
      photos: [
        'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
      ],
      address: '42, 1st Main Road, 4th Block, Koramangala',
      area: 'Koramangala',
      city: 'Bengaluru',
      coordinates: { lat: 12.9352, lng: 77.6245 },
      nearbyLandmarks: ['Christ University (0.8 km)', 'Sony World Signal', 'HSR Sector 2'],
      houseRules: [
        'No smoking or alcohol on premises',
        'Biometric entry after 11:00 PM',
        'Visitors allowed in common lounge till 8:00 PM',
        '30-day notice period before vacating',
      ],
      contactPhone: '+91 9900112233',
      isAvailable: true,
      price: 8500,
      securityDeposit: 12000,
      pgDetails: {
        gender: 'Boys',
        roomTypes: [
          { type: 'Single', rent: 14500, availableBeds: 2 },
          { type: 'Double', rent: 10500, availableBeds: 4 },
          { type: 'Triple', rent: 8500, availableBeds: 3 },
        ],
        amenities: ['Wi-Fi', 'AC', 'Laundry', 'Food Included', 'Power Backup'],
      },
    },
    {
      owner: pgOwner._id,
      listingType: 'pg',
      title: 'Serene Nest Girls Hostel',
      description:
        'Safe, sunlit, and hygienic women-only residence near HSR Layout Sector 1. Features 24x7 female warden, CCTV monitoring, automatic washing machines, RO drinking water on every floor, and healthy home-style meals.',
      photos: [
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
      ],
      address: '118, 27th Main Road, Sector 1, HSR Layout',
      area: 'HSR Layout',
      city: 'Bengaluru',
      coordinates: { lat: 12.9121, lng: 77.6446 },
      nearbyLandmarks: ['NIFT Bengaluru (1.1 km)', 'Agara Lake', 'Silk Board Tech Park'],
      houseRules: [
        'Female residents only',
        'Curfew at 10:30 PM (late pass with prior warden approval)',
        'Quiet study hours from 10:00 PM to 6:00 AM',
      ],
      contactPhone: '+91 9900112233',
      isAvailable: true,
      price: 9200,
      securityDeposit: 15000,
      pgDetails: {
        gender: 'Girls',
        roomTypes: [
          { type: 'Single', rent: 15500, availableBeds: 1 },
          { type: 'Double', rent: 11000, availableBeds: 5 },
          { type: 'Triple', rent: 9200, availableBeds: 2 },
        ],
        amenities: ['Wi-Fi', 'Laundry', 'Food Included', 'Power Backup'],
      },
    },
    {
      owner: pgOwner._id,
      listingType: 'pg',
      title: 'UrbanHive Co-Ed Coliving Studio',
      description:
        'Contemporary coliving spaces designed for young professionals and post-grad students near Hinjewadi Phase 1 IT Park. Includes coworking lounge, gym corner, smart TV in common area, and zero-brokerage lease.',
      photos: [
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=900&q=80',
      ],
      address: 'Plot 19, Blue Ridge Approach Road, Hinjewadi Phase 1',
      area: 'Hinjewadi',
      city: 'Pune',
      coordinates: { lat: 18.5913, lng: 73.7389 },
      nearbyLandmarks: ['Infosys Phase 1 (0.9 km)', 'Symbiosis Infotech Campus', 'Xion Mall'],
      houseRules: [
        'No curfew for working professionals',
        'Guests permitted with ID registration at reception',
        'Pets not allowed',
      ],
      contactPhone: '+91 9900112233',
      isAvailable: true,
      price: 11500,
      securityDeposit: 20000,
      pgDetails: {
        gender: 'Co-ed',
        roomTypes: [
          { type: 'Single', rent: 16500, availableBeds: 3 },
          { type: 'Double', rent: 11500, availableBeds: 6 },
        ],
        amenities: ['Wi-Fi', 'AC', 'Laundry', 'Power Backup'],
      },
    },
    {
      owner: pgOwner._id,
      listingType: 'pg',
      title: 'Scholar Residency PG',
      description:
        'Quiet, study-friendly PG in Mukherjee Nagar walking distance from top UPSC and SSC coaching centers. Includes spacious study desks, library room, 24/7 power backup, and wholesome vegetarian meals.',
      photos: [
        'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=80',
      ],
      address: 'B-24, Batra Cinema Road, Mukherjee Nagar',
      area: 'Mukherjee Nagar',
      city: 'Delhi',
      coordinates: { lat: 28.7068, lng: 77.2133 },
      nearbyLandmarks: ['Delhi University North Campus (1.4 km)', 'GTB Nagar Metro', 'Batra Cinema'],
      houseRules: [
        'Strict silence in study room',
        'No loud music after 9:30 PM',
        'Pure vegetarian kitchen only',
      ],
      contactPhone: '+91 9900112233',
      isAvailable: true,
      price: 6800,
      securityDeposit: 6800,
      pgDetails: {
        gender: 'Boys',
        roomTypes: [
          { type: 'Double', rent: 8500, availableBeds: 3 },
          { type: 'Triple', rent: 6800, availableBeds: 5 },
        ],
        amenities: ['Wi-Fi', 'Food Included', 'Power Backup'],
      },
    },
    {
      owner: pgOwner._id,
      listingType: 'pg',
      title: 'VidyaVihar Girls PG & Hostel',
      description:
        'Clean and affordable girls hostel in Kothrud just 5 minutes from MIT-WPU. Includes attached balconies, solar hot water, biometric entry, high-speed Wi-Fi, and nutritious Maharashtrian & North Indian meals.',
      photos: [
        'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
      ],
      address: '7, Paud Road, Rambaug Colony, Kothrud',
      area: 'Kothrud',
      city: 'Pune',
      coordinates: { lat: 18.5074, lng: 73.8077 },
      nearbyLandmarks: ['MIT-WPU Campus (0.5 km)', 'Vanaz Metro Station', 'Karve Statue'],
      houseRules: [
        'Biometric attendance at 10:00 PM',
        'No cooking inside bedrooms',
        'Parents allowed during visiting hours',
      ],
      contactPhone: '+91 9900112233',
      isAvailable: true,
      price: 7500,
      securityDeposit: 10000,
      pgDetails: {
        gender: 'Girls',
        roomTypes: [
          { type: 'Single', rent: 13000, availableBeds: 1 },
          { type: 'Double', rent: 9000, availableBeds: 4 },
          { type: 'Triple', rent: 7500, availableBeds: 4 },
        ],
        amenities: ['Wi-Fi', 'AC', 'Laundry', 'Food Included'],
      },
    },
    {
      owner: pgOwner._id,
      listingType: 'pg',
      title: 'CyberStay Co-Ed Premium PG',
      description:
        'Tech-enabled co-ed hostel in Madhapur near HITEC City metro. Equipped with AC rooms, housekeeping 6 days a week, laundry drop-off, EV scooter charging, and flexible monthly stays.',
      photos: [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80',
      ],
      address: 'Plot 88, Ayyappa Society, Madhapur',
      area: 'Madhapur',
      city: 'Hyderabad',
      coordinates: { lat: 17.4486, lng: 78.3908 },
      nearbyLandmarks: ['HITEC City Metro (0.7 km)', 'Mindspace IT Park', 'Durgam Cheruvu'],
      houseRules: [
        '24/7 keycard access',
        'Visitors require Aadhaar check-in',
        '15-day notice for deposit refund',
      ],
      contactPhone: '+91 9900112233',
      isAvailable: true,
      price: 9800,
      securityDeposit: 10000,
      pgDetails: {
        gender: 'Co-ed',
        roomTypes: [
          { type: 'Single', rent: 15000, availableBeds: 2 },
          { type: 'Double', rent: 9800, availableBeds: 6 },
        ],
        amenities: ['Wi-Fi', 'AC', 'Laundry', 'Power Backup'],
      },
    },
  ]);

  // 3. Create 6 Tiffin Services
  const tiffins = await Listing.create([
    {
      owner: tiffinOwner._id,
      listingType: 'tiffin',
      title: 'Maa Annapurna Homestyle Veg Tiffin',
      description:
        'Authentic home-cooked pure vegetarian meals prepared with cold-pressed oil, zero artificial colors, and fresh seasonal sabzis. Delivered hot in insulated steel/eco-packs across Koramangala and HSR.',
      photos: [
        'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
      ],
      address: '14, 6th Cross, Koramangala 5th Block',
      area: 'Koramangala',
      city: 'Bengaluru',
      coordinates: { lat: 12.9345, lng: 77.6192 },
      nearbyLandmarks: ['Christ University (1.0 km)', 'Jyoti Nivas College', 'Forum Mall'],
      houseRules: [
        'Pause or skip meals 4 hours before delivery slot',
        'Lunch delivered 12:30–1:30 PM, Dinner 7:30–8:30 PM',
        'Zero-plastic reusable steel dabba option available',
      ],
      contactPhone: '+91 9944556677',
      isAvailable: true,
      price: 3200,
      securityDeposit: 500,
      tiffinDetails: {
        mealTypes: ['Veg', 'Jain'],
        plans: [
          { name: 'Monthly', price: 3200, mealsPerDay: 2 },
          { name: 'Weekly', price: 900, mealsPerDay: 2 },
          { name: 'Trial', price: 120, mealsPerDay: 1 },
        ],
        deliveryMode: 'Delivery',
        pricePerMeal: 85,
        sampleMenu: [
          { day: 'Mon', lunch: 'Dal Tadka, Jeera Rice, Aloo Gobhi, 4 Phulkas, Curd', dinner: 'Palak Paneer, 4 Phulkas, Rice, Salad' },
          { day: 'Wed', lunch: 'Rajma Chawal, Mix Veg, 3 Phulkas, Boondi Raita', dinner: 'Chole, Pulao, 4 Phulkas, Gulab Jamun' },
          { day: 'Fri', lunch: 'Kadhi Pakora, Bhindi Fry, 4 Phulkas, Rice', dinner: 'Veg Biryani, Mirchi Salan, Raita' },
        ],
      },
    },
    {
      owner: tiffinOwner._id,
      listingType: 'tiffin',
      title: 'SpiceRoute Veg & Non-Veg Dabba',
      description:
        'Protein-packed balanced tiffins for techies and gym-goers in HSR Layout & Bellandur. Offers both homestyle vegetarian thalis and grilled/curry chicken & egg non-veg meal boxes.',
      photos: [
        'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=900&q=80',
      ],
      address: '91, 19th Main, Sector 2, HSR Layout',
      area: 'HSR Layout',
      city: 'Bengaluru',
      coordinates: { lat: 12.9102, lng: 77.6388 },
      nearbyLandmarks: ['HSR BDA Complex', 'NIFT Bengaluru', 'EcoSpace Bellandur'],
      houseRules: [
        'Choose Veg or Non-Veg days flexibly in app/WhatsApp',
        'Trial box available once per user',
        'Sunday special biryani lunch included in monthly plan',
      ],
      contactPhone: '+91 9944556677',
      isAvailable: true,
      price: 4200,
      securityDeposit: 0,
      tiffinDetails: {
        mealTypes: ['Veg', 'Non-Veg'],
        plans: [
          { name: 'Monthly', price: 4200, mealsPerDay: 2 },
          { name: 'Weekly', price: 1150, mealsPerDay: 2 },
          { name: 'Trial', price: 150, mealsPerDay: 1 },
        ],
        deliveryMode: 'Both',
        pricePerMeal: 110,
        sampleMenu: [
          { day: 'Tue', lunch: 'Homestyle Chicken Curry, 4 Phulkas, Rice, Salad', dinner: 'Egg Bhurji, Dal Fry, 4 Phulkas' },
          { day: 'Thu', lunch: 'Paneer Butter Masala, Dal, 4 Phulkas, Rice', dinner: 'Pepper Chicken Roast, Parotta / Phulka' },
          { day: 'Sun', lunch: 'Hyderabadi Chicken / Veg Dum Biryani + Raita', dinner: 'Light Khichdi & Papad' },
        ],
      },
    },
    {
      owner: tiffinOwner._id,
      listingType: 'tiffin',
      title: 'Sattvik Jain Rasoi',
      description:
        '100% pure Jain kitchen without onion, garlic, or root vegetables. Separate utensils, RO water cooking, and warm dine-in mess hall plus doorstep delivery near MIT-WPU and Kothrud.',
      photos: [
        'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80',
      ],
      address: '21, Ideal Colony, Paud Road, Kothrud',
      area: 'Kothrud',
      city: 'Pune',
      coordinates: { lat: 18.5101, lng: 73.8124 },
      nearbyLandmarks: ['MIT-WPU Campus (0.4 km)', 'Ideal Colony Metro', 'Bharati Vidyapeeth'],
      houseRules: [
        'Strictly No Onion / No Garlic kitchen',
        'Dine-in hours: 12:00–2:30 PM & 7:30–9:30 PM',
        'Unused meal credits roll over up to 4 days/month',
      ],
      contactPhone: '+91 9944556677',
      isAvailable: true,
      price: 3000,
      securityDeposit: 0,
      tiffinDetails: {
        mealTypes: ['Jain', 'Veg'],
        plans: [
          { name: 'Monthly', price: 3000, mealsPerDay: 2 },
          { name: 'Weekly', price: 850, mealsPerDay: 2 },
          { name: 'Trial', price: 100, mealsPerDay: 1 },
        ],
        deliveryMode: 'Both',
        pricePerMeal: 80,
        sampleMenu: [
          { day: 'Mon', lunch: 'Moong Dal, Bhindi Masala, 4 Ghee Rotis, Rice', dinner: 'Paneer Bhurji (Jain), Dal, 4 Rotis' },
          { day: 'Thu', lunch: 'Chana Masala, Tinda Sabzi, Rice, Chaas', dinner: 'Sev Tamatar (Jain), 4 Rotis, Khichdi' },
        ],
      },
    },
    {
      owner: tiffinOwner._id,
      listingType: 'tiffin',
      title: 'North Campus Ghar Ka Khana',
      description:
        'Student-budget North Indian thalis crafted specially for DU North Campus and Mukherjee Nagar aspirants. Unlimited rotis for dine-in and generous packed tiffins for hostel rooms.',
      photos: [
        'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=900&q=80',
      ],
      address: 'Shop 5, Hudson Lane, GTB Nagar',
      area: 'GTB Nagar',
      city: 'Delhi',
      coordinates: { lat: 28.6981, lng: 77.2066 },
      nearbyLandmarks: ['DU North Campus (0.6 km)', 'GTB Nagar Metro', 'Mukherjee Nagar'],
      houseRules: [
        'Student ID eligible for extra Sunday sweet dish',
        'Carry-home steel tiffin deposit ₹300 refundable',
      ],
      contactPhone: '+91 9944556677',
      isAvailable: true,
      price: 2600,
      securityDeposit: 300,
      tiffinDetails: {
        mealTypes: ['Veg'],
        plans: [
          { name: 'Monthly', price: 2600, mealsPerDay: 2 },
          { name: 'Weekly', price: 720, mealsPerDay: 2 },
          { name: 'Trial', price: 90, mealsPerDay: 1 },
        ],
        deliveryMode: 'Both',
        pricePerMeal: 70,
        sampleMenu: [
          { day: 'Mon', lunch: 'Arhar Dal, Aloo Matar, 5 Rotis, Rice', dinner: 'Shahi Paneer, Dal Makhani, 4 Rotis' },
          { day: 'Fri', lunch: 'Kadi Chawal, Aloo Jeera, 4 Rotis', dinner: 'Mix Veg, Dal Fry, 5 Rotis, Kheer' },
        ],
      },
    },
    {
      owner: tiffinOwner._id,
      listingType: 'tiffin',
      title: 'Pune TechPark Express Meals',
      description:
        'Fast lunchtime & dinner tiffins delivered directly to Hinjewadi Phase 1 & 2 offices and PGs. Hygienic cloud kitchen with FSSAI certification and calorie-labeled meal boxes.',
      photos: [
        'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?auto=format&fit=crop&w=900&q=80',
      ],
      address: 'Unit 12, Wakad-Hinjewadi Bridge Road, Hinjewadi',
      area: 'Hinjewadi',
      city: 'Pune',
      coordinates: { lat: 18.5955, lng: 73.7462 },
      nearbyLandmarks: ['Infosys Phase 1 (0.7 km)', 'Wipro Circle', 'Wakad Chowk'],
      houseRules: [
        'Office gate drop-off at 12:45 PM sharp',
        'Same-day meal cancellation accepted before 9:30 AM',
      ],
      contactPhone: '+91 9944556677',
      isAvailable: true,
      price: 3800,
      securityDeposit: 0,
      tiffinDetails: {
        mealTypes: ['Veg', 'Non-Veg'],
        plans: [
          { name: 'Monthly', price: 3800, mealsPerDay: 2 },
          { name: 'Weekly', price: 1050, mealsPerDay: 2 },
          { name: 'Trial', price: 140, mealsPerDay: 1 },
        ],
        deliveryMode: 'Delivery',
        pricePerMeal: 105,
        sampleMenu: [
          { day: 'Tue', lunch: 'Matar Paneer, Dal Tadka, 3 Chapati, Brown Rice', dinner: 'Chicken Masala / Soya Masala, 3 Chapati' },
          { day: 'Thu', lunch: 'Pithla Bhakri / Roti, Thecha, Dal Rice', dinner: 'Veg Pulao, Paneer Tikka Curry, Raita' },
        ],
      },
    },
    {
      owner: tiffinOwner._id,
      listingType: 'tiffin',
      title: 'Deccan Spice Andhra Mess & Tiffin',
      description:
        'Authentic Andhra & Telangana home-style meals with pappu, sambar, gongura pickle, and optional spicy chicken/egg fry. Available for both dine-in mess and PG delivery in Madhapur.',
      photos: [
        'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1517244683847-7456b63c5969?auto=format&fit=crop&w=900&q=80',
      ],
      address: 'Plot 33, 100 Feet Road, Madhapur',
      area: 'Madhapur',
      city: 'Hyderabad',
      coordinates: { lat: 17.4449, lng: 78.3872 },
      nearbyLandmarks: ['HITEC City Metro (0.5 km)', 'Cyber Towers', 'Madhapur Police Station'],
      houseRules: [
        'Dine-in unlimited rice & curry',
        'Non-Veg served Wednesday, Friday & Sunday',
      ],
      contactPhone: '+91 9944556677',
      isAvailable: true,
      price: 3500,
      securityDeposit: 0,
      tiffinDetails: {
        mealTypes: ['Veg', 'Non-Veg'],
        plans: [
          { name: 'Monthly', price: 3500, mealsPerDay: 2 },
          { name: 'Weekly', price: 950, mealsPerDay: 2 },
          { name: 'Trial', price: 130, mealsPerDay: 1 },
        ],
        deliveryMode: 'Dine-in',
        pricePerMeal: 95,
        sampleMenu: [
          { day: 'Wed', lunch: 'Tomato Pappu, Andhra Chicken Fry, Sambar, Rice, Curd', dinner: 'Chapati, Aloo Kurma, Rasam Rice' },
          { day: 'Sat', lunch: 'Gutti Vankaya, Mudda Pappu, Avakaya, Rice', dinner: 'Idli / Dosa Combo or Phulka Meal' },
        ],
      },
    },
  ]);

  const [greenLeaf, sereneNest, urbanHive, scholarPg, vidyaVihar, cyberStay] = pgs;
  const [annapurna, spiceRoute, sattvikJain, northCampus, puneTech, deccanSpice] = tiffins;

  // Mark verified stays/subscriptions on sample student users
  await User.findByIdAndUpdate(aarav._id, {
    bookmarks: [greenLeaf._id, annapurna._id],
    verifiedListings: [greenLeaf._id, annapurna._id, spiceRoute._id],
  });
  await User.findByIdAndUpdate(priya._id, {
    bookmarks: [sereneNest._id, vidyaVihar._id, sattvikJain._id],
    verifiedListings: [sereneNest._id, vidyaVihar._id, sattvikJain._id],
  });
  await User.findByIdAndUpdate(rohan._id, {
    bookmarks: [scholarPg._id, northCampus._id],
    verifiedListings: [scholarPg._id, northCampus._id],
  });

  // 4. Create Sample Inquiries (including verified & pending)
  await Inquiry.create([
    {
      listing: greenLeaf._id,
      user: aarav._id,
      owner: pgOwner._id,
      inquiryType: 'visit',
      preferredDate: new Date(Date.now() - 10 * 86400000),
      preferredRoomOrPlan: 'Double Sharing',
      contactPhone: aarav.phone,
      message: 'Looking for a double sharing AC room from 1st of next month near Christ University.',
      status: 'completed',
      stayVerified: true,
      bookingReference: 'GLPG-2026-104',
      ownerNote: 'Moved into Room 204. Rent receipt verified.',
    },
    {
      listing: annapurna._id,
      user: aarav._id,
      owner: tiffinOwner._id,
      inquiryType: 'trial',
      preferredDate: new Date(Date.now() - 7 * 86400000),
      preferredRoomOrPlan: 'Monthly (2 meals/day)',
      contactPhone: aarav.phone,
      message: 'Interested in trying lunch and dinner tiffin at Koramangala 4th Block.',
      status: 'completed',
      stayVerified: true,
      bookingReference: 'ANN-SUB-882',
      ownerNote: 'Active monthly subscriber since Nov.',
    },
    {
      listing: sereneNest._id,
      user: priya._id,
      owner: pgOwner._id,
      inquiryType: 'visit',
      preferredDate: new Date(Date.now() + 2 * 86400000),
      preferredRoomOrPlan: 'Single Room',
      contactPhone: priya.phone,
      message: 'Would like to inspect a single room this weekend.',
      status: 'scheduled',
      stayVerified: false,
      ownerNote: 'Visit scheduled Saturday 11 AM.',
    },
    {
      listing: puneTech._id,
      user: priya._id,
      owner: tiffinOwner._id,
      inquiryType: 'trial',
      preferredDate: new Date(Date.now() + 1 * 86400000),
      preferredRoomOrPlan: 'Trial Lunch Box',
      contactPhone: priya.phone,
      message: 'Requesting a veg trial lunch delivery near Infosys Phase 1 gate.',
      status: 'pending',
      stayVerified: false,
    },
  ]);

  // 5. Create Realistic Verified & Unverified/Pending Reviews
  await Review.create([
    {
      listing: greenLeaf._id,
      user: aarav._id,
      listingType: 'pg',
      ratings: { cleanliness: 5, foodQuality: 4, safety: 5, ownerBehavior: 5, valueForMoney: 4 },
      overallRating: 4.6,
      title: 'Clean rooms, fast Wi-Fi & genuinely helpful owner',
      comment:
        'Stayed here for 8 months during my final year. Housekeeping cleans the room every morning, Wi-Fi never dropped during online interviews, and Rajesh uncle resolves maintenance issues the same day.',
      photos: [
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80',
      ],
      verificationStatus: 'verified',
      verificationProof: { bookingId: 'GLPG-2026-104', submittedAt: new Date(Date.now() - 8 * 86400000) },
      verifiedBy: pgOwner._id,
      verifiedAt: new Date(Date.now() - 8 * 86400000),
      helpfulVotes: [priya._id, rohan._id],
      helpfulCount: 2,
    },
    {
      listing: greenLeaf._id,
      user: rohan._id,
      listingType: 'pg',
      ratings: { cleanliness: 4, foodQuality: 4, safety: 5, ownerBehavior: 4, valueForMoney: 4 },
      overallRating: 4.2,
      title: 'Visited and stayed during internship',
      comment:
        'Good location near Koramangala 4th block. Food is decent and non-oily. Upload pending for my receipt.',
      verificationStatus: 'pending',
      verificationProof: {
        bookingId: 'RCPT-4491',
        receiptUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=500&q=80',
        submittedAt: new Date(Date.now() - 1 * 86400000),
      },
      helpfulVotes: [aarav._id],
      helpfulCount: 1,
    },
    {
      listing: sereneNest._id,
      user: priya._id,
      listingType: 'pg',
      ratings: { cleanliness: 5, foodQuality: 5, safety: 5, ownerBehavior: 5, valueForMoney: 4 },
      overallRating: 4.8,
      title: 'Very safe and peaceful girls hostel in HSR',
      comment:
        'The warden is super supportive and biometric gate gives peace of mind to parents. Washing machines work properly and Sunday paneer is delicious.',
      photos: [
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80',
      ],
      verificationStatus: 'verified',
      verificationProof: { bookingId: 'SNH-9021', submittedAt: new Date(Date.now() - 15 * 86400000) },
      verifiedBy: pgOwner._id,
      verifiedAt: new Date(Date.now() - 14 * 86400000),
      helpfulVotes: [aarav._id, rohan._id],
      helpfulCount: 2,
    },
    {
      listing: urbanHive._id,
      user: aarav._id,
      listingType: 'pg',
      ratings: { cleanliness: 5, foodQuality: 3, safety: 5, ownerBehavior: 4, valueForMoney: 4 },
      overallRating: 4.2,
      title: 'Great coworking lounge for remote days',
      comment:
        'Visited a friend here for a week. Studio rooms are spacious and modern; food is outsourced so you may want a separate tiffin.',
      verificationStatus: 'unverified',
      helpfulVotes: [],
      helpfulCount: 0,
    },
    {
      listing: scholarPg._id,
      user: rohan._id,
      listingType: 'pg',
      ratings: { cleanliness: 4, foodQuality: 4, safety: 4, ownerBehavior: 5, valueForMoney: 5 },
      overallRating: 4.4,
      title: 'Best budget PG for UPSC & DU aspirants',
      comment:
        'Quiet environment, proper study table and chair in every room, and zero power cuts during peak Delhi summer.',
      verificationStatus: 'verified',
      verificationProof: { bookingId: 'SCH-2219', submittedAt: new Date(Date.now() - 20 * 86400000) },
      verifiedBy: pgOwner._id,
      verifiedAt: new Date(Date.now() - 19 * 86400000),
      helpfulVotes: [aarav._id],
      helpfulCount: 1,
    },
    {
      listing: vidyaVihar._id,
      user: priya._id,
      listingType: 'pg',
      ratings: { cleanliness: 5, foodQuality: 4, safety: 5, ownerBehavior: 4, valueForMoney: 5 },
      overallRating: 4.6,
      title: 'Walking distance to MIT-WPU with airy rooms',
      comment:
        'Saves 40 minutes of commute every day. Hot water is available in the morning and rooms have good cross ventilation.',
      verificationStatus: 'verified',
      verificationProof: { bookingId: 'VVH-1102', submittedAt: new Date(Date.now() - 12 * 86400000) },
      verifiedBy: pgOwner._id,
      verifiedAt: new Date(Date.now() - 12 * 86400000),
      helpfulVotes: [],
      helpfulCount: 0,
    },
    {
      listing: cyberStay._id,
      user: rohan._id,
      listingType: 'pg',
      ratings: { cleanliness: 4, foodQuality: 4, safety: 5, ownerBehavior: 4, valueForMoney: 4 },
      overallRating: 4.2,
      title: 'Convenient Madhapur stay near metro',
      comment:
        'Keycard access is smooth and housekeeping comes regularly. Waiting for owner to approve my invoice.',
      verificationStatus: 'pending',
      verificationProof: { bookingId: 'CSH-772', submittedAt: new Date() },
      helpfulVotes: [],
      helpfulCount: 0,
    },
    {
      listing: annapurna._id,
      user: aarav._id,
      listingType: 'tiffin',
      ratings: { cleanliness: 5, foodQuality: 5, safety: 5, ownerBehavior: 5, valueForMoney: 5 },
      overallRating: 5.0,
      title: 'Tastes just like home, zero excessive oil',
      comment:
        'Been subscribed for 4 months now. Rotis stay soft in the insulated dabba, dal is thick and flavorful, and skipping meals on weekends is effortless.',
      photos: [
        'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
      ],
      verificationStatus: 'verified',
      verificationProof: { bookingId: 'ANN-SUB-882', submittedAt: new Date(Date.now() - 6 * 86400000) },
      verifiedBy: tiffinOwner._id,
      verifiedAt: new Date(Date.now() - 6 * 86400000),
      helpfulVotes: [priya._id, rohan._id],
      helpfulCount: 2,
    },
    {
      listing: annapurna._id,
      user: priya._id,
      listingType: 'tiffin',
      ratings: { cleanliness: 5, foodQuality: 5, safety: 5, ownerBehavior: 4, valueForMoney: 4 },
      overallRating: 4.6,
      title: 'Punctual delivery and great sabzi variety',
      comment:
        'Tried their weekly plan during my Bengaluru bootcamp. Never repeated the same sabzi twice in a week!',
      verificationStatus: 'unverified',
      helpfulVotes: [aarav._id],
      helpfulCount: 1,
    },
    {
      listing: spiceRoute._id,
      user: aarav._id,
      listingType: 'tiffin',
      ratings: { cleanliness: 4, foodQuality: 5, safety: 5, ownerBehavior: 4, valueForMoney: 4 },
      overallRating: 4.4,
      title: 'Solid protein portions for gym-goers',
      comment:
        'Chicken curry portions are generous and not overly spicy. Sunday biryani is a nice bonus.',
      verificationStatus: 'verified',
      verificationProof: { bookingId: 'SPR-309', submittedAt: new Date(Date.now() - 10 * 86400000) },
      verifiedBy: tiffinOwner._id,
      verifiedAt: new Date(Date.now() - 9 * 86400000),
      helpfulVotes: [rohan._id],
      helpfulCount: 1,
    },
    {
      listing: sattvikJain._id,
      user: priya._id,
      listingType: 'tiffin',
      ratings: { cleanliness: 5, foodQuality: 5, safety: 5, ownerBehavior: 5, valueForMoney: 5 },
      overallRating: 5.0,
      title: 'Trustworthy pure Jain kitchen',
      comment:
        'They genuinely follow Jain preparation standards and use fresh ghee on rotis. Dining hall is spotless.',
      verificationStatus: 'verified',
      verificationProof: { bookingId: 'SJR-514', submittedAt: new Date(Date.now() - 11 * 86400000) },
      verifiedBy: tiffinOwner._id,
      verifiedAt: new Date(Date.now() - 11 * 86400000),
      helpfulVotes: [aarav._id],
      helpfulCount: 1,
    },
    {
      listing: northCampus._id,
      user: rohan._id,
      listingType: 'tiffin',
      ratings: { cleanliness: 4, foodQuality: 4, safety: 4, ownerBehavior: 5, valueForMoney: 5 },
      overallRating: 4.4,
      title: 'Unbeatable price for DU students',
      comment:
        'At ₹2,600/month for two full meals, nothing in Hudson Lane beats the quantity and warmth of the staff.',
      verificationStatus: 'verified',
      verificationProof: { bookingId: 'NCG-188', submittedAt: new Date(Date.now() - 5 * 86400000) },
      verifiedBy: tiffinOwner._id,
      verifiedAt: new Date(Date.now() - 5 * 86400000),
      helpfulVotes: [],
      helpfulCount: 0,
    },
    {
      listing: puneTech._id,
      user: priya._id,
      listingType: 'tiffin',
      ratings: { cleanliness: 5, foodQuality: 4, safety: 5, ownerBehavior: 4, valueForMoney: 4 },
      overallRating: 4.4,
      title: 'Never misses 12:45 PM office lunch slot',
      comment:
        'Leak-proof packaging and clear calorie counts. Submitted my monthly payment screenshot for verification.',
      verificationStatus: 'pending',
      verificationProof: { bookingId: 'PTP-804', submittedAt: new Date() },
      helpfulVotes: [],
      helpfulCount: 0,
    },
    {
      listing: deccanSpice._id,
      user: aarav._id,
      listingType: 'tiffin',
      ratings: { cleanliness: 4, foodQuality: 5, safety: 4, ownerBehavior: 4, valueForMoney: 5 },
      overallRating: 4.4,
      title: 'Authentic Andhra pappu & gongura',
      comment:
        'Visited Madhapur for a month and ate dinner here regularly. Unlimited rice & sambar is super filling.',
      verificationStatus: 'unverified',
      helpfulVotes: [],
      helpfulCount: 0,
    },
  ]);

  // Recalculate rating stats for every listing
  const allListings = [...pgs, ...tiffins];
  await Promise.all(allListings.map((l) => recalculateListingRatings(l._id)));

  // 6. Seed sample notifications
  await Notification.create([
    {
      user: aarav._id,
      type: 'stay_verified',
      title: 'Stay Verified at GreenLeaf Executive Boys PG',
      message:
        'Owner verified your stay (Ref: GLPG-2026-104). Your review now displays a Verified Resident badge.',
      link: `/listings/${greenLeaf._id}`,
      isRead: false,
    },
    {
      user: aarav._id,
      type: 'review_verified',
      title: 'Review Verified!',
      message:
        'Your review for Maa Annapurna Homestyle Veg Tiffin is now marked with a Verified Subscriber badge.',
      link: `/listings/${annapurna._id}`,
      isRead: true,
    },
    {
      user: priya._id,
      type: 'inquiry_accepted',
      title: 'Visit Scheduled: Serene Nest Girls Hostel',
      message:
        'Your visit request for Serene Nest Girls Hostel is scheduled. Provider note: Visit scheduled Saturday 11 AM.',
      link: '/dashboard',
      isRead: false,
    },
    {
      user: pgOwner._id,
      type: 'new_inquiry',
      title: 'New Visit Request',
      message: 'Priya Nair requested a visit for Serene Nest Girls Hostel.',
      link: '/owner-dashboard',
      isRead: false,
    },
  ]);

  console.log(
    `Seeded ${users.length} users, ${pgs.length} PGs, ${tiffins.length} Tiffins, 14 reviews, and 4 notifications!`
  );
  await mongoose.connection.close();
  process.exit(0);
};

seedData().catch((err) => {
  console.error('Seed Error:', err);
  process.exit(1);
});
