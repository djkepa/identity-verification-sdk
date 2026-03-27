export const RENTAL_DURATION_OPTIONS = [1, 2, 3, 5, 7, 14, 30] as const;

export interface Drone {
  id: string;
  name: string;
  description: string;
  pricePerDay: number;
  category: 'filming' | 'cargo';
  brand: string;
  images: string[];
  specs: {
    maxSpeed: string;
    range: string;
    weight: string;
    flightTime: string;
    payload?: string;
    camera?: string;
  };
  rating: number;
  reviews: number;
  availability: 'available' | 'rented';
}

export const drones: Drone[] = [
  {
    id: 'dji-air-3',
    name: 'DJI Air 3',
    brand: 'DJI',
    description:
      'Advanced dual-camera drone with 4K HDR video, 46-minute flight time, and omnidirectional obstacle sensing.',
    pricePerDay: 89,
    category: 'filming',
    images: [
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/3260a400cc7983cb919f3678875bbaac@ultra.jpg',
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/f837131db8e33b7229d08b425cda0093@ultra.jpg',
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/d5c8b727a5a5240ceea8d9194a408c4e@ultra.jpg',
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/3dfa7dd465288fb9d5cb04d3894b3547@ultra.jpg',
    ],
    specs: {
      maxSpeed: '75 km/h',
      range: '20 km',
      weight: '720 g',
      flightTime: '46 min',
      camera: '4K HDR Dual Camera',
    },
    rating: 4.8,
    reviews: 214,
    availability: 'available',
  },

  {
    id: 'dji-mavic-3-pro',
    name: 'DJI Mavic 3 Pro',
    brand: 'DJI',
    description:
      'Flagship drone with triple-camera system including Hasselblad sensor and 5.1K video support.',
    pricePerDay: 149,
    category: 'filming',
    images: [
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/05dcf9d62bffe45e38f82391e9a9e012@ultra.jpg',
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/a73cb58ff813f58113514e22221ba428@ultra.jpg',
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/11053cf9abb202575e1e86edb22126fd@ultra.jpg',
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/8326489362003949f8b5a249087a5110@ultra.jpg',
    ],
    specs: {
      maxSpeed: '68 km/h',
      range: '15 km',
      weight: '958 g',
      flightTime: '43 min',
      camera: '5.1K Hasselblad',
    },
    rating: 4.9,
    reviews: 180,
    availability: 'available',
  },
  {
    id: 'dji-inspire-3',
    name: 'DJI Inspire 3',
    brand: 'DJI',
    description:
      'Professional cinematography drone with full-frame 8K RAW recording and RTK precision.',
    pricePerDay: 299,
    category: 'filming',
    images: [
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/191bdc84c5e8b1dfbf017d48a64c00bd@ultra.jpg',
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/f93a09f41f2c1501e0ee1d058ebe9d08@ultra.jpg',
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/d30064b712ab8823b4065058f6fb7f70@ultra.jpg',
      'https://se-cdn.djiits.com/tpc/uploads/carousel/image/2d80d27914d827c55cbe39d1d412ef80@ultra.jpg',
    ],
    specs: {
      maxSpeed: '94 km/h',
      range: '15 km',
      weight: '4 kg',
      flightTime: '28 min',
      camera: '8K RAW Full Frame',
    },
    rating: 5.0,
    reviews: 92,
    availability: 'available',
  },
  {
    id: 'dji-flycart-30',
    name: 'DJI FlyCart 30',
    brand: 'DJI',
    description: 'Heavy-duty cargo drone designed for industrial logistics and delivery.',
    pricePerDay: 399,
    category: 'cargo',
    images: [
      'https://327f5056.delivery.rocketcdn.me/wp-content/uploads/2024/03/GH_Flycart_30_3.jpg',
      'https://327f5056.delivery.rocketcdn.me/wp-content/uploads/2024/03/GH_Flycart_30_2.jpg',
      'https://327f5056.delivery.rocketcdn.me/wp-content/uploads/2024/03/GH_Flycart_30_.jpg',
      'https://327f5056.delivery.rocketcdn.me/wp-content/uploads/2024/03/GH_Flycart_30_5.jpg',
    ],
    specs: {
      maxSpeed: '72 km/h',
      range: '28 km',
      weight: '65 kg',
      flightTime: '28 min',
      payload: '30 kg',
    },
    rating: 4.7,
    reviews: 61,
    availability: 'available',
  },

  {
    id: 'wingtraone-gen2',
    name: 'WingtraOne GEN II',
    brand: 'Wingtra',
    description: 'High-end VTOL drone designed for mapping, surveying, and industrial missions.',
    pricePerDay: 399,
    category: 'cargo',
    images: [
      'https://e38surveysolutions.com/cdn/shop/files/2023-wingtra-drone-standing-angle-right.png?v=1729601810&width=1206',
      'https://e38surveysolutions.com/cdn/shop/files/2023-wingtra-drone-standing-front-belly-light-RGB61.png?v=1729601965&width=1206',
      'https://e38surveysolutions.com/cdn/shop/files/2021-wingtra-fliying-belly-totheright-light.png?v=1729602160&width=1206',
      'https://e38surveysolutions.com/cdn/shop/files/2021-wingtra-flying-from-behind.png?v=1729602173&width=1206',
    ],
    specs: {
      maxSpeed: '72 km/h',
      range: '55 km',
      weight: '3.7 kg',
      flightTime: '59 min',
      payload: '1 kg',
    },
    rating: 4.8,
    reviews: 47,
    availability: 'available',
  },

  {
    id: 'dji-agras-t40',
    name: 'DJI Agras T40',
    brand: 'DJI',
    description:
      'Industrial agricultural drone with high payload capacity and autonomous spraying system.',
    pricePerDay: 349,
    category: 'cargo',
    images: [
      'https://www.dronenerds.com/cdn/shop/files/AgrasT40-Top.png?v=1703084518&width=1200',
      'https://www.dronenerds.com/cdn/shop/products/maint40_1.png?v=1703084518&width=1200',
      'https://www.dronenerds.com/cdn/shop/products/t401.jpg?v=1703084518&width=1200',
      'https://www.dronenerds.com/cdn/shop/products/t403.jpg?v=1703084518&width=1200',
    ],
    specs: {
      maxSpeed: '36 km/h',
      range: '2 km',
      weight: '50 kg',
      flightTime: '18 min',
      payload: '40 kg',
    },
    rating: 4.6,
    reviews: 39,
    availability: 'available',
  },
];
