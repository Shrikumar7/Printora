/* ==========================================================================
   Printora - Custom Photo Framing Studio Application Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ----------------------------------------------------
  // 1. Application State & Databases
  // ----------------------------------------------------

  const state = {
    // Current Customizer Frame Configuration
    config: {
      size: '12x12',
      width: 12,
      height: 12,
      basePrice: 1600,
      
      frameStyle: 'walnut',
      frameName: 'Classic Walnut',
      framePrice: 750,
      frameBasePrice: 750,
      frameThickness: 'medium', // thin (10mm), medium (20mm), thick (32mm)
      frameTexture: 'smooth',   // smooth, rustic, matte, glossy

      orientation: 'portrait',  // portrait, landscape, square

      borderStyle: 'none',      // none, white, black, cream, custom
      borderColor: '#ffffff',
      borderWidth: 0.25,

      matMountType: 'white',    // white, black, custom, none
      matWidth: 1.5,
      matColor: 'white',
      matColorName: 'Pure White',
      matColorCustom: '#D8E3D3', // custom picker color

      glassType: 'standard',    // standard, premium, glare-free, uv
      glassPrice: 0,
      
      imageSrc: '/static/assets/sample_art_1.png',
      imageType: 'image',       // 'image' or 'svg'
      
      // Image position transformations inside preview window
      cropX: 0,
      cropY: 0,
      cropScale: 1.0,
      cropRotation: 0,          // 0, 90, 180, 270 degrees
      
      // Image adjustment filters
      filterBrightness: 100,    // 50% to 150%
      filterContrast: 100,      // 50% to 150%
      filterSaturation: 100,    // 0% to 200%
      
      totalPrice: 2350
    },

    // Alternative comparison config (Frame B)
    compareConfig: null,

    // Active pricing parameters adjustable in Admin Dashboard
    pricingRates: {
      multiplier: 1.0,          // Surge pricing multiplier
      sizes: {
        'A5': 800,
        'A4': 1100,
        'A3': 1700,
        '8x10': 1200,
        '12x12': 1600,
        '12x18': 2100,
        '16x20': 2900,
        '18x24': 3400,
        '24x36': 4500
      },
      frames: {
        'walnut': 750,
        'oak': 650,
        'birch': 550,
        'rustic': 800,
        'metal-black': 500,
        'metal-white': 500,
        'metal-gold': 700,
        'metal-silver': 600,
        'acrylic': 900
      }
    },

    cart: [],
    wishlist: [],               // Saved frame configurations
    orders: [],                 // Tracked order statuses

    activeSection: 'home',      // 'home', 'shop', 'studio', 'compare', 'account', 'admin'
    activeTab: 'studio',        // 'studio', 'room', 'compare' (studio panel modes)
    selectedRoom: 'living',     // 'living', 'bedroom', 'office', 'hallway'
    isDraggingPhoto: false,
    dragStart: { x: 0, y: 0 }
  };

  // Curated presets definitions
  const presets = {
    nordic: {
      size: '12x12',
      width: 12,
      height: 12,
      frameStyle: 'walnut',
      frameName: 'Classic Walnut',
      frameThickness: 'medium',
      frameTexture: 'smooth',
      orientation: 'square',
      borderStyle: 'none',
      matMountType: 'white',
      matWidth: 2.0,
      matColor: 'cream',
      matColorName: 'Warm Cream',
      glassType: 'standard',
      imageSrc: '/static/assets/sample_art_1.png',
      imageType: 'image'
    },
    antique: {
      size: 'A3',
      width: 11,
      height: 16,
      frameStyle: 'vintage-gold',
      frameName: 'Gilded Gold',
      frameThickness: 'thick',
      frameTexture: 'rustic',
      orientation: 'portrait',
      borderStyle: 'cream',
      borderWidth: 0.35,
      matMountType: 'custom',
      matWidth: 1.5,
      matColor: 'sand',
      matColorName: 'Linen Sand',
      glassType: 'glare-free',
      imageSrc: 'abstract',
      imageType: 'svg'
    },
    modernist: {
      size: '12x18',
      width: 12,
      height: 18,
      frameStyle: 'metal-black',
      frameName: 'Matte Black Metal',
      frameThickness: 'thin',
      frameTexture: 'matte',
      orientation: 'portrait',
      borderStyle: 'none',
      matMountType: 'black',
      matWidth: 1.0,
      matColor: 'charcoal',
      matColorName: 'Charcoal Black',
      glassType: 'standard',
      imageSrc: 'portrait',
      imageType: 'svg'
    }
  };

  // ----------------------------------------------------
  // 1.5. Artist Collection Databases & Vectors
  // ----------------------------------------------------
  const artists = {
    'art_1': {
      id: 'art_1',
      name: 'Aarav Dev',
      bio: 'Capturing the mist and textures of the Himalayan valleys using hand-ground natural watercolors on cold-press paper.',
      style: 'watercolor',
      avatar: 'AD',
      signatureSvg: `<svg viewBox="0 0 100 40" fill="none" stroke="%233A506B" stroke-width="2" style="width: 100%; height: 100%;"><path d="M10,25 C20,10 25,35 35,20 C45,5 50,30 65,15 C75,5 80,30 90,20" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    'art_2': {
      id: 'art_2',
      name: 'Ananya Sen',
      bio: 'Exploring warm terracotta shapes, botanical line illustrations, and minimal textures that bring comfort into modern interior walls.',
      style: 'illustration',
      avatar: 'AS',
      signatureSvg: `<svg viewBox="0 0 100 40" fill="none" stroke="%236B2D5C" stroke-width="2" style="width: 100%; height: 100%;"><path d="M10,20 C25,5 30,35 45,15 C55,0 65,30 75,10 C85,0 90,25 95,15" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    'art_3': {
      id: 'art_3',
      name: 'Vihaan Mehta',
      bio: 'Recreating structural details, depth, and raw textures using graphite shading and fine-line drafting technical pens.',
      style: 'sketch',
      avatar: 'VM',
      signatureSvg: `<svg viewBox="0 0 100 40" fill="none" stroke="%232B2D42" stroke-width="2" style="width: 100%; height: 100%;"><path d="M15,15 C20,25 25,35 35,15 C45,-5 50,30 60,10 C70,-10 75,25 85,15 C90,10 95,20 98,15" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    }
  };

  const artistProducts = [
    {
      id: 'art_prod_1',
      title: "Mist Over Mussoorie",
      artistId: 'art_1',
      price: 2800,
      style: 'watercolor',
      category: 'landscape',
      medium: 'Watercolor & Ink on Paper',
      year: '2026',
      orientation: 'landscape',
      inspiration: 'The early morning fog rolling through the tall pine trees of Mussoorie valley.',
      imageType: 'svg',
      imageSrc: 'watercolor_mist',
      defaultConfig: { size: 'A3', frameStyle: 'walnut' }
    },
    {
      id: 'art_prod_2',
      title: "Terracotta Palm Shadows",
      artistId: 'art_2',
      price: 2400,
      style: 'illustration',
      category: 'minimalist',
      medium: 'Digital Giclée Illustration',
      year: '2025',
      orientation: 'portrait',
      inspiration: 'Combining warm earth tones with organic shadows cast by a tropical palm branch.',
      imageType: 'svg',
      imageSrc: 'terracotta_palm',
      defaultConfig: { size: 'A4', frameStyle: 'metal-gold' }
    },
    {
      id: 'art_prod_3',
      title: "Colaba Heritage Foyer",
      artistId: 'art_3',
      price: 3200,
      style: 'sketch',
      category: 'sketch-port',
      medium: 'Fine-Line technical ink & Charcoal',
      year: '2026',
      orientation: 'portrait',
      inspiration: 'Detailing the arched gateway arches of heritage buildings in South Mumbai.',
      imageType: 'svg',
      imageSrc: 'colaba_foyer',
      defaultConfig: { size: '12x18', frameStyle: 'walnut' }
    },
    {
      id: 'art_prod_4',
      title: "Vembanad Lake Sunset",
      artistId: 'art_1',
      price: 2900,
      style: 'watercolor',
      category: 'landscape',
      medium: 'Watercolor & Ink Wash',
      year: '2026',
      orientation: 'landscape',
      inspiration: 'A golden twilight reflecting off the tranquil backwaters of Kumarakom.',
      imageType: 'svg',
      imageSrc: 'lake_sunset',
      defaultConfig: { size: 'A3', frameStyle: 'oak' }
    },
    {
      id: 'art_prod_5',
      title: "Sage Botanical Study",
      artistId: 'art_2',
      price: 2300,
      style: 'illustration',
      category: 'minimalist',
      medium: 'Digital Botanical Print',
      year: '2026',
      orientation: 'portrait',
      inspiration: 'Restoring calm using minimalist eucalyptus lines on textured sage backdrops.',
      imageType: 'svg',
      imageSrc: 'sage_botanical',
      defaultConfig: { size: 'A4', frameStyle: 'birch' }
    },
    {
      id: 'art_prod_6',
      title: "Gateway Arch Silhouette",
      artistId: 'art_3',
      price: 3500,
      style: 'sketch',
      category: 'sketch-port',
      medium: 'Graphite pencil shading',
      year: '2025',
      orientation: 'square',
      inspiration: 'A high-contrast study of scale, shadows, and arches on the Arabian Sea front.',
      imageType: 'svg',
      imageSrc: 'gateway_arch',
      defaultConfig: { size: '12x12', frameStyle: 'metal-black' }
    }
  ];

  function getArtistSvgContent(src) {
    if (src === 'watercolor_mist') {
      return `
        <svg viewBox="0 0 120 80" width="100%" height="100%" style="background:#FAF8F5;">
          <rect width="100%" height="100%" fill="#FAF8F5"/>
          <path d="M-10,60 Q30,30 70,55 T130,50 L130,80 L-10,80 Z" fill="#DCE7EE" opacity="0.6"/>
          <path d="M-10,45 Q40,25 80,40 T130,35 L130,80 L-10,80 Z" fill="#B0C4DE" opacity="0.4"/>
          <path d="M-10,35 Q20,10 60,30 T130,25 L130,80 L-10,80 Z" fill="#D8E3D3" opacity="0.3"/>
          <circle cx="90" cy="20" r="8" fill="#F4E6C3" opacity="0.5"/>
        </svg>
      `;
    } else if (src === 'terracotta_palm') {
      return `
        <svg viewBox="0 0 80 120" width="100%" height="100%" style="background:#FAF9F6;">
          <rect width="100%" height="100%" fill="#FAF9F6"/>
          <circle cx="40" cy="50" r="30" fill="#c28269" opacity="0.75"/>
          <path d="M40,20 C35,30 35,70 40,100" stroke="#333333" stroke-width="1.5"/>
          <path d="M40,30 C15,25 15,35 40,40" fill="none" stroke="#333333" stroke-width="1"/>
          <path d="M40,45 C15,40 15,50 40,55" fill="none" stroke="#333333" stroke-width="1"/>
          <path d="M40,60 C15,55 15,65 40,70" fill="none" stroke="#333333" stroke-width="1"/>
          <path d="M40,35 C65,30 65,40 40,45" fill="none" stroke="#333333" stroke-width="1"/>
          <path d="M40,50 C65,45 65,55 40,60" fill="none" stroke="#333333" stroke-width="1"/>
          <path d="M40,65 C65,60 65,70 40,75" fill="none" stroke="#333333" stroke-width="1"/>
        </svg>
      `;
    } else if (src === 'colaba_foyer') {
      return `
        <svg viewBox="0 0 80 120" width="100%" height="100%" style="background:#EFE7DD;">
          <rect width="100%" height="100%" fill="#EFE7DD"/>
          <path d="M15,100 L15,40 Q40,15 65,40 L65,100" fill="none" stroke="#5C524B" stroke-width="2"/>
          <path d="M25,100 L25,50 Q40,30 55,50 L55,100" fill="none" stroke="#5C524B" stroke-width="1"/>
          <line x1="10" y1="100" x2="70" y2="100" stroke="#5C524B" stroke-width="3"/>
          <line x1="20" y1="40" x2="60" y2="40" stroke="#5C524B" stroke-width="1"/>
          <line x1="15" y1="90" x2="25" y2="85" stroke="#7D7065" stroke-width="0.5"/>
          <line x1="15" y1="80" x2="25" y2="75" stroke="#7D7065" stroke-width="0.5"/>
          <line x1="15" y1="70" x2="25" y2="65" stroke="#7D7065" stroke-width="0.5"/>
        </svg>
      `;
    } else if (src === 'lake_sunset') {
      return `
        <svg viewBox="0 0 120 80" width="100%" height="100%" style="background:#FAF5EF;">
          <rect width="100%" height="100%" fill="#FAF5EF"/>
          <circle cx="60" cy="50" r="25" fill="#E76F51" opacity="0.8"/>
          <path d="M-10,50 L130,50" stroke="#264653" stroke-width="2"/>
          <ellipse cx="60" cy="55" rx="35" ry="1" fill="#E76F51" opacity="0.6"/>
          <ellipse cx="60" cy="60" rx="20" ry="1.2" fill="#E76F51" opacity="0.4"/>
          <ellipse cx="60" cy="65" rx="10" ry="0.8" fill="#E76F51" opacity="0.2"/>
          <path d="M20,50 L25,47 L45,47 L50,50 Z" fill="#264653"/>
          <line x1="38" y1="50" x2="38" y2="35" stroke="#264653" stroke-width="1"/>
          <polygon points="38,35 48,40 38,43" fill="#264653" opacity="0.9"/>
        </svg>
      `;
    } else if (src === 'sage_botanical') {
      return `
        <svg viewBox="0 0 80 120" width="100%" height="100%" style="background:#D8E3D3;">
          <rect width="100%" height="100%" fill="#D8E3D3"/>
          <path d="M40,105 C35,80 35,40 40,15" stroke="#526F52" stroke-width="1.5" fill="none"/>
          <path d="M40,80 Q20,70 15,60 Q25,55 40,65" fill="#A3B19B" stroke="#526F52" stroke-width="0.8"/>
          <path d="M40,55 Q18,45 15,35 Q25,30 40,40" fill="#A3B19B" stroke="#526F52" stroke-width="0.8"/>
          <path d="M40,70 Q60,60 65,50 Q55,45 40,55" fill="#A3B19B" stroke="#526F52" stroke-width="0.8"/>
          <path d="M40,45 Q60,35 65,25 Q55,20 40,30" fill="#A3B19B" stroke="#526F52" stroke-width="0.8"/>
        </svg>
      `;
    } else if (src === 'gateway_arch') {
      return `
        <svg viewBox="0 0 100 100" width="100%" height="100%" style="background:#EAE6E1;">
          <rect width="100%" height="100%" fill="#EAE6E1"/>
          <path d="M20,85 L20,35 L35,35 L35,28 L65,28 L65,35 L80,35 L80,85 L68,85 L68,52 C68,42 32,42 32,52 L32,85 Z" fill="#434343" opacity="0.85"/>
          <path d="M42,52 Q50,45 58,52 L58,85 L42,85 Z" fill="#EAE6E1"/>
          <line x1="15" y1="85" x2="85" y2="85" stroke="#111" stroke-width="2"/>
        </svg>
      `;
    }
    return '';
  }

  // Pre-configured gallery items for the Shop Page
  const catalogProducts = [
    {
      id: 'prod_1',
      title: "Grandparent's Garden",
      category: 'family',
      rating: 4.8,
      reviews: 14,
      imageSrc: '/static/assets/sample_art_1.png',
      imageType: 'image',
      price: 2100,
      config: {
        size: '8x10', width: 8, height: 10,
        frameStyle: 'walnut', frameName: 'Classic Walnut',
        matMountType: 'white', matWidth: 1.5, matColor: 'white', matColorName: 'Pure White',
        glassType: 'standard'
      }
    },
    {
      id: 'prod_2',
      title: "Ethereal Vows",
      category: 'wedding',
      rating: 4.9,
      reviews: 29,
      imageSrc: '/static/assets/hero_room.png',
      imageType: 'image',
      price: 3400,
      config: {
        size: '16x20', width: 16, height: 20,
        frameStyle: 'metal-white', frameName: 'Matte White Metal',
        matMountType: 'white', matWidth: 2.0, matColor: 'white', matColorName: 'Pure White',
        glassType: 'premium'
      }
    },
    {
      id: 'prod_3',
      title: "Golden Retriever Study",
      category: 'pet',
      rating: 4.7,
      reviews: 8,
      imageSrc: 'abstract',
      imageType: 'svg',
      price: 1800,
      config: {
        size: '8x10', width: 8, height: 10,
        frameStyle: 'oak', frameName: 'Warm Oak',
        matMountType: 'custom', matWidth: 1.0, matColor: 'sand', matColorName: 'Linen Sand',
        glassType: 'standard'
      }
    },
    {
      id: 'prod_4',
      title: "Misty Valleys Landscape",
      category: 'travel',
      rating: 4.9,
      reviews: 42,
      imageSrc: '/static/assets/sample_art_1.png',
      imageType: 'image',
      price: 2900,
      config: {
        size: '12x18', width: 12, height: 18,
        frameStyle: 'rustic', frameName: 'Rustic Driftwood',
        matMountType: 'white', matWidth: 1.5, matColor: 'cream', matColorName: 'Warm Cream',
        glassType: 'glare-free'
      }
    },
    {
      id: 'prod_5',
      title: "Class of 2026 Diploma",
      category: 'graduation',
      rating: 4.6,
      reviews: 19,
      imageSrc: 'portrait',
      imageType: 'svg',
      price: 2200,
      config: {
        size: 'A4', width: 8, height: 11,
        frameStyle: 'walnut', frameName: 'Classic Walnut',
        matMountType: 'black', matWidth: 1.5, matColor: 'charcoal', matColorName: 'Charcoal Black',
        glassType: 'uv'
      }
    },
    {
      id: 'prod_6',
      title: "Sweet Swaddle Portrait",
      category: 'baby',
      rating: 5.0,
      reviews: 12,
      imageSrc: '/static/assets/sample_art_1.png',
      imageType: 'image',
      price: 1650,
      config: {
        size: 'A5', width: 6, height: 8,
        frameStyle: 'birch', frameName: 'Light Birch',
        matMountType: 'white', matWidth: 1.5, matColor: 'white', matColorName: 'Pure White',
        glassType: 'standard'
      }
    },
    {
      id: 'prod_7',
      title: "Linen Forest Branch",
      category: 'nature',
      rating: 4.8,
      reviews: 31,
      imageSrc: '/static/assets/sample_art_1.png',
      imageType: 'image',
      price: 1550,
      config: {
        size: '8x10', width: 8, height: 10,
        frameStyle: 'birch', frameName: 'Light Birch',
        matMountType: 'custom', matWidth: 1.5, matColor: 'sage', matColorName: 'Muted Sage',
        glassType: 'standard'
      }
    },
    {
      id: 'prod_8',
      title: "Terracotta Balance",
      category: 'minimal',
      rating: 4.7,
      reviews: 23,
      imageSrc: 'abstract',
      imageType: 'svg',
      price: 2600,
      config: {
        size: '12x12', width: 12, height: 12,
        frameStyle: 'metal-gold', frameName: 'Brass Gold',
        matMountType: 'custom', matWidth: 1.0, matColor: 'sand', matColorName: 'Linen Sand',
        glassType: 'glare-free'
      }
    },
    {
      id: 'prod_9',
      title: "Golden Hour Acrylic Print",
      category: 'canvas',
      rating: 4.9,
      reviews: 36,
      imageSrc: 'abstract',
      imageType: 'svg',
      price: 3100,
      config: {
        size: '16x20', width: 16, height: 20,
        frameStyle: 'acrylic', frameName: 'Premium Acrylic Stand',
        matMountType: 'none', matWidth: 0,
        glassType: 'standard'
      }
    }
  ];

  // Dummy Initial Orders for Tracker / Admin Panel
  const initialOrders = [
    {
      id: 'PR-829312',
      customerName: 'Aarav Sharma',
      email: 'aarav@gmail.com',
      phone: '+91 98765 43210',
      address: 'H.No 45, Green Park Extension, New Delhi - 110016',
      payment: 'CARD',
      date: 'June 28, 2026',
      items: ["Grandparent's Garden (8\"x10\")"],
      total: 2100,
      status: 'framing', // placed, framing, shipped, delivered
      giftWrapped: false,
      giftMessage: ''
    },
    {
      id: 'PR-410928',
      customerName: 'Priya Iyer',
      email: 'priya@gmail.com',
      phone: '+91 98888 77777',
      address: 'Apt 4B, Signature Towers, Gurgaon - 122002',
      payment: 'UPI',
      date: 'June 29, 2026',
      items: ["Terracotta Balance (12\"x12\")"],
      total: 2600,
      status: 'placed',
      giftWrapped: true,
      giftMessage: 'Happy Anniversary Mom and Dad!'
    }
  ];

  // ----------------------------------------------------
  // 2. DOM Elements Selection
  // ----------------------------------------------------
  
  // View Containers
  const views = {
    home: document.getElementById('home-view'),
    shop: document.getElementById('shop-view'),
    studio: document.getElementById('studio-view'),
    signature: document.getElementById('signature-view'),
    compare: document.getElementById('compare-view'),
    account: document.getElementById('account-view'),
    admin: document.getElementById('admin-view')
  };

  // Nav Items
  const navLinks = {
    home: document.getElementById('nav-home'),
    shop: document.getElementById('nav-shop'),
    studio: document.getElementById('nav-studio'),
    signature: document.getElementById('nav-signature'),
    gallery: document.getElementById('nav-gallery'),
    about: document.getElementById('nav-about'),
    faqs: document.getElementById('nav-faqs'),
    contact: document.getElementById('nav-contact'),
    logo: document.getElementById('nav-logo'),
    account: document.getElementById('account-btn'),
    adminShortcut: document.getElementById('admin-shortcut-btn')
  };

  // Customizer Workspace Elements
  const liveFrame = document.getElementById('live-frame');
  const liveMat = document.getElementById('live-mat');
  const photoCanvas = document.getElementById('photo-canvas');
  const previewImage = document.getElementById('preview-image');
  const glassGlare = document.getElementById('glass-glare');
  const acrylicStuds = document.getElementById('acrylic-studs');
  const cropHintText = document.getElementById('crop-hint-text');
  
  // Customizer Controls & Sliders
  const photoUpload = document.getElementById('photo-upload');
  const uploadBox = document.getElementById('upload-box');
  const driveUploadMock = document.getElementById('drive-upload-mock');
  const samplePhotoBtn1 = document.getElementById('sample-art-btn-1');
  const samplePhotoBtn2 = document.getElementById('sample-art-btn-2');
  const samplePhotoBtn3 = document.getElementById('sample-art-btn-3');
  const samplePhotoBtn4 = document.getElementById('sample-art-btn-4');
  const orientationButtons = document.querySelectorAll('#orientation-toggle-group .toggle-btn');
  const sizeOptionsGrid = document.getElementById('size-options-grid');
  const customSizeToggle = document.getElementById('custom-size-toggle');
  const customDimensionsSliders = document.getElementById('custom-dimensions-sliders');
  const customWidthSlider = document.getElementById('custom-width-slider');
  const customHeightSlider = document.getElementById('custom-height-slider');
  const customWidthVal = document.getElementById('custom-width-val');
  const customHeightVal = document.getElementById('custom-height-val');
  const styleOptions = document.querySelectorAll('.style-option');
  const frameThicknessSelect = document.getElementById('frame-thickness');
  const frameTextureSelect = document.getElementById('frame-texture');
  const matMountSelect = document.getElementById('mat-mount-type');
  const matCustomColorRow = document.getElementById('mat-custom-color-row');
  const matCustomColorInput = document.getElementById('mat-custom-color-input');
  const matSliderWrap = document.getElementById('mat-slider-wrap');
  const matWidthSlider = document.getElementById('mat-width-slider');
  const matWidthVal = document.getElementById('mat-width-val');
  const borderStyleSelect = document.getElementById('border-style-select');
  const borderCustomColorRow = document.getElementById('border-custom-color-row');
  const borderCustomColorInput = document.getElementById('border-custom-color-input');
  const borderSliderWrap = document.getElementById('border-slider-wrap');
  const borderWidthSlider = document.getElementById('border-width-slider');
  const borderWidthVal = document.getElementById('border-width-val');
  const glassOptions = document.querySelectorAll('.glass-option');
  
  // Image adjustments Toolbar
  const zoomSlider = document.getElementById('zoom-slider');
  const zoomInBtn = document.getElementById('zoom-in-btn');
  const zoomOutBtn = document.getElementById('zoom-out-btn');
  const rotateLeftBtn = document.getElementById('rotate-left');
  const rotateRightBtn = document.getElementById('rotate-right');
  const brightnessSlider = document.getElementById('filter-brightness');
  const contrastSlider = document.getElementById('filter-contrast');
  const saturationSlider = document.getElementById('filter-saturation');
  const qualityCheckerAlert = document.getElementById('quality-checker-alert');
  const qualityAlertText = document.getElementById('quality-alert-text');

  // Room visualizer
  const viewStudioBtn = document.getElementById('view-studio-btn');
  const viewRoomBtn = document.getElementById('view-room-btn');
  const viewCompareBtn = document.getElementById('view-compare-btn');
  const studioWorkspace = document.getElementById('studio-workspace');
  const adjustToolbar = document.getElementById('adjust-toolbar');
  const roomWorkspace = document.getElementById('room-workspace');
  const roomFramePositioner = document.getElementById('room-frame-positioner');
  const roomFrameClone = document.getElementById('room-frame-clone');
  const roomMatClone = document.getElementById('room-mat-clone');
  const roomImageClone = document.getElementById('room-image-clone');
  const roomGlassClone = document.getElementById('room-glass-clone');
  const roomAcrylicStuds = document.getElementById('room-acrylic-studs');
  const roomZoomSlider = document.getElementById('room-zoom-slider');

  // Summary / Pricing Elements
  const summarySize = document.getElementById('summary-size');
  const summaryStyle = document.getElementById('summary-style');
  const summaryMat = document.getElementById('summary-mat');
  const summaryBorder = document.getElementById('summary-border');
  const summaryGlass = document.getElementById('summary-glass');
  const priceBreakdownText = document.getElementById('price-breakdown-text');
  const totalPriceDisplay = document.getElementById('total-price-display');
  const addToCartBtn = document.getElementById('add-to-cart-btn');
  const saveDesignBtn = document.getElementById('save-design-btn');

  // Compare Page Elements
  const compareExitBtn = document.getElementById('compare-exit-btn');
  const compareFrameA = document.getElementById('compare-frame-a');
  const compareMatA = document.getElementById('compare-mat-a');
  const compareImgA = document.getElementById('compare-img-a');
  const compareGlassA = document.getElementById('compare-glass-a');
  const compareDetailsA = document.getElementById('compare-details-a');
  
  const compareFrameB = document.getElementById('compare-frame-b');
  const compareMatB = document.getElementById('compare-mat-b');
  const compareImgB = document.getElementById('compare-img-b');
  const compareGlassB = document.getElementById('compare-glass-b');
  const compareDetailsB = document.getElementById('compare-details-b');
  const compareMaterialSelectB = document.getElementById('compare-material-select-b');
  const compareMatSelectB = document.getElementById('compare-mat-select-b');
  const compareSizeSelectB = document.getElementById('compare-size-select-b');
  const compareAdoptB = document.getElementById('compare-adopt-b');

  // Cart elements
  const cartBtn = document.getElementById('cart-btn');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartDrawer = document.getElementById('cart-drawer');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartSubtotal = document.getElementById('cart-subtotal');
  const cartTotal = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout-btn');

  // Checkout modal elements
  const checkoutModalOverlay = document.getElementById('checkout-modal-overlay');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const checkoutModalBody = document.getElementById('checkout-modal-body');
  const checkoutStepShipping = document.getElementById('checkout-step-shipping');
  const checkoutStepPayment = document.getElementById('checkout-step-payment');
  const checkoutStepProcessing = document.getElementById('checkout-step-processing');
  const shippingForm = document.getElementById('shipping-form');
  const checkoutPaymentSelect = document.getElementById('checkout-payment');
  const checkoutShippingSelect = document.getElementById('checkout-shipping-method');
  const giftingWrapCheck = document.getElementById('gifting-wrap-check');
  const giftingMessageField = document.getElementById('gifting-message-field');
  const giftMessageText = document.getElementById('gift-message-text');
  const orderSummaryItems = document.getElementById('order-summary-items');
  const orderSummaryTotal = document.getElementById('order-summary-total');
  const paymentBackBtn = document.getElementById('payment-back-btn');
  const paymentPayBtn = document.getElementById('payment-pay-btn');
  const paymentPanelCard = document.getElementById('payment-panel-card');
  const paymentPanelUpi = document.getElementById('payment-panel-upi');
  const paymentPanelCod = document.getElementById('payment-panel-cod');
  
  // Payment card preview updates
  const cardNumInput = document.getElementById('card-number');
  const cardNameInput = document.getElementById('card-name');
  const cardExpiryInput = document.getElementById('card-expiry');
  const cardCvvInput = document.getElementById('card-cvv');
  const upiIdInput = document.getElementById('upi-id');

  // Artist Collection elements
  const artistCatalogGrid = document.getElementById('artist-catalog-grid');
  const filterArtist = document.getElementById('filter-artist');
  const filterArtStyle = document.getElementById('filter-art-style');
  const filterArtCategory = document.getElementById('filter-art-category');
  const filterArtOrientation = document.getElementById('filter-art-orientation');
  const clearSignatureFiltersBtn = document.getElementById('clear-signature-filters');
  const signatureCountText = document.getElementById('signature-count-text');
  
  // Artist Product Details Modal Elements
  const artistProductModal = document.getElementById('artist-product-modal');
  const closeArtistModalBtn = document.getElementById('close-artist-modal');
  const artistModalTitle = document.getElementById('artist-modal-title');
  
  const artistViewStudioBtn = document.getElementById('artist-view-studio-btn');
  const artistViewRoomBtn = document.getElementById('artist-view-room-btn');
  const artistStudioWorkspace = document.getElementById('artist-studio-workspace');
  const artistRoomWorkspace = document.getElementById('artist-room-workspace');
  
  const artistLiveFrame = document.getElementById('artist-live-frame');
  const artistLiveMat = document.getElementById('artist-live-mat');
  const artistPhotoCanvas = document.getElementById('artist-photo-canvas');
  
  const artistRoomFrameClone = document.getElementById('artist-room-frame-clone');
  const artistRoomMatClone = document.getElementById('artist-room-mat-clone');
  const artistRoomCanvasClone = document.getElementById('artist-room-canvas-clone');
  const artistRoomFramePositioner = document.getElementById('artist-room-frame-positioner');
  
  // Certificate elements
  const certArtistName = document.getElementById('cert-artist-name');
  const certMedium = document.getElementById('cert-medium');
  const certYear = document.getElementById('cert-year');
  const certInspirationQuote = document.getElementById('cert-inspiration-quote');
  const certSignatureSvg = document.getElementById('cert-signature-svg');
  
  // Customization elements inside Artist Modal
  const artistSizeSelect = document.getElementById('artist-size-select');
  const artistFrameSelect = document.getElementById('artist-frame-select');
  const artistTotalPriceDisplay = document.getElementById('artist-total-price');
  const artistAddCartBtn = document.getElementById('artist-add-cart-btn');

  // Account / tracking elements
  const savedDesignsList = document.getElementById('saved-designs-list');
  const orderTrackingSearchInput = document.getElementById('order-tracking-search-input');
  const orderTrackingSearchBtn = document.getElementById('order-tracking-search-btn');
  const trackingStatusDisplay = document.getElementById('tracking-status-display');

  // Admin Dashboard Elements
  const adminExitBtn = document.getElementById('admin-exit-btn');
  const adminTotalSalesDisplay = document.getElementById('admin-total-sales-display');
  const adminOrdersCountDisplay = document.getElementById('admin-orders-count-display');
  const priceMultiplierSlider = document.getElementById('price-multiplier-slider');
  const pricingMultiplierText = document.getElementById('pricing-multiplier-text');
  const savePricingChangesBtn = document.getElementById('save-pricing-changes-btn');
  const adminOrdersTbody = document.getElementById('admin-orders-tbody');

  // Theme elements
  const themeToggle = document.getElementById('theme-toggle');

  // Search Elements
  const searchBtn = document.getElementById('search-btn');
  const searchDropdown = document.getElementById('search-dropdown');
  const searchInput = document.getElementById('search-input');

  // Bulk Inquiry Modal Elements
  const bulkModalOverlay = document.getElementById('bulk-modal-overlay');
  const closeBulkModal = document.getElementById('close-bulk-modal');
  const bulkInquiryForm = document.getElementById('bulk-inquiry-form');

  // ----------------------------------------------------
  // 3. Initialize Application State
  // ----------------------------------------------------

  async function init() {
    // 1. Fetch pricing rates from Django API
    try {
      const response = await fetch('/api/pricing/');
      if (response.ok) {
        const pricingData = await response.json();
        state.pricingRates.multiplier = pricingData.multiplier;
        state.pricingRates.sizes = pricingData.sizes;
        state.pricingRates.frames = pricingData.frames;
      }
    } catch (e) {
      console.error("Failed to load pricing from API:", e);
    }

    // 2. Fetch artists and products from Django API
    try {
      const response = await fetch('/api/artists/');
      if (response.ok) {
        const artistData = await response.json();
        for (let key in artists) delete artists[key];
        Object.assign(artists, artistData.artists);
        
        artistProducts.length = 0;
        artistProducts.push(...artistData.products);
      }
    } catch (e) {
      console.error("Failed to load artists from API:", e);
    }

    // 3. Fetch saved designs from Django API
    try {
      const response = await fetch('/api/saved-designs/?email=aarav@gmail.com');
      if (response.ok) {
        const dbConfigs = await response.json();
        const apiWishlist = dbConfigs.map(c => ({
          id: 'design_' + c.id,
          title: c.title,
          config: {
            size: c.printSize,
            frameStyle: c.frameStyle,
            matColor: c.matColor,
            glassType: c.glassType,
            imageSrc: c.imageSrc,
            totalPrice: c.price,
            width: c.printSize.includes('x') ? parseInt(c.printSize.split('x')[0]) : 12,
            height: c.printSize.includes('x') ? parseInt(c.printSize.split('x')[1]) : 12,
            frameName: c.frameStyle,
            imageType: c.imageSrc.includes('svg') || c.imageSrc === 'portrait' ? 'svg' : 'image',
          }
        }));
        state.wishlist.push(...apiWishlist.filter(item => !state.wishlist.some(w => w.title === item.title)));
      }
    } catch (e) {
      console.error("Failed to load saved designs from API:", e);
    }

    // Load local storage states
    loadDataFromStorage();

    // Render Catalog Grid on Shop page
    renderCatalog();
    renderArtistCatalog();

    // Setup initial image preview state
    setupImagePreview(state.config.imageSrc);

    // Initial calculations
    calculatePrice();
    updatePreviewUI();
    updateCartUI();
    updateWishlistUI();
    updateSavedDesignsList();
    updateAdminOrdersTable();
    updateAdminMetrics();

    // Bind event listeners
    bindEvents();
  }

  function loadDataFromStorage() {
    try {
      const savedCart = localStorage.getItem('printora_cart');
      if (savedCart) state.cart = JSON.parse(savedCart);
      
      const savedWishlist = localStorage.getItem('printora_wishlist');
      if (savedWishlist) state.wishlist = JSON.parse(savedWishlist);

      const savedOrders = localStorage.getItem('printora_orders');
      if (savedOrders) {
        state.orders = JSON.parse(savedOrders);
      } else {
        state.orders = [...initialOrders];
        localStorage.setItem('printora_orders', JSON.stringify(state.orders));
      }

      const savedTheme = localStorage.getItem('printora_theme');
      if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        document.body.classList.remove('light-theme');
      }
    } catch (e) {
      console.error("Local storage loading error:", e);
    }
  }

  // ----------------------------------------------------
  // 4. SPA Router & Navigation Controls
  // ----------------------------------------------------

  function navigateTo(sectionId) {
    state.activeSection = sectionId;

    // Toggle active link styles
    Object.keys(navLinks).forEach(key => {
      if (navLinks[key]) navLinks[key].classList.remove('active');
    });
    
    if (navLinks[sectionId]) {
      navLinks[sectionId].classList.add('active');
    }

    // Toggle view sections
    Object.keys(views).forEach(key => {
      if (views[key]) {
        views[key].style.display = 'none';
        views[key].classList.remove('active');
      }
    });

    if (views[sectionId]) {
      views[sectionId].style.display = 'block';
      // Wait for layout frame paint to slide in
      setTimeout(() => {
        views[sectionId].classList.add('active');
      }, 20);
    }

    // Special scrolling resets
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Compare View initialization
    if (sectionId === 'compare') {
      initCompareView();
    }
  }

  function bindEvents() {
    // Navigation Routing clicks
    navLinks.home.addEventListener('click', (e) => { e.preventDefault(); navigateTo('home'); });
    navLinks.shop.addEventListener('click', (e) => { e.preventDefault(); navigateTo('shop'); });
    navLinks.studio.addEventListener('click', (e) => { e.preventDefault(); navigateTo('studio'); });
    navLinks.signature.addEventListener('click', (e) => { e.preventDefault(); navigateTo('signature'); });
    navLinks.logo.addEventListener('click', (e) => { e.preventDefault(); navigateTo('home'); });
    navLinks.account.addEventListener('click', (e) => { e.preventDefault(); navigateTo('account'); });
    navLinks.adminShortcut.addEventListener('click', (e) => { e.preventDefault(); navigateTo('admin'); });
    adminExitBtn.addEventListener('click', () => navigateTo('studio'));

    // Smooth scrolls on home page
    if (navLinks.gallery) {
      navLinks.gallery.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('home');
        setTimeout(() => {
          const el = document.getElementById('inspiration');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 50);
      });
    }

    navLinks.about.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo('home');
      setTimeout(() => {
        document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
      }, 50);
    });

    navLinks.faqs.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo('home');
      setTimeout(() => {
        document.getElementById('faqs').scrollIntoView({ behavior: 'smooth' });
      }, 50);
    });

    navLinks.contact.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo('home');
      setTimeout(() => {
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
      }, 50);
    });

    // Home Hero button actions
    document.getElementById('hero-create-btn').addEventListener('click', () => navigateTo('studio'));
    document.getElementById('hero-explore-btn').addEventListener('click', () => navigateTo('shop'));

    // Bulk Order trigger overlays
    const openBulkModalFunc = (e) => {
      e.preventDefault();
      bulkModalOverlay.classList.add('active');
    };
    document.getElementById('bulk-order-trigger').addEventListener('click', openBulkModalFunc);
    document.getElementById('bulk-order-trigger-footer').addEventListener('click', openBulkModalFunc);
    
    closeBulkModal.addEventListener('click', () => bulkModalOverlay.classList.remove('active'));
    bulkModalOverlay.addEventListener('click', (e) => {
      if (e.target === bulkModalOverlay) bulkModalOverlay.classList.remove('active');
    });

    bulkInquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('bulk-name').value;
      const count = document.getElementById('bulk-count').value;
      alert(`Thank you, ${name}! Our bulk coordination team has received your inquiry for ${count} frames and will email a tailored quote within 2 hours.`);
      bulkModalOverlay.classList.remove('active');
      bulkInquiryForm.reset();
    });

    // FAQ Accordion click togglers
    const faqHeaders = document.querySelectorAll('.faq-header');
    faqHeaders.forEach(header => {
      header.addEventListener('click', () => {
        const item = header.parentElement;
        item.classList.toggle('active');
      });
    });

    // Contact Form mock submission
    document.getElementById('main-contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Thank you Aarav! Your message has been sent to our New Delhi framing studio workshop. We will reply via email within 24 hours.');
      document.getElementById('main-contact-form').reset();
    });

    // Search Toggle
    searchBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      searchDropdown.classList.toggle('active');
      if (searchDropdown.classList.contains('active')) {
        searchInput.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (!searchDropdown.contains(e.target) && e.target !== searchBtn) {
        searchDropdown.classList.remove('active');
      }
    });

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      if (query.length > 2) {
        navigateTo('shop');
        filterCatalogBySearch(query);
      }
    });

    // Theme toggler
    themeToggle.addEventListener('click', () => {
      const isDark = document.body.classList.toggle('dark-theme');
      document.body.classList.toggle('light-theme', !isDark);
      localStorage.setItem('printora_theme', isDark ? 'dark' : 'light');
    });

    // ----------------------------------------------------
    // 5. Shop Page Event Handlers
    // ----------------------------------------------------
    
    // Category tabs filtering
    const categoryItems = document.querySelectorAll('#shop-categories li');
    categoryItems.forEach(item => {
      item.addEventListener('click', () => {
        categoryItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        const cat = item.getAttribute('data-category');
        filterCatalogByCategory(cat);
      });
    });

    // Shop links inside Footer
    const footerShopLinks = document.querySelectorAll('.shop-link-cat');
    footerShopLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('shop');
        const cat = link.getAttribute('data-cat');
        categoryItems.forEach(i => {
          if (i.getAttribute('data-category') === cat) i.classList.add('active');
          else i.classList.remove('active');
        });
        filterCatalogByCategory(cat);
      });
    });

    // ----------------------------------------------------
    // 6. Custom Frame Builder Events
    // ----------------------------------------------------

    // Customizer workspace mode switcher
    viewStudioBtn.addEventListener('click', () => switchStudioTab('studio'));
    viewRoomBtn.addEventListener('click', () => switchStudioTab('room'));
    viewCompareBtn.addEventListener('click', () => navigateTo('compare'));

    // Image Upload Events
    photoUpload.addEventListener('change', handleFileUpload);
    
    // Drag highlights
    ['dragenter', 'dragover'].forEach(name => {
      uploadBox.addEventListener(name, (e) => { e.preventDefault(); uploadBox.classList.add('dragover'); });
    });
    ['dragleave', 'drop'].forEach(name => {
      uploadBox.addEventListener(name, (e) => { e.preventDefault(); uploadBox.classList.remove('dragover'); });
    });
    uploadBox.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      if (dt.files.length) {
        photoUpload.files = dt.files;
        handleFileUpload({ target: photoUpload });
      }
    });

    driveUploadMock.addEventListener('click', () => {
      // Mock Google drive upload selection
      const confirmMock = confirm("Connect to Google Drive (Simulation)?");
      if (confirmMock) {
        alert("Authentication successful. Selecting 'sunset_memories.png' from Google Drive folder...");
        setupImagePreview('abstract');
        runQualityChecker(3264, 2448);
      }
    });

    // Sample Art clickers
    samplePhotoBtn1.addEventListener('click', () => { selectSampleArt(samplePhotoBtn1, '/static/assets/sample_art_1.png'); });
    samplePhotoBtn2.addEventListener('click', () => { selectSampleArt(samplePhotoBtn2, '/static/assets/sample_art_2.jpg'); });
    samplePhotoBtn3.addEventListener('click', () => { selectSampleArt(samplePhotoBtn3, '/static/assets/sample_art_3.jpg'); });
    samplePhotoBtn4.addEventListener('click', () => { selectSampleArt(samplePhotoBtn4, '/static/assets/sample_art_4.jpg'); });

    // Orientation toggle
    orientationButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        orientationButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        state.config.orientation = btn.getAttribute('data-orientation');
        adjustSizesForOrientation();
        
        calculatePrice();
        updatePreviewUI();
        setTimeout(centerImageInCanvas, 100);
      });
    });

    // Standard size selections
    sizeOptionsGrid.addEventListener('click', (e) => {
      const option = e.target.closest('.size-option');
      if (!option) return;
      
      // Deselect others
      sizeOptionsGrid.querySelectorAll('.size-option').forEach(o => o.classList.remove('active'));
      option.classList.add('active');
      customSizeToggle.checked = false;
      customDimensionsSliders.style.display = 'none';
      sizeOptionsGrid.style.display = '';

      state.config.size = option.getAttribute('data-size');
      const w = parseInt(option.getAttribute('data-width'));
      const h = parseInt(option.getAttribute('data-height'));
      
      state.config.width = w;
      state.config.height = h;
      state.config.basePrice = state.pricingRates.sizes[state.config.size] || 1600;

      // Sync sliders
      customWidthSlider.value = w;
      customHeightSlider.value = h;
      customWidthVal.textContent = `${w} in`;
      customHeightVal.textContent = `${h} in`;

      runQualityCheckerForCurrentPhoto();
      calculatePrice();
      updatePreviewUI();
      setTimeout(centerImageInCanvas, 100);
    });

    // Custom Sizing Toggle Checkbox
    customSizeToggle.addEventListener('change', () => {
      const isCustom = customSizeToggle.checked;
      customDimensionsSliders.style.display = isCustom ? 'block' : 'none';
      sizeOptionsGrid.style.display = isCustom ? 'none' : '';
      if (isCustom) {
        sizeOptionsGrid.querySelectorAll('.size-option').forEach(o => o.classList.remove('active'));
        handleCustomSizeChange();
      } else {
        // Re-active default 12x12 standard size
        const standardDef = sizeOptionsGrid.querySelector('[data-size="12x12"]');
        if (standardDef) standardDef.click();
      }
    });

    customWidthSlider.addEventListener('input', handleCustomSizeChange);
    customHeightSlider.addEventListener('input', handleCustomSizeChange);

    // Frame Materials Selection
    styleOptions.forEach(opt => {
      opt.addEventListener('click', () => {
        styleOptions.forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        
        const style = opt.getAttribute('data-style');
        state.config.frameStyle = style;
        state.config.frameName = opt.getAttribute('data-name');
        state.config.frameBasePrice = state.pricingRates.frames[style] || 750;

        calculatePrice();
        updatePreviewUI();
        setTimeout(centerImageInCanvas, 100);
      });
    });

    // Thickness & Texture Submenu selectors
    frameThicknessSelect.addEventListener('change', (e) => {
      state.config.frameThickness = e.target.value;
      calculatePrice();
      updatePreviewUI();
    });

    frameTextureSelect.addEventListener('change', (e) => {
      state.config.frameTexture = e.target.value;
      calculatePrice();
      updatePreviewUI();
    });

    // Mount Options selection
    matMountSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      state.config.matMountType = val;

      if (val === 'custom') {
        matCustomColorRow.style.display = 'flex';
        state.config.matColor = 'custom';
        state.config.matColorName = 'Custom Tint';
      } else {
        matCustomColorRow.style.display = 'none';
        state.config.matColor = val;
        state.config.matColorName = val === 'white' ? 'Pure White' : 'Charcoal Black';
      }

      if (val === 'none') {
        matSliderWrap.style.display = 'none';
        state.config.matWidth = 0;
      } else {
        matSliderWrap.style.display = 'block';
        if (state.config.matWidth === 0) {
          state.config.matWidth = 1.5;
          matWidthSlider.value = 1.5;
        }
      }

      calculatePrice();
      updatePreviewUI();
      setTimeout(centerImageInCanvas, 100);
    });

    matCustomColorInput.addEventListener('input', (e) => {
      state.config.matColorCustom = e.target.value;
      updatePreviewUI();
    });

    matWidthSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      state.config.matWidth = val;
      matWidthVal.textContent = `${val} in`;
      calculatePrice();
      updatePreviewUI();
      setTimeout(centerImageInCanvas, 50);
    });

    // Border options
    borderStyleSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      state.config.borderStyle = val;

      if (val === 'custom') {
        borderCustomColorRow.style.display = 'flex';
      } else {
        borderCustomColorRow.style.display = 'none';
      }

      if (val === 'none') {
        borderSliderWrap.style.display = 'none';
        state.config.borderWidth = 0;
      } else {
        borderSliderWrap.style.display = 'block';
        if (state.config.borderWidth === 0) {
          state.config.borderWidth = 0.25;
          borderWidthSlider.value = 0.25;
        }
      }

      calculatePrice();
      updatePreviewUI();
      setTimeout(centerImageInCanvas, 100);
    });

    borderCustomColorInput.addEventListener('input', (e) => {
      state.config.borderColor = e.target.value;
      updatePreviewUI();
    });

    borderWidthSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      state.config.borderWidth = val;
      borderWidthVal.textContent = `${val} in`;
      calculatePrice();
      updatePreviewUI();
      setTimeout(centerImageInCanvas, 50);
    });

    // Glass Options
    glassOptions.forEach(opt => {
      opt.addEventListener('click', () => {
        glassOptions.forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        
        state.config.glassType = opt.getAttribute('data-glass');
        state.config.glassPrice = parseInt(opt.getAttribute('data-price'));
        
        calculatePrice();
        updatePreviewUI();
      });
    });

    // Image Adjustments toolbar handlers
    zoomSlider.addEventListener('input', (e) => {
      state.config.cropScale = parseFloat(e.target.value);
      applyImageAdjustStyles();
    });

    zoomInBtn.addEventListener('click', () => {
      const newScale = Math.min(3, state.config.cropScale + 0.1);
      state.config.cropScale = newScale;
      zoomSlider.value = newScale;
      applyImageAdjustStyles();
    });

    zoomOutBtn.addEventListener('click', () => {
      const newScale = Math.max(0.1, state.config.cropScale - 0.1);
      state.config.cropScale = newScale;
      zoomSlider.value = newScale;
      applyImageAdjustStyles();
    });

    rotateLeftBtn.addEventListener('click', () => {
      state.config.cropRotation = (state.config.cropRotation - 90 + 360) % 360;
      applyImageAdjustStyles();
    });

    rotateRightBtn.addEventListener('click', () => {
      state.config.cropRotation = (state.config.cropRotation + 90) % 360;
      applyImageAdjustStyles();
    });

    brightnessSlider.addEventListener('input', (e) => {
      state.config.filterBrightness = e.target.value;
      applyImageAdjustStyles();
    });

    contrastSlider.addEventListener('input', (e) => {
      state.config.filterContrast = e.target.value;
      applyImageAdjustStyles();
    });

    saturationSlider.addEventListener('input', (e) => {
      state.config.filterSaturation = e.target.value;
      applyImageAdjustStyles();
    });

    // Photo preview drag pan mapping
    photoCanvas.addEventListener('mousedown', startPhotoDrag);
    window.addEventListener('mousemove', dragPhoto);
    window.addEventListener('mouseup', stopPhotoDrag);
    
    photoCanvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) startPhotoDrag(e.touches[0]);
    });
    window.addEventListener('touchmove', (e) => {
      if (state.isDraggingPhoto && e.touches.length === 1) dragPhoto(e.touches[0]);
    });
    window.addEventListener('touchend', stopPhotoDrag);

    // Zoom mousewheel listener on canvas
    photoCanvas.addEventListener('wheel', (e) => {
      if (state.config.imageType !== 'image') return;
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.05 : 0.95;
      const newScale = Math.max(0.1, Math.min(3, state.config.cropScale * zoomFactor));
      state.config.cropScale = newScale;
      zoomSlider.value = newScale;
      applyImageAdjustStyles();
    }, { passive: false });

    // ----------------------------------------------------
    // 7. Room Visualizer Wall Events
    // ----------------------------------------------------
    
    // Switch rooms
    const roomSelectButtons = document.querySelectorAll('.room-selector .room-select-btn');
    roomSelectButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        roomSelectButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const room = btn.getAttribute('data-room');
        state.selectedRoom = room;
        
        // Update backdrop image
        roomWorkspace.style.backgroundImage = `url('/static/assets/room_${room}.png')`;
        
        // Setup initial scale factor based on room template coordinates
        let defaultScale = 0.4;
        if (room === 'bedroom') defaultScale = 0.35;
        if (room === 'office') defaultScale = 0.45;
        if (room === 'hallway') defaultScale = 0.32;
        
        roomZoomSlider.value = defaultScale;
        updatePreviewUI();
      });
    });

    roomZoomSlider.addEventListener('input', (e) => {
      const scale = e.target.value;
      roomFramePositioner.style.transform = `translate(-50%, -50%) scale(${scale})`;
    });

    // Frame position dragging on wall
    roomFramePositioner.addEventListener('mousedown', startRoomFrameDrag);
    window.addEventListener('mousemove', dragRoomFrame);
    window.addEventListener('mouseup', stopRoomFrameDrag);
    
    roomFramePositioner.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) startRoomFrameDrag(e.touches[0]);
    });
    window.addEventListener('touchmove', (e) => {
      if (state.isDraggingRoomFrame && e.touches.length === 1) dragRoomFrame(e.touches[0]);
    });
    window.addEventListener('touchend', stopRoomFrameDrag);

    // Save Custom Layout design click
    saveDesignBtn.addEventListener('click', saveCurrentDesignToAccount);

    // ----------------------------------------------------
    // 8. Compare Screen Configuration Events
    // ----------------------------------------------------
    
    compareExitBtn.addEventListener('click', () => navigateTo('studio'));
    
    compareMaterialSelectB.addEventListener('change', (e) => {
      const material = e.target.value;
      state.compareConfig.frameStyle = material;
      state.compareConfig.frameBasePrice = state.pricingRates.frames[material] || 750;
      state.compareConfig.frameName = compareMaterialSelectB.options[compareMaterialSelectB.selectedIndex].text;
      
      calculateComparePrices();
      renderCompareColB();
    });

    compareMatSelectB.addEventListener('change', (e) => {
      const mat = e.target.value;
      state.compareConfig.matMountType = mat === 'none' ? 'none' : 'white';
      state.compareConfig.matColor = mat;
      state.compareConfig.matWidth = mat === 'none' ? 0 : 1.5;
      
      calculateComparePrices();
      renderCompareColB();
    });

    compareSizeSelectB.addEventListener('change', (e) => {
      const sizeKey = e.target.value;
      state.compareConfig.size = sizeKey;
      
      // Look up dimensions
      let w = 12, h = 12;
      if (sizeKey === 'A5') { w = 6; h = 8; }
      else if (sizeKey === 'A4') { w = 8; h = 11; }
      else if (sizeKey === 'A3') { w = 11; h = 16; }
      else if (sizeKey === '8x10') { w = 8; h = 10; }
      else if (sizeKey === '12x18') { w = 12; h = 18; }
      else if (sizeKey === '16x20') { w = 16; h = 20; }
      else if (sizeKey === '24x36') { w = 24; h = 36; }
      
      state.compareConfig.width = w;
      state.compareConfig.height = h;
      state.compareConfig.basePrice = state.pricingRates.sizes[sizeKey] || 1600;

      calculateComparePrices();
      renderCompareColB();
    });

    compareAdoptB.addEventListener('click', () => {
      const confirmAdopt = confirm("Apply Configuration B parameters to your current customizer workspace?");
      if (confirmAdopt) {
        state.config = { ...state.config, ...state.compareConfig };
        
        // Sync customizer UI
        syncCustomizerFormWithState();
        calculatePrice();
        updatePreviewUI();
        navigateTo('studio');
      }
    });

    // ----------------------------------------------------
    // 9. Shopping Cart Drawer & Checkout Handlers
    // ----------------------------------------------------
    
    cartBtn.addEventListener('click', toggleCartDrawer);
    closeCartBtn.addEventListener('click', toggleCartDrawer);
    cartOverlay.addEventListener('click', toggleCartDrawer);
    
    addToCartBtn.addEventListener('click', addCurrentCustomizerToCart);
    checkoutBtn.addEventListener('click', openCheckoutModal);
    
    closeModalBtn.addEventListener('click', closeCheckoutModal);
    checkoutModalOverlay.addEventListener('click', (e) => {
      if (e.target === checkoutModalOverlay) closeCheckoutModal();
    });

    // Gift wrap toggler
    giftingWrapCheck.addEventListener('change', () => {
      const isGift = giftingWrapCheck.checked;
      giftingMessageField.style.display = isGift ? 'flex' : 'none';
      
      // Update checkout price
      updateCheckoutPricingBreakdown();
    });

    // Shipping form submission
    shippingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Validate shipping
      const name = document.getElementById('checkout-name').value;
      const address = document.getElementById('checkout-address').value;
      if (!name || !address) return;

      // Switch to simulated payment panel
      checkoutStepShipping.classList.remove('active');
      checkoutStepShipping.style.display = 'none';
      
      checkoutStepPayment.classList.add('active');
      checkoutStepPayment.style.display = 'block';
      
      document.getElementById('checkout-title').textContent = 'Secure Payment Method';
      syncPaymentFormPanels();
    });

    checkoutPaymentSelect.addEventListener('change', syncPaymentFormPanels);
    checkoutShippingSelect.addEventListener('change', updateCheckoutPricingBreakdown);

    paymentBackBtn.addEventListener('click', (e) => {
      e.preventDefault();
      checkoutStepPayment.classList.remove('active');
      checkoutStepPayment.style.display = 'none';
      
      checkoutStepShipping.classList.add('active');
      checkoutStepShipping.style.display = 'block';
      
      document.getElementById('checkout-title').textContent = 'Shipping & Order Details';
    });

    paymentPayBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const method = checkoutPaymentSelect.value;
      
      // Mock validation
      if (method === 'card') {
        if (!cardNumInput.value || !cardNameInput.value || !cardExpiryInput.value || !cardCvvInput.value) {
          alert('Please enter valid credit/debit card credentials.');
          return;
        }
      } else if (method === 'upi') {
        if (!upiIdInput.value || !upiIdInput.value.includes('@')) {
          alert('Please enter a valid virtual payment address (UPI ID).');
          return;
        }
      }

      // Start bank processing loading screen
      checkoutStepPayment.classList.remove('active');
      checkoutStepPayment.style.display = 'none';
      
      checkoutStepProcessing.classList.add('active');
      checkoutStepProcessing.style.display = 'block';
      
      document.getElementById('checkout-title').textContent = 'Authorizing Funds...';
      closeModalBtn.style.display = 'none'; // Lock dialog

      const statuses = [
        { title: 'Connecting to Secure Server...', desc: 'Creating encrypted handshake protocol...' },
        { title: 'Authorizing Transaction Funds...', desc: 'Resolving virtual payment tokens...' },
        { title: 'Registering Workshop Invoice...', desc: 'Adding custom cut sheets to queue...' }
      ];

      let step = 0;
      const statusTitle = document.getElementById('processing-status-title');
      const statusDesc = document.getElementById('processing-status-desc');

      const interval = setInterval(() => {
        if (step < statuses.length) {
          statusTitle.textContent = statuses[step].title;
          statusDesc.textContent = statuses[step].desc;
          step++;
        } else {
          clearInterval(interval);
          closeModalBtn.style.display = 'block'; // Unlock
          completeOrderCheckout();
        }
      }, 900);
    });

    // Card Input helpers
    cardNumInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      let matches = value.match(/\d{4,16}/g);
      let match = matches && matches[0] || '';
      let parts = [];
      for (let i = 0, len = match.length; i < len; i += 4) {
        parts.push(match.substring(i, i + 4));
      }
      e.target.value = parts.length > 0 ? parts.join(' ') : value;
      document.getElementById('card-num-disp').textContent = e.target.value || '•••• •••• •••• ••••';
    });

    cardNameInput.addEventListener('input', (e) => {
      document.getElementById('card-holder-disp').textContent = e.target.value.toUpperCase() || 'YOUR NAME';
    });

    cardExpiryInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 2) {
        e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
      } else {
        e.target.value = value;
      }
      document.getElementById('card-exp-disp').textContent = e.target.value || 'MM/YY';
    });

    // ----------------------------------------------------
    // 10. Account Dashboard & Order Tracking
    // ----------------------------------------------------
    orderTrackingSearchBtn.addEventListener('click', runOrderTrackingSearch);
    
    // ----------------------------------------------------
    // 11. Admin Panel Event Handlers
    // ----------------------------------------------------
    
    priceMultiplierSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      pricingMultiplierText.textContent = `${val.toFixed(2)}x`;
      state.pricingRates.multiplier = val;
    });

    savePricingChangesBtn.addEventListener('click', () => {
      // Loop over pricing adjuster inputs
      const inputs = document.querySelectorAll('.admin-price-input');
      inputs.forEach(input => {
        const option = input.getAttribute('data-option');
        const val = parseInt(input.value);
        
        if (option.startsWith('size-')) {
          const key = option.replace('size-', '');
          state.pricingRates.sizes[key] = val;
        } else if (option.startsWith('frame-')) {
          const key = option.replace('frame-', '');
          state.pricingRates.frames[key] = val;
        }
      });

      // Recalculate catalog and customizer values
      calculatePrice();
      updatePreviewUI();
      
      // Update preset configs base price premium
      presets.nordic.basePrice = state.pricingRates.sizes['12x12'];
      presets.nordic.framePrice = state.pricingRates.frames['walnut'];
      
      presets.antique.basePrice = state.pricingRates.sizes['A3'];
      presets.antique.framePrice = state.pricingRates.frames['vintage-gold'];

      presets.modernist.basePrice = state.pricingRates.sizes['12x18'];
      presets.modernist.framePrice = state.pricingRates.frames['metal-black'];

      // POST new pricing rates to Django API
      fetch('/api/pricing/update/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state.pricingRates)
      }).catch(e => console.error("Failed to update pricing on server:", e));

      alert("Pricing parameters saved successfully. All catalog frames and builders are updated.");
      navigateTo('studio');
    });

    // Preset Customize buttons mapping
    const presetCustomizeButtons = document.querySelectorAll('.preset-btn');
    presetCustomizeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-preset');
        loadPresetToStudio(key);
      });
    });

    // Masonry shop triggers
    const masonryLinkBtns = document.querySelectorAll('.masonry-link-btn');
    masonryLinkBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-style-code');
        if (code === 'nordic') loadPresetToStudio('nordic');
        else loadCatalogProductToStudio(code);
      });
    });
    // Artist Collection Filtering Event Listeners
    filterArtist.addEventListener('change', filterArtistProducts);
    filterArtStyle.addEventListener('change', filterArtistProducts);
    filterArtCategory.addEventListener('change', filterArtistProducts);
    filterArtOrientation.addEventListener('change', filterArtistProducts);

    clearSignatureFiltersBtn.addEventListener('click', (e) => {
      e.preventDefault();
      filterArtist.value = 'all';
      filterArtStyle.value = 'all';
      filterArtCategory.value = 'all';
      filterArtOrientation.value = 'all';
      filterArtistProducts();
    });

    // Meet the Artist button filters
    const filterArtistBtns = document.querySelectorAll('.filter-artist-btn');
    filterArtistBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const artistId = btn.getAttribute('data-artist');
        filterArtist.value = artistId;
        filterArtistProducts();
        
        // Scroll signature view into view
        views.signature.scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Artist Product Details Modal Actions
    closeArtistModalBtn.addEventListener('click', () => {
      artistProductModal.classList.remove('active');
    });

    artistProductModal.addEventListener('click', (e) => {
      if (e.target === artistProductModal) {
        artistProductModal.classList.remove('active');
      }
    });

    artistViewStudioBtn.addEventListener('click', () => {
      artistViewStudioBtn.classList.add('active');
      artistViewRoomBtn.classList.remove('active');
      artistStudioWorkspace.style.display = 'flex';
      artistRoomWorkspace.style.display = 'none';
    });

    artistViewRoomBtn.addEventListener('click', () => {
      artistViewRoomBtn.classList.add('active');
      artistViewStudioBtn.classList.remove('active');
      artistRoomWorkspace.style.display = 'block';
      artistStudioWorkspace.style.display = 'none';
    });

    artistSizeSelect.addEventListener('change', () => {
      updateArtistPreviewSizing();
      recalculateArtistProductPrice();
    });

    artistFrameSelect.addEventListener('change', () => {
      updateArtistPreviewSizing();
      recalculateArtistProductPrice();
    });

    artistAddCartBtn.addEventListener('click', addArtistProductToCart);
  }

  // ----------------------------------------------------
  // 12. Preview Rendering Sizing logic
  // ----------------------------------------------------

  function switchStudioTab(tabId) {
    state.activeTab = tabId;
    viewStudioBtn.classList.toggle('active', tabId === 'studio');
    viewRoomBtn.classList.toggle('active', tabId === 'room');
    
    studioWorkspace.style.display = tabId === 'studio' ? 'flex' : 'none';
    adjustToolbar.style.display = tabId === 'studio' ? 'flex' : 'none';
    roomWorkspace.style.display = tabId === 'room' ? 'block' : 'none';
    
    if (tabId === 'room') {
      // Fit scaling coordinates
      roomFramePositioner.style.top = '36%';
      roomFramePositioner.style.left = '50%';
      updatePreviewUI();
    }
  }

  function adjustSizesForOrientation() {
    const { orientation, width, height } = state.config;
    let w = width;
    let h = height;
    
    if (orientation === 'square') {
      w = Math.min(width, height);
      h = w;
    } else if (orientation === 'landscape') {
      w = Math.max(width, height);
      h = Math.min(width, height);
    } else {
      w = Math.min(width, height);
      h = Math.max(width, height);
    }
    
    state.config.width = w;
    state.config.height = h;
  }

  function handleCustomSizeChange() {
    const w = parseInt(customWidthSlider.value);
    const h = parseInt(customHeightSlider.value);
    
    customWidthVal.textContent = `${w} in`;
    customHeightVal.textContent = `${h} in`;
    
    state.config.size = 'custom';
    state.config.width = w;
    state.config.height = h;
    
    // Dynamic formula based on square inches
    state.config.basePrice = Math.max(800, Math.round(w * h * 11) + 200);

    runQualityCheckerForCurrentPhoto();
    calculatePrice();
    updatePreviewUI();
    setTimeout(centerImageInCanvas, 100);
  }

  function updatePreviewUI() {
    const { width, height, matWidth, matColor, frameStyle, frameThickness, borderStyle, borderWidth, borderColor } = state.config;
    
    const aspectRatio = width / height;
    
    let displayWidth = 320;
    let displayHeight = displayWidth / aspectRatio;
    
    if (displayHeight > 360) {
      displayHeight = 360;
      displayWidth = displayHeight * aspectRatio;
    }
    
    liveFrame.style.width = `${displayWidth}px`;
    liveFrame.style.height = `${displayHeight}px`;
    
    // Remove old classes
    liveFrame.className = 'frame-wrapper';
    liveFrame.classList.add(`frame-${frameStyle}`);
    
    // Thickness visual overrides
    if (frameThickness === 'thin') {
      liveFrame.style.borderWidth = '10px';
    } else if (frameThickness === 'thick') {
      liveFrame.style.borderWidth = '32px';
    } else {
      liveFrame.style.borderWidth = '20px';
    }

    if (frameStyle === 'acrylic') {
      acrylicStuds.style.display = 'block';
      roomAcrylicStuds.style.display = 'block';
      liveMat.style.padding = '0px';
      liveMat.className = 'mat-board mat-swatch-white';
      
      // De-active matting sliders
      matWidthSlider.disabled = true;
      matMountSelect.disabled = true;
      
      glassGlare.classList.add('active');
      roomGlassClone.classList.add('active');
    } else {
      acrylicStuds.style.display = 'none';
      roomAcrylicStuds.style.display = 'none';
      matWidthSlider.disabled = false;
      matMountSelect.disabled = false;
      
      // Apply mat margins
      const matPadding = matWidth > 0 ? (matWidth * 16) : 0;
      liveMat.style.padding = `${matPadding}px`;
      
      if (matColor === 'custom') {
        liveMat.style.backgroundColor = state.config.matColorCustom;
        liveMat.className = 'mat-board';
      } else {
        liveMat.style.backgroundColor = '';
        liveMat.className = `mat-board mat-swatch-${matColor}`;
      }
      
      // Glare glare reflections toggle
      if (state.config.glassType === 'glare-free') {
        glassGlare.classList.remove('active');
        roomGlassClone.classList.remove('active');
      } else {
        glassGlare.classList.add('active');
        roomGlassClone.classList.add('active');
      }
    }

    // Apply border sizing
    if (borderStyle !== 'none' && borderWidth > 0) {
      const borderPx = borderWidth * 14;
      photoCanvas.style.border = `${borderPx}px solid ${getBorderColorHex(borderStyle)}`;
    } else {
      photoCanvas.style.border = 'none';
    }

    // Sync elements summaries
    summarySize.textContent = `${width}" × ${height}"`;
    summaryStyle.textContent = `${state.config.frameName} (${frameThickness}, ${state.config.frameTexture})`;
    summaryMat.textContent = state.config.matMountType === 'none' ? 'No Matting' : `${matWidth}" ${state.config.matColorName}`;
    summaryBorder.textContent = borderStyle === 'none' ? 'No Border' : `${borderWidth}" ${borderStyle}`;
    summaryGlass.textContent = state.config.glassType === 'standard' ? 'Standard Acrylic' : 
                          state.config.glassType === 'premium' ? 'Float Glass' :
                          state.config.glassType === 'glare-free' ? 'Anti-Glare' : 'UV Protection';
    
    // Copy variables to visualizer wall clone
    mirrorToRoomMockup(displayWidth, displayHeight);
    applyImageAdjustStyles();
  }

  function getBorderColorHex(style) {
    if (style === 'white') return '#fcfcfc';
    if (style === 'black') return '#212121';
    if (style === 'cream') return '#f5f2eb';
    return state.config.borderColor;
  }

  function mirrorToRoomMockup(widthPx, heightPx) {
    const { width, matWidth, matColor, frameStyle, frameThickness, borderStyle, borderWidth } = state.config;
    
    // Scale size multiplier relative to real wall coordinates
    const scaleFactor = width / 12;
    let roomMultiplier = 0.4;
    
    if (state.selectedRoom === 'bedroom') roomMultiplier = 0.35;
    if (state.selectedRoom === 'office') roomMultiplier = 0.45;
    if (state.selectedRoom === 'hallway') roomMultiplier = 0.32;
    
    const finalScale = roomMultiplier * scaleFactor;
    roomFramePositioner.style.transform = `translate(-50%, -50%) scale(${finalScale})`;
    
    // Sync styles
    roomFrameClone.style.width = `${widthPx}px`;
    roomFrameClone.style.height = `${heightPx}px`;
    roomFrameClone.className = `frame-wrapper frame-${frameStyle}`;
    
    if (frameThickness === 'thin') roomFrameClone.style.borderWidth = '10px';
    else if (frameThickness === 'thick') roomFrameClone.style.borderWidth = '32px';
    else roomFrameClone.style.borderWidth = '20px';

    if (frameStyle === 'acrylic') {
      roomMatClone.style.padding = '0px';
      roomMatClone.className = 'mat-board mat-swatch-white';
    } else {
      const matPadding = matWidth > 0 ? (matWidth * 16) : 0;
      roomMatClone.style.padding = `${matPadding}px`;
      if (matColor === 'custom') {
        roomMatClone.style.backgroundColor = state.config.matColorCustom;
        roomMatClone.className = 'mat-board';
      } else {
        roomMatClone.style.backgroundColor = '';
        roomMatClone.className = `mat-board mat-swatch-${matColor}`;
      }
    }

    const roomCanvas = roomFrameClone.querySelector('.photo-canvas-container');
    if (borderStyle !== 'none' && borderWidth > 0) {
      const borderPx = borderWidth * 14;
      roomCanvas.style.border = `${borderPx}px solid ${getBorderColorHex(borderStyle)}`;
    } else {
      roomCanvas.style.border = 'none';
    }
  }

  // ----------------------------------------------------
  // 13. Image adjustments & upload checker logic
  // ----------------------------------------------------

  function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      document.querySelectorAll('.sample-photo-btn').forEach(btn => btn.classList.remove('active'));
      
      const dataUrl = event.target.result;
      setupImagePreview(dataUrl);

      // Extract pixel sizes to simulate quality check
      const tempImg = new Image();
      tempImg.onload = () => {
        runQualityChecker(tempImg.width, tempImg.height);
      };
      tempImg.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function selectSampleArt(btnNode, src) {
    document.querySelectorAll('.sample-photo-btn').forEach(b => b.classList.remove('active'));
    btnNode.classList.add('active');
    setupImagePreview(src);
    
    // Sample vectors are perfect density
    runQualityChecker(3800, 3800);
  }

  function setupImagePreview(src) {
    state.config.imageSrc = src;
    
    if (src === 'abstract' || src === 'portrait') {
      state.config.imageType = 'svg';
      
      let svgContent = '';
      if (src === 'abstract') {
        svgContent = `
          <svg viewBox="0 0 100 100" width="100%" height="100%">
            <rect width="100" height="100" fill="#f3efe8"/>
            <circle cx="50" cy="50" r="35" fill="#c28269" opacity="0.8"/>
            <path d="M20 70 C40 40, 60 40, 80 70 Z" fill="#737d65"/>
            <circle cx="70" cy="30" r="10" fill="#c09956"/>
          </svg>
        `;
      } else {
        svgContent = `
          <svg viewBox="0 0 100 100" width="100%" height="100%">
            <rect width="100" height="100" fill="#e9e5df"/>
            <path d="M50 30 A18 18 0 0 1 50 66 A18 18 0 0 1 50 30" fill="#6b6862"/>
            <path d="M15 90 C15 70, 30 65, 50 65 C70 65, 85 70, 85 90" fill="#6b6862"/>
          </svg>
        `;
      }

      photoCanvas.innerHTML = svgContent + `<div class="glass-reflection" id="glass-glare"></div>`;
      
      const roomCanvas = roomFrameClone.querySelector('.photo-canvas-container');
      roomCanvas.innerHTML = svgContent + `<div class="glass-reflection" id="room-glass-clone"></div>`;
      
      cropHintText.style.display = 'none';
      adjustToolbar.style.opacity = '0.3';
      adjustToolbar.style.pointerEvents = 'none';
    } else {
      state.config.imageType = 'image';
      
      previewImage.src = src;
      roomImageClone.src = src;
      
      // Restore templates
      photoCanvas.innerHTML = '';
      photoCanvas.appendChild(previewImage);
      photoCanvas.appendChild(glassGlare);

      const roomCanvas = roomFrameClone.querySelector('.photo-canvas-container');
      roomCanvas.innerHTML = '';
      roomCanvas.appendChild(roomImageClone);
      roomCanvas.appendChild(roomGlassClone);

      cropHintText.style.display = 'flex';
      adjustToolbar.style.opacity = '1';
      adjustToolbar.style.pointerEvents = 'auto';

      previewImage.onload = () => {
        centerImageInCanvas();
      };
      if (previewImage.complete) {
        centerImageInCanvas();
      }
    }
  }

  function centerImageInCanvas() {
    if (state.config.imageType !== 'image') return;
    const canvasWidth = photoCanvas.clientWidth;
    const canvasHeight = photoCanvas.clientHeight;
    
    const imgWidth = previewImage.naturalWidth;
    const imgHeight = previewImage.naturalHeight;
    
    const canvasRatio = canvasWidth / canvasHeight;
    const imgRatio = imgWidth / imgHeight;
    
    let scale = 1.0;
    if (imgRatio > canvasRatio) {
      scale = canvasHeight / imgHeight;
    } else {
      scale = canvasWidth / imgWidth;
    }
    
    state.config.cropScale = scale;
    state.config.cropX = 0;
    state.config.cropY = 0;
    state.config.cropRotation = 0;
    
    zoomSlider.value = scale;
    applyImageAdjustStyles();
  }

  function applyImageAdjustStyles() {
    if (state.config.imageType !== 'image') return;
    
    const { cropX, cropY, cropScale, cropRotation, filterBrightness, filterContrast, filterSaturation } = state.config;
    
    const transform = `translate(${cropX}px, ${cropY}px) scale(${cropScale}) rotate(${cropRotation}deg)`;
    const filters = `brightness(${filterBrightness}%) contrast(${filterContrast}%) saturate(${filterSaturation}%)`;
    
    previewImage.style.transform = transform;
    previewImage.style.filter = filters;
    
    roomImageClone.style.transform = transform;
    roomImageClone.style.filter = filters;
  }

  function runQualityChecker(widthPx, heightPx) {
    const inchesWidth = state.config.width;
    const dpi = Math.round(widthPx / inchesWidth);
    
    qualityCheckerAlert.className = 'quality-checker-banner';
    
    if (dpi < 120) {
      qualityCheckerAlert.classList.add('warn');
      qualityAlertText.innerHTML = `⚠️ <strong>Low Print Quality (${widthPx}x${heightPx} px)</strong>. Current density is ${dpi} DPI. For a clean, sharp print, we recommend uploading a higher resolution photo (at least 2000px wide) or selecting a smaller frame size like A5.`;
    } else if (dpi < 220) {
      qualityCheckerAlert.classList.add('perfect');
      qualityAlertText.innerHTML = `✨ <strong>Good Print Quality (${widthPx}x${heightPx} px)</strong>. Density is ${dpi} DPI. Your framed print will render beautifully on standard fine-art paper.`;
    } else {
      qualityCheckerAlert.classList.add('perfect');
      qualityAlertText.innerHTML = `✨ <strong>Excellent Gallery Quality (${widthPx}x${heightPx} px)</strong>. Density is ${dpi} DPI. Perfect for high-contrast, museum-grade giclée output.`;
    }
  }

  function runQualityCheckerForCurrentPhoto() {
    if (state.config.imageType === 'svg') {
      runQualityChecker(3800, 3800);
    } else {
      runQualityChecker(previewImage.naturalWidth || 1600, previewImage.naturalHeight || 1600);
    }
  }

  // ----------------------------------------------------
  // 14. Drag & drop positioning callbacks
  // ----------------------------------------------------

  function startPhotoDrag(e) {
    if (state.config.imageType !== 'image') return;
    state.isDraggingPhoto = true;
    state.dragStart.x = e.clientX - state.config.cropX;
    state.dragStart.y = e.clientY - state.config.cropY;
  }

  function dragPhoto(e) {
    if (!state.isDraggingPhoto) return;
    state.config.cropX = e.clientX - state.dragStart.x;
    state.config.cropY = e.clientY - state.dragStart.y;
    applyImageAdjustStyles();
  }

  function stopPhotoDrag() {
    state.isDraggingPhoto = false;
  }

  function startRoomFrameDrag(e) {
    state.isDraggingRoomFrame = true;
    const rect = roomFramePositioner.getBoundingClientRect();
    state.roomFrameStart = {
      x: e.clientX - rect.left - (rect.width / 2),
      y: e.clientY - rect.top - (rect.height / 2)
    };
  }

  function dragRoomFrame(e) {
    if (!state.isDraggingRoomFrame) return;
    const containerRect = roomWorkspace.getBoundingClientRect();
    
    let left = e.clientX - containerRect.left - state.roomFrameStart.x;
    let top = e.clientY - containerRect.top - state.roomFrameStart.y;
    
    let pctLeft = (left / containerRect.width) * 100;
    let pctTop = (top / containerRect.height) * 100;
    
    // Clamp bounds
    pctLeft = Math.max(10, Math.min(90, pctLeft));
    pctTop = Math.max(12, Math.min(82, pctTop));
    
    roomFramePositioner.style.left = `${pctLeft}%`;
    roomFramePositioner.style.top = `${pctTop}%`;
  }

  function stopRoomFrameDrag() {
    state.isDraggingRoomFrame = false;
  }

  // ----------------------------------------------------
  // 15. Pricing Engines (Instants Updates)
  // ----------------------------------------------------

  function calculatePrice() {
    const { basePrice, frameBasePrice, matMountType, matWidth, borderStyle, borderWidth, glassPrice } = state.config;
    
    // Base Frame cost scaled relative to perimeter inches (base standard = 12x12 = 48)
    const perimeter = 2 * (state.config.width + state.config.height);
    const scaledFramePrice = Math.round(frameBasePrice * (perimeter / 48));
    state.config.framePrice = scaledFramePrice;

    // Mat mount color price
    let matCost = 0;
    if (matMountType === 'white' || matMountType === 'black') matCost = 150;
    else if (matMountType === 'custom') matCost = 250;

    // Border premium
    let borderCost = 0;
    if (borderStyle !== 'none') {
      borderCost = Math.round(borderWidth * 150);
      if (borderStyle === 'custom') borderCost += 100;
    }

    // Multiply overall values by dynammic admin slider rate
    const subtotal = basePrice + scaledFramePrice + matCost + borderCost + glassPrice;
    const finalTotal = Math.round(subtotal * state.pricingRates.multiplier);
    
    state.config.totalPrice = finalTotal;

    // Sync UI elements
    totalPriceDisplay.textContent = `₹${finalTotal.toLocaleString('en-IN')}`;
    priceBreakdownText.textContent = `Base: ₹${basePrice} + Frame: ₹${scaledFramePrice}` +
      (matCost > 0 ? ` + Mat: ₹${matCost}` : '') +
      (borderCost > 0 ? ` + Border: ₹${borderCost}` : '') +
      (glassPrice > 0 ? ` + Glass: ₹${glassPrice}` : '');
  }

  // ----------------------------------------------------
  // 16. Compare Screen Layouts
  // ----------------------------------------------------

  function initCompareView() {
    // Copy current Customizer Config as Configuration A
    state.compareConfig = { ...state.config };

    // Render A static elements
    renderCompareColA();
    
    // Set initial selectors for B
    compareMaterialSelectB.value = state.compareConfig.frameStyle;
    compareMatSelectB.value = state.compareConfig.matColor;
    compareSizeSelectB.value = state.compareConfig.size;

    calculateComparePrices();
    renderCompareColB();
  }

  function renderCompareColA() {
    const { width, height, frameStyle, frameThickness, frameTexture, matWidth, matColor, borderStyle, borderWidth, glassType } = state.config;
    
    const aspectRatio = width / height;
    let wPx = 180;
    let hPx = wPx / aspectRatio;
    if (hPx > 200) { hPx = 200; wPx = hPx * aspectRatio; }
    
    compareFrameA.style.width = `${wPx}px`;
    compareFrameA.style.height = `${hPx}px`;
    compareFrameA.className = `frame-wrapper frame-${frameStyle}`;
    compareFrameA.style.borderWidth = frameThickness === 'thin' ? '8px' : frameThickness === 'thick' ? '20px' : '12px';

    if (frameStyle === 'acrylic') {
      compareMatA.style.padding = '0px';
      compareMatA.className = 'mat-board mat-swatch-white';
      compareGlassA.classList.add('active');
    } else {
      compareMatA.style.padding = matWidth > 0 ? `${matWidth * 10}px` : '0px';
      if (matColor === 'custom') {
        compareMatA.style.backgroundColor = state.config.matColorCustom;
        compareMatA.className = 'mat-board';
      } else {
        compareMatA.style.backgroundColor = '';
        compareMatA.className = `mat-board mat-swatch-${matColor}`;
      }
      if (glassType === 'glare-free') compareGlassA.classList.remove('active');
      else compareGlassA.classList.add('active');
    }

    const canvas = compareFrameA.querySelector('.photo-canvas-container');
    if (borderStyle !== 'none' && borderWidth > 0) {
      canvas.style.border = `${borderWidth * 8}px solid ${getBorderColorHex(borderStyle)}`;
    } else {
      canvas.style.border = 'none';
    }

    if (state.config.imageType === 'svg') {
      setupSvgInCanvas(canvas, state.config.imageSrc, 'compare-glass-a');
    } else {
      compareImgA.src = state.config.imageSrc;
      canvas.innerHTML = '';
      canvas.appendChild(compareImgA);
      canvas.appendChild(compareGlassA);
      
      const { cropX, cropY, cropScale, cropRotation, filterBrightness, filterContrast, filterSaturation } = state.config;
      compareImgA.style.transform = `translate(${cropX*0.5}px, ${cropY*0.5}px) scale(${cropScale*0.5}) rotate(${cropRotation}deg)`;
      compareImgA.style.filter = `brightness(${filterBrightness}%) contrast(${filterContrast}%) saturate(${filterSaturation}%)`;
    }

    // Detail text
    compareDetailsA.innerHTML = `
      <strong>₹${state.config.totalPrice.toLocaleString('en-IN')}</strong><br>
      • Sizing: ${width} × ${height} inches<br>
      • Material: ${state.config.frameName} (${frameThickness})<br>
      • Mount/Mat: ${state.config.matMountType === 'none' ? 'None' : `${matWidth}" ${state.config.matColorName}`}<br>
      • Print Border: ${borderStyle === 'none' ? 'None' : `${borderWidth}" ${borderStyle}`}<br>
      • Glass Treatment: ${glassType.toUpperCase()}
    `;
  }

  function renderCompareColB() {
    const { width, height, frameStyle, frameThickness, frameTexture, matWidth, matColor, borderStyle, borderWidth, glassType } = state.compareConfig;
    
    const aspectRatio = width / height;
    let wPx = 180;
    let hPx = wPx / aspectRatio;
    if (hPx > 200) { hPx = 200; wPx = hPx * aspectRatio; }
    
    compareFrameB.style.width = `${wPx}px`;
    compareFrameB.style.height = `${hPx}px`;
    compareFrameB.className = `frame-wrapper frame-${frameStyle}`;
    compareFrameB.style.borderWidth = frameThickness === 'thin' ? '8px' : frameThickness === 'thick' ? '20px' : '12px';

    if (frameStyle === 'acrylic') {
      compareMatB.style.padding = '0px';
      compareMatB.className = 'mat-board mat-swatch-white';
      compareGlassB.classList.add('active');
    } else {
      compareMatB.style.padding = matWidth > 0 ? `${matWidth * 10}px` : '0px';
      if (matColor === 'custom') {
        compareMatB.style.backgroundColor = state.config.matColorCustom;
        compareMatB.className = 'mat-board';
      } else {
        compareMatB.style.backgroundColor = '';
        compareMatB.className = `mat-board mat-swatch-${matColor}`;
      }
      if (glassType === 'glare-free') compareGlassB.classList.remove('active');
      else compareGlassB.classList.add('active');
    }

    const canvas = compareFrameB.querySelector('.photo-canvas-container');
    if (borderStyle !== 'none' && borderWidth > 0) {
      canvas.style.border = `${borderWidth * 8}px solid ${getBorderColorHex(borderStyle)}`;
    } else {
      canvas.style.border = 'none';
    }

    if (state.compareConfig.imageType === 'svg') {
      setupSvgInCanvas(canvas, state.compareConfig.imageSrc, 'compare-glass-b');
    } else {
      compareImgB.src = state.compareConfig.imageSrc;
      canvas.innerHTML = '';
      canvas.appendChild(compareImgB);
      canvas.appendChild(compareGlassB);
      
      const { cropX, cropY, cropScale, cropRotation, filterBrightness, filterContrast, filterSaturation } = state.compareConfig;
      compareImgB.style.transform = `translate(${cropX*0.5}px, ${cropY*0.5}px) scale(${cropScale*0.5}) rotate(${cropRotation}deg)`;
      compareImgB.style.filter = `brightness(${filterBrightness}%) contrast(${filterContrast}%) saturate(${filterSaturation}%)`;
    }

    // Detail text
    compareDetailsB.innerHTML = `
      <strong>₹${state.compareConfig.totalPrice.toLocaleString('en-IN')}</strong><br>
      • Sizing: ${width} × ${height} inches<br>
      • Material: ${state.compareConfig.frameName} (${frameThickness})<br>
      • Mount/Mat: ${state.compareConfig.matMountType === 'none' ? 'None' : `${matWidth}" ${state.compareConfig.matColorName}`}<br>
      • Print Border: ${borderStyle === 'none' ? 'None' : `${borderWidth}" ${borderStyle}`}<br>
      • Glass Treatment: ${glassType.toUpperCase()}
    `;
  }

  function setupSvgInCanvas(canvasNode, src, glassId) {
    let markup = '';
    if (src === 'abstract') {
      markup = `
        <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
          <rect width="100" height="100" fill="#f3efe8"/>
          <circle cx="50" cy="50" r="35" fill="#c28269" opacity="0.8"/>
          <path d="M20 70 C40 40, 60 40, 80 70 Z" fill="#737d65"/>
          <circle cx="70" cy="30" r="10" fill="#c09956"/>
        </svg>
      `;
    } else {
      markup = `
        <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
          <rect width="100" height="100" fill="#e9e5df"/>
          <path d="M50 30 A18 18 0 0 1 50 66 A18 18 0 0 1 50 30" fill="#6b6862"/>
          <path d="M15 90 C15 70, 30 65, 50 65 C70 65, 85 70, 85 90" fill="#6b6862"/>
        </svg>
      `;
    }
    canvasNode.innerHTML = markup + `<div class="glass-reflection" id="${glassId}"></div>`;
  }

  function calculateComparePrices() {
    const { basePrice, frameBasePrice, matMountType, matWidth, borderStyle, borderWidth, glassPrice } = state.compareConfig;
    
    const perimeter = 2 * (state.compareConfig.width + state.compareConfig.height);
    const scaledFramePrice = Math.round(frameBasePrice * (perimeter / 48));
    state.compareConfig.framePrice = scaledFramePrice;

    let matCost = 0;
    if (matMountType === 'white' || matMountType === 'black') matCost = 150;
    else if (matMountType === 'custom') matCost = 250;

    let borderCost = 0;
    if (borderStyle !== 'none') {
      borderCost = Math.round(borderWidth * 150);
      if (borderStyle === 'custom') borderCost += 100;
    }

    const subtotal = basePrice + scaledFramePrice + matCost + borderCost + glassPrice;
    state.compareConfig.totalPrice = Math.round(subtotal * state.pricingRates.multiplier);
  }

  function syncCustomizerFormWithState() {
    // Sizing
    sizeOptionsGrid.querySelectorAll('.size-option').forEach(o => {
      if (o.getAttribute('data-size') === state.config.size) o.classList.add('active');
      else o.classList.remove('active');
    });

    if (state.config.size === 'custom') {
      customSizeToggle.checked = true;
      customDimensionsSliders.style.display = 'block';
      sizeOptionsGrid.style.display = 'none';
      customWidthSlider.value = state.config.width;
      customHeightSlider.value = state.config.height;
      customWidthVal.textContent = `${state.config.width} in`;
      customHeightVal.textContent = `${state.config.height} in`;
    } else {
      customSizeToggle.checked = false;
      customDimensionsSliders.style.display = 'none';
      sizeOptionsGrid.style.display = '';
    }

    // Materials style
    styleOptions.forEach(opt => {
      if (opt.getAttribute('data-style') === state.config.frameStyle) opt.classList.add('active');
      else opt.classList.remove('active');
    });

    frameThicknessSelect.value = state.config.frameThickness;
    frameTextureSelect.value = state.config.frameTexture;

    // Mat
    matMountSelect.value = state.config.matMountType;
    if (state.config.matMountType === 'none') {
      matSliderWrap.style.display = 'none';
    } else {
      matSliderWrap.style.display = 'block';
      matWidthSlider.value = state.config.matWidth;
      matWidthVal.textContent = `${state.config.matWidth} in`;
    }

    // Border
    borderStyleSelect.value = state.config.borderStyle;
    if (state.config.borderStyle === 'none') {
      borderSliderWrap.style.display = 'none';
    } else {
      borderSliderWrap.style.display = 'block';
      borderWidthSlider.value = state.config.borderWidth;
      borderWidthVal.textContent = `${state.config.borderWidth} in`;
    }

    // Glass
    glassOptions.forEach(opt => {
      if (opt.getAttribute('data-glass') === state.config.glassType) opt.classList.add('active');
      else opt.classList.remove('active');
    });
  }

  // ----------------------------------------------------
  // 17. Shopping Cart Drawer Renders
  // ----------------------------------------------------

  function toggleCartDrawer() {
    cartDrawer.classList.toggle('active');
    cartOverlay.classList.toggle('active');
  }

  function addCurrentCustomizerToCart() {
    const itemId = 'item_' + Date.now();
    const configCopy = { ...state.config };

    const cartItem = {
      id: itemId,
      title: `Custom ${configCopy.frameName} (${configCopy.width}"x${configCopy.height}")`,
      price: configCopy.totalPrice,
      config: configCopy
    };

    state.cart.push(cartItem);
    saveCartData();
    updateCartUI();
    
    // Slide out drawer
    toggleCartDrawer();
  }

  function saveCartData() {
    localStorage.setItem('printora_cart', JSON.stringify(state.cart));
  }

  function updateCartUI() {
    document.querySelectorAll('.cart-count').forEach(badge => {
      badge.textContent = state.cart.length;
    });

    cartItemsList.innerHTML = '';
    
    if (state.cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="empty-cart-message">
          <span class="empty-cart-icon">🛒</span>
          <p>Your framing basket is empty.</p>
        </div>
      `;
      cartSubtotal.textContent = '₹0';
      cartTotal.textContent = '₹0';
      checkoutBtn.style.opacity = '0.5';
      checkoutBtn.style.pointerEvents = 'none';
      return;
    }

    checkoutBtn.style.opacity = '1';
    checkoutBtn.style.pointerEvents = 'auto';

    let subtotal = 0;

    state.cart.forEach(item => {
      subtotal += item.price;
      
      const itemNode = document.createElement('div');
      itemNode.className = 'cart-item';

      let innerPreviewHtml = '';
      let frameStyleClass = 'frame-walnut';
      let matColorClass = 'mat-swatch-white';
      let matPadding = '6px';
      let detailsHtml = '';

      if (item.config) {
        // Standard Custom Frame Case
        const c = item.config;
        frameStyleClass = `frame-${c.frameStyle}`;
        matColorClass = `mat-swatch-${c.matColor}`;
        matPadding = `${c.matWidth * 3}px`;
        
        if (c.imageType === 'svg') {
          if (c.imageSrc === 'abstract') {
            innerPreviewHtml = `
              <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
                <rect width="100" height="100" fill="#f3efe8"/>
                <circle cx="50" cy="50" r="35" fill="#c28269" opacity="0.8"/>
                <path d="M20 70 C40 40, 60 40, 80 70 Z" fill="#737d65"/>
                <circle cx="70" cy="30" r="10" fill="#c09956"/>
              </svg>
            `;
          } else {
            innerPreviewHtml = `
              <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
                <rect width="100" height="100" fill="#e9e5df"/>
                <path d="M50 30 A18 18 0 0 1 50 66 A18 18 0 0 1 50 30" fill="#6b6862"/>
                <path d="M15 90 C15 70, 30 65, 50 65 C70 65, 85 70, 85 90" fill="#6b6862"/>
              </svg>
            `;
          }
        } else {
          const t = `translate(${c.cropX*0.2}px, ${c.cropY*0.2}px) scale(${c.cropScale*0.2}) rotate(${c.cropRotation}deg)`;
          const f = `brightness(${c.filterBrightness}%) contrast(${c.filterContrast}%) saturate(${c.filterSaturation}%)`;
          innerPreviewHtml = `<img src="${c.imageSrc}" style="transform:${t}; filter:${f}; transform-origin: center center;" alt="Thumb">`;
        }

        detailsHtml = `
          <div class="cart-item-name">${item.title}</div>
          <div class="cart-item-meta">
            Timber: ${c.frameName}<br>
            Mounting: ${c.matMountType === 'none' ? 'No Mat' : `${c.matWidth}" ${c.matColorName}`}<br>
            Glass: ${c.glassType.toUpperCase()}
          </div>
        `;
      } else {
        // Artist Collection Custom Framed Artwork Case
        frameStyleClass = `frame-${item.frameStyle || 'walnut'}`;
        matColorClass = 'mat-swatch-white';
        matPadding = '5px';
        innerPreviewHtml = getArtistSvgContent(item.imageSrc);
        
        detailsHtml = `
          <div class="cart-item-name">${item.title}</div>
          <div class="cart-item-meta" style="color: var(--accent-clay); font-weight: 600; font-size: 11px; margin-bottom: 2px;">
            🎨 Original by ${item.artistName}
          </div>
          <div class="cart-item-meta" style="font-size: 11px; line-height: 1.3;">
            ${item.detailsSummary}
          </div>
        `;
      }

      itemNode.innerHTML = `
        <div class="cart-item-preview">
          <div class="frame-wrapper ${frameStyleClass}" style="width: 60px; height: 60px; border-width: 6px; box-shadow: 0 2px 5px rgba(0,0,0,0.15);">
            <div class="mat-board ${matColorClass}" style="padding: ${matPadding}; width:100%; height:100%;">
              <div class="mat-bevel" style="width:100%; height:100%;">
                <div class="photo-canvas-container" style="width:100%; height:100%;">
                  ${innerPreviewHtml}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="cart-item-details">
          ${detailsHtml}
          <div class="cart-item-price-row">
            <span class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</span>
            <button class="remove-item-btn" data-id="${item.id}">Remove</button>
          </div>
        </div>
      `;

      itemNode.querySelector('.remove-item-btn').addEventListener('click', () => {
        removeCartItem(item.id);
      });

      cartItemsList.appendChild(itemNode);
    });

    cartSubtotal.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
    cartTotal.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
  }

  function removeCartItem(itemId) {
    state.cart = state.cart.filter(item => item.id !== itemId);
    saveCartData();
    updateCartUI();
  }

  // ----------------------------------------------------
  // 18. Checkout Steps Renders
  // ----------------------------------------------------

  function openCheckoutModal() {
    if (state.cart.length === 0) return;
    
    // Close Drawer
    toggleCartDrawer();
    
    // Reset steps
    checkoutStepShipping.classList.add('active');
    checkoutStepShipping.style.display = 'block';
    checkoutStepPayment.classList.remove('active');
    checkoutStepPayment.style.display = 'none';
    checkoutStepProcessing.classList.remove('active');
    checkoutStepProcessing.style.display = 'none';
    
    document.getElementById('checkout-title').textContent = 'Shipping & Order Details';
    closeModalBtn.style.display = 'block';
    giftingWrapCheck.checked = false;
    giftingMessageField.style.display = 'none';
    giftMessageText.value = '';

    updateCheckoutPricingBreakdown();
    
    checkoutModalOverlay.classList.add('active');
  }

  function closeCheckoutModal() {
    checkoutModalOverlay.classList.remove('active');
  }

  function syncPaymentFormPanels() {
    const method = checkoutPaymentSelect.value;
    paymentPanelCard.style.display = method === 'card' ? 'block' : 'none';
    paymentPanelUpi.style.display = method === 'upi' ? 'block' : 'none';
    paymentPanelCod.style.display = method === 'cod' ? 'block' : 'none';
  }

  function updateCheckoutPricingBreakdown() {
    orderSummaryItems.innerHTML = '';
    let total = 0;
    
    state.cart.forEach(item => {
      total += item.price;
      const row = document.createElement('div');
      row.className = 'order-summary-item';
      row.innerHTML = `
        <span>${item.title}</span>
        <span>₹${item.price.toLocaleString('en-IN')}</span>
      `;
      orderSummaryItems.appendChild(row);
    });

    // Check shipping speed cost
    const shippingCost = parseInt(checkoutShippingSelect.options[checkoutShippingSelect.selectedIndex].getAttribute('data-price')) || 0;
    const shippingName = checkoutShippingSelect.options[checkoutShippingSelect.selectedIndex].text.split(' (+')[0].split(' (Free')[0];
    
    total += shippingCost;
    const shipRow = document.createElement('div');
    shipRow.className = 'order-summary-item';
    shipRow.innerHTML = `
      <span>🚚 ${shippingName}</span>
      <span>${shippingCost > 0 ? `₹${shippingCost}` : 'Free'}</span>
    `;
    orderSummaryItems.appendChild(shipRow);

    // Check gifting wrapping
    if (giftingWrapCheck.checked) {
      total += 150;
      const row = document.createElement('div');
      row.className = 'order-summary-item';
      row.innerHTML = `
        <span>🎁 Gift Wrapping & Message Card</span>
        <span>₹150</span>
      `;
      orderSummaryItems.appendChild(row);
    }

    orderSummaryTotal.textContent = `₹${total.toLocaleString('en-IN')}`;
  }

  function completeOrderCheckout() {
    const name = document.getElementById('checkout-name').value;
    const email = document.getElementById('checkout-email').value;
    const phone = document.getElementById('checkout-phone').value;
    const address = document.getElementById('checkout-address').value;
    const city = document.getElementById('checkout-city').value;
    const zip = document.getElementById('checkout-zip').value;
    const payment = checkoutPaymentSelect.value.toUpperCase();
    const isGift = giftingWrapCheck.checked;
    const giftText = giftMessageText.value;

    const orderId = 'PR-' + Math.floor(100000 + Math.random() * 900000);
    const dateString = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

    let subtotal = 0;
    let itemsInvoiceHtml = '';
    const itemNames = [];

    state.cart.forEach(item => {
      subtotal += item.price;
      itemsInvoiceHtml += `\n• ${item.title.padEnd(30)} - ₹${item.price.toString().padStart(5)}`;
      itemNames.push(item.title);
    });

    // Add shipping speed cost to invoice
    const shippingCost = parseInt(checkoutShippingSelect.options[checkoutShippingSelect.selectedIndex].getAttribute('data-price')) || 0;
    const shippingName = checkoutShippingSelect.options[checkoutShippingSelect.selectedIndex].text.split(' (+')[0].split(' (Free')[0];
    
    subtotal += shippingCost;
    if (shippingCost > 0) {
      itemsInvoiceHtml += `\n• ${shippingName.padEnd(30)} - ₹${shippingCost.toString().padStart(5)}`;
    } else {
      itemsInvoiceHtml += `\n• Standard Delivery              - Free`;
    }

    if (isGift) {
      subtotal += 150;
      itemsInvoiceHtml += `\n• Gift Wrapping & Card             - ₹  150`;
    }

    // Save order into tracking state
    const orderObj = {
      id: orderId,
      customerName: name,
      email: email,
      phone: phone,
      address: `${address}, ${city} - ${zip}`,
      payment: payment,
      date: dateString,
      items: itemNames,
      total: subtotal,
      status: 'placed',
      giftWrapped: isGift,
      giftMessage: giftText
    };

    state.orders.push(orderObj);
    localStorage.setItem('printora_orders', JSON.stringify(state.orders));

    // Send order to Django backend database
    fetch('/api/orders/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderObj)
    }).catch(e => console.error("Failed to post order to server:", e));

    // Render success printout
    checkoutModalBody.innerHTML = `
      <div class="success-screen">
        <div class="success-icon">✓</div>
        <h3>Custom Frame Order Received!</h3>
        <p>Thank you for choosing human craftsmanship. We have queued your frame parameters inside our New Delhi workshop workshop.</p>
        
        <div class="invoice-summary">
==========================================
             PRINTORA STUDIO
==========================================
Order ID    : ${orderId}
Date        : ${dateString}
Customer    : ${name}
Phone       : ${phone}
Shipping to : ${address},
              ${city} - ${zip}
Payment     : ${payment}
------------------------------------------
Items Ordered:
${itemsInvoiceHtml}
------------------------------------------
Shipping    : FREE
Grand Total : ₹${subtotal.toLocaleString('en-IN')}
==========================================
     THANK YOU FOR PRESERVING ART
==========================================
        </div>
        
        <p style="font-size:11px; color:var(--text-secondary); margin-top:8px;">You can copy your Order ID <strong>${orderId}</strong> to track assembly updates on the Account page.</p>

        <button class="close-success-btn" id="close-success-btn">Return to Studio</button>
      </div>
    `;

    document.getElementById('checkout-title').textContent = 'Order Placed Successfully!';
    
    // Clear cart
    state.cart = [];
    saveCartData();
    updateCartUI();
    updateAdminOrdersTable();
    updateAdminMetrics();

    document.getElementById('close-success-btn').addEventListener('click', () => {
      closeCheckoutModal();
      navigateTo('studio');
      // Force reload page to restore clean checkout steps
      setTimeout(() => {
        location.reload();
      }, 200);
    });
  }

  // ----------------------------------------------------
  // 19. Account Saved Designs Wishlist
  // ----------------------------------------------------

  async function saveCurrentDesignToAccount() {
    const configCopy = { ...state.config };
    const designId = 'design_' + Date.now();
    const title = `${configCopy.frameName} (${configCopy.width}"x${configCopy.height}") Layout`;
    
    const designObj = {
      id: designId,
      title: title,
      config: configCopy
    };

    state.wishlist.push(designObj);
    localStorage.setItem('printora_wishlist', JSON.stringify(state.wishlist));
    
    updateWishlistUI();
    updateSavedDesignsList();

    // POST to Django backend
    try {
      await fetch('/api/saved-designs/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'aarav@gmail.com', // Default simulated user email
          title: title,
          frameStyle: configCopy.frameStyle,
          matColor: configCopy.matColor,
          glassType: configCopy.glassType,
          printSize: configCopy.size,
          imageSrc: configCopy.imageSrc,
          price: state.config.totalPrice
        })
      });
    } catch (e) {
      console.error("Failed to save configuration to database:", e);
    }
    
    alert("This framing configuration was saved to your Account dashboard designs wishlist.");
  }

  function updateWishlistUI() {
    document.getElementById('wishlist-count').textContent = state.wishlist.length;
  }

  function updateSavedDesignsList() {
    savedDesignsList.innerHTML = '';
    
    if (state.wishlist.length === 0) {
      savedDesignsList.innerHTML = `<p class="no-designs-message">You have no saved custom configurations yet.</p>`;
      return;
    }

    state.wishlist.forEach(design => {
      const c = design.config;
      const card = document.createElement('div');
      card.className = 'saved-design-card';
      
      let thumbnailHtml = '';
      if (c.imageType === 'svg') {
        thumbnailHtml = `
          <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
            <rect width="100" height="100" fill="#EFE7DD"/>
            <circle cx="50" cy="50" r="20" fill="#C28269"/>
          </svg>
        `;
      } else {
        thumbnailHtml = `<img src="${c.imageSrc}" style="object-fit:cover; width:100%; height:100%;">`;
      }

      card.innerHTML = `
        <div class="saved-design-thumb">
          <div class="frame-wrapper frame-${c.frameStyle}" style="width:44px; height:44px; border-width:3px !important; padding:3px;">
            <div class="photo-canvas-container">
              ${thumbnailHtml}
            </div>
          </div>
        </div>
        <div class="saved-design-info">
          <div class="saved-design-title">${design.title}</div>
          <div class="saved-design-desc">Timber: ${c.frameName} • Sizing: ${c.width}x${c.height}" • Price: ₹${c.totalPrice}</div>
          <div class="saved-design-actions">
            <button class="saved-design-btn apply" data-id="${design.id}">Apply Design</button>
            <button class="saved-design-btn remove" data-id="${design.id}">Remove</button>
          </div>
        </div>
      `;

      card.querySelector('.apply').addEventListener('click', () => {
        state.config = { ...state.config, ...c };
        syncCustomizerFormWithState();
        calculatePrice();
        updatePreviewUI();
        navigateTo('studio');
      });

      card.querySelector('.remove').addEventListener('click', () => {
        state.wishlist = state.wishlist.filter(d => d.id !== design.id);
        localStorage.setItem('printora_wishlist', JSON.stringify(state.wishlist));
        updateWishlistUI();
        updateSavedDesignsList();
      });

      savedDesignsList.appendChild(card);
    });
  }

  // ----------------------------------------------------
  // 20. Order Tracking search engine
  // ----------------------------------------------------

  async function runOrderTrackingSearch() {
    const query = orderTrackingSearchInput.value.trim().toUpperCase();
    if (!query) {
      alert("Please enter an Order ID starting with PR-");
      return;
    }

    let order = state.orders.find(o => o.id === query);
    
    if (!order) {
      try {
        const response = await fetch(`/api/orders/track/${query}/`);
        if (response.ok) {
          order = await response.json();
          state.orders.push(order);
        }
      } catch (e) {
        console.error("Error fetching order tracking info from server:", e);
      }
    }

    if (!order) {
      alert("Order ID not found. Try searching for PR-829312 or PR-410928");
      trackingStatusDisplay.style.display = 'none';
      return;
    }

    renderTrackingStatus(order);
  }

  function renderTrackingStatus(order) {
    trackingStatusDisplay.innerHTML = '';
    trackingStatusDisplay.style.display = 'block';

    const statusSteps = [
      { key: 'placed', label: 'Order Registered', desc: 'Framing parameters queued inside assembly database.' },
      { key: 'framing', label: 'Hand-Joining Timber', desc: 'Carpenters are cutting and mitring authentic wood logs.' },
      { key: 'shipped', label: 'Crated & Shipped', desc: 'Crate registered with logistics partner. Transit insurance active.' },
      { key: 'delivered', label: 'Delivered', desc: 'Package dropped off at customer address.' }
    ];

    let currentStepIndex = 0;
    if (order.status === 'framing') currentStepIndex = 1;
    else if (order.status === 'shipped') currentStepIndex = 2;
    else if (order.status === 'delivered') currentStepIndex = 3;

    const list = document.createElement('ul');
    list.className = 'progress-steps-list';

    statusSteps.forEach((step, idx) => {
      const isCompleted = idx < currentStepIndex;
      const isActive = idx === currentStepIndex;
      
      const item = document.createElement('li');
      item.className = 'progress-step-item';
      if (isCompleted) item.classList.add('completed');
      if (isActive) item.classList.add('active');

      item.innerHTML = `
        <div class="step-indicator-circle">
          ${isCompleted ? '✓' : idx+1}
        </div>
        <div class="step-details">
          <h5>${step.label}</h5>
          <p>${step.desc}</p>
        </div>
      `;
      list.appendChild(item);
    });

    trackingStatusDisplay.appendChild(list);
  }

  // ----------------------------------------------------
  // 21. Admin Workshop Controls Dashboard
  // ----------------------------------------------------

  function updateAdminMetrics() {
    let sales = 0;
    state.orders.forEach(o => {
      sales += o.total;
    });

    adminTotalSalesDisplay.textContent = `₹${sales.toLocaleString('en-IN')}`;
    adminOrdersCountDisplay.textContent = state.orders.length;
  }

  function updateAdminOrdersTable() {
    adminOrdersTbody.innerHTML = '';
    
    state.orders.forEach(order => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><strong>${order.id}</strong></td>
        <td>${order.customerName}<br><span style="color:var(--text-secondary);font-size:10px;">${order.phone}</span></td>
        <td>${order.payment}</td>
        <td>₹${order.total.toLocaleString('en-IN')}</td>
        <td><span class="admin-badge-status ${order.status}">${order.status.toUpperCase()}</span></td>
        <td>
          ${order.status !== 'delivered' ? 
            `<button class="admin-advance-btn" data-id="${order.id}">Advance Status</button>` : 
            `<span style="color:var(--accent-sage-dark); font-weight:600;">Complete</span>`
          }
        </td>
      `;

      const btn = row.querySelector('.admin-advance-btn');
      if (btn) {
        btn.addEventListener('click', () => {
          advanceOrderStatus(order.id);
        });
      }

      adminOrdersTbody.appendChild(row);
    });
  }

  function advanceOrderStatus(orderId) {
    const order = state.orders.find(o => o.id === orderId);
    if (!order) return;

    if (order.status === 'placed') order.status = 'framing';
    else if (order.status === 'framing') order.status = 'shipped';
    else if (order.status === 'shipped') order.status = 'delivered';

    localStorage.setItem('printora_orders', JSON.stringify(state.orders));
    updateAdminOrdersTable();
    updateAdminMetrics();

    // If currently displaying this tracked order on Account tracking, refresh it!
    if (orderTrackingSearchInput.value.trim().toUpperCase() === orderId) {
      renderTrackingStatus(order);
    }
  }

  // ----------------------------------------------------
  // 22. Shop catalog renders
  // ----------------------------------------------------

  function renderCatalog(items = catalogProducts) {
    const grid = document.getElementById('catalog-grid');
    grid.innerHTML = '';

    if (items.length === 0) {
      grid.innerHTML = `<p style="grid-column: span 3; font-style:italic; color:var(--text-secondary); text-align:center; padding:40px 0;">No matching products found.</p>`;
      return;
    }

    items.forEach(product => {
      const card = document.createElement('div');
      card.className = 'product-card';

      let innerPreviewHtml = '';
      const c = product.config;
      if (product.imageType === 'svg') {
        if (product.imageSrc === 'abstract') {
          innerPreviewHtml = `
            <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
              <rect width="100" height="100" fill="#f3efe8"/>
              <circle cx="50" cy="50" r="35" fill="#c28269" opacity="0.8"/>
              <path d="M20 70 C40 40, 60 40, 80 70 Z" fill="#737d65"/>
              <circle cx="70" cy="30" r="10" fill="#c09956"/>
            </svg>
          `;
        } else {
          innerPreviewHtml = `
            <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
              <rect width="100" height="100" fill="#e9e5df"/>
              <path d="M50 30 A18 18 0 0 1 50 66 A18 18 0 0 1 50 30" fill="#6b6862"/>
              <path d="M15 90 C15 70, 30 65, 50 65 C70 65, 85 70, 85 90" fill="#6b6862"/>
            </svg>
          `;
        }
      } else {
        innerPreviewHtml = `<img src="${product.imageSrc}" style="object-fit:cover; width:100%; height:100%;" alt="Thumb">`;
      }

      card.innerHTML = `
        <button class="wishlist-toggle-btn" data-id="${product.id}" title="Save to designs list">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>

        <div class="product-img-box">
          <div class="frame-wrapper frame-${c.frameStyle}">
            <div class="mat-board mat-swatch-${c.matColor || 'white'}" style="padding: ${c.matWidth ? (c.matWidth*8) : 0}px;">
              <div class="mat-bevel">
                <div class="photo-canvas-container">
                  ${innerPreviewHtml}
                </div>
              </div>
            </div>
          </div>
          <div class="quick-preview-overlay">
            <button class="quick-preview-btn" data-id="${product.id}">Quick Configure</button>
          </div>
        </div>

        <div class="product-name">${product.title}</div>
        <div class="product-spec">${c.width}"x${c.height}" • ${c.frameName} • ${c.matWidth > 0 ? `${c.matWidth}" Mat` : 'No Matting'}</div>
        
        <div class="product-rating-row">
          <span class="stars">★★★★★</span>
          <span>(${product.reviews} reviews)</span>
        </div>

        <div class="product-card-footer">
          <span class="product-price">₹${product.price}</span>
          <button class="product-add-cart-btn" data-id="${product.id}">Add to Cart</button>
        </div>
      `;

      // Wishlist toggle event
      const wishBtn = card.querySelector('.wishlist-toggle-btn');
      const isWished = state.wishlist.some(d => d.id === product.id);
      if (isWished) wishBtn.classList.add('wished');
      wishBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleProductWishlist(product.id, wishBtn);
      });

      // Quick Preview customize click
      card.querySelector('.quick-preview-btn').addEventListener('click', () => {
        loadCatalogProductToStudio(product.id);
      });

      // Catalog add directly to cart
      card.querySelector('.product-add-cart-btn').addEventListener('click', () => {
        addCatalogItemToCart(product.id);
      });

      grid.appendChild(card);
    });
  }

  function filterCatalogByCategory(category) {
    if (category === 'all') {
      renderCatalog(catalogProducts);
      document.getElementById('shop-count-text').textContent = `Showing 9 curated options`;
    } else {
      const filtered = catalogProducts.filter(p => p.category === category);
      renderCatalog(filtered);
      document.getElementById('shop-count-text').textContent = `Showing ${filtered.length} matching options`;
    }
  }

  function filterCatalogBySearch(query) {
    const filtered = catalogProducts.filter(p => p.title.toLowerCase().includes(query) || p.category.toLowerCase().includes(query));
    renderCatalog(filtered);
    document.getElementById('shop-count-text').textContent = `Search results for "${query}": ${filtered.length} found`;
  }

  function toggleProductWishlist(productId, btnNode) {
    const product = catalogProducts.find(p => p.id === productId);
    if (!product) return;

    const idx = state.wishlist.findIndex(d => d.id === productId);
    if (idx !== -1) {
      state.wishlist.splice(idx, 1);
      btnNode.classList.remove('wished');
    } else {
      // Save product configuration as a saved layout
      state.wishlist.push({
        id: product.id,
        title: product.title,
        config: {
          ...state.config,
          ...product.config,
          imageSrc: product.imageSrc,
          imageType: product.imageType,
          totalPrice: product.price
        }
      });
      btnNode.classList.add('wished');
    }

    localStorage.setItem('printora_wishlist', JSON.stringify(state.wishlist));
    updateWishlistUI();
    updateSavedDesignsList();
  }

  function addCatalogItemToCart(productId) {
    const product = catalogProducts.find(p => p.id === productId);
    if (!product) return;

    const cartItem = {
      id: 'catalog_item_' + Date.now(),
      title: product.title,
      price: product.price,
      config: {
        ...state.config,
        ...product.config,
        imageSrc: product.imageSrc,
        imageType: product.imageType,
        totalPrice: product.price
      }
    };

    state.cart.push(cartItem);
    saveCartData();
    updateCartUI();
    toggleCartDrawer();
  }

  function loadCatalogProductToStudio(productId) {
    const product = catalogProducts.find(p => p.id === productId);
    if (!product) return;

    const c = product.config;
    
    // Copy configurations
    state.config = {
      ...state.config,
      ...c,
      imageSrc: product.imageSrc,
      imageType: product.imageType,
      cropX: 0,
      cropY: 0,
      cropScale: 1.0,
      cropRotation: 0,
      filterBrightness: 100,
      filterContrast: 100,
      filterSaturation: 100
    };

    // Calculate dynamic frame premium based on standard sizes database
    state.config.basePrice = state.pricingRates.sizes[c.size] || 1600;
    state.config.frameBasePrice = state.pricingRates.frames[c.frameStyle] || 750;

    syncCustomizerFormWithState();
    calculatePrice();
    updatePreviewUI();
    navigateTo('studio');
  }

  function loadPresetToStudio(presetKey) {
    const preset = presets[presetKey];
    if (!preset) return;

    state.config = {
      ...state.config,
      ...preset,
      cropX: 0,
      cropY: 0,
      cropScale: 1.0,
      cropRotation: 0,
      filterBrightness: 100,
      filterContrast: 100,
      filterSaturation: 100
    };

    // Base pricing loading
    state.config.basePrice = state.pricingRates.sizes[preset.size] || 1600;
    state.config.frameBasePrice = state.pricingRates.frames[preset.frameStyle] || 750;

    syncCustomizerFormWithState();
    calculatePrice();
    updatePreviewUI();
    navigateTo('studio');
  }

  // ----------------------------------------------------
  // 17. Artist Collection Feature Logic
  // ----------------------------------------------------

  function renderArtistCatalog(items = artistProducts) {
    artistCatalogGrid.innerHTML = '';
    
    items.forEach(item => {
      const artist = artists[item.artistId];
      const card = document.createElement('div');
      card.className = 'product-card';
      
      const frameClass = `frame-${item.defaultConfig.frameStyle}`;
      const isLandscape = item.orientation === 'landscape';
      const isSquare = item.orientation === 'square';
      
      let widthStyle = '150px';
      let heightStyle = '200px';
      if (isLandscape) {
        widthStyle = '200px';
        heightStyle = '150px';
      } else if (isSquare) {
        widthStyle = '170px';
        heightStyle = '170px';
      }
      
      card.innerHTML = `
        <div class="product-preview-box">
          <div class="frame-wrapper ${frameClass}" style="width: ${widthStyle}; height: ${heightStyle}; border-width: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.15);">
            <div class="mat-board mat-swatch-white" style="padding: 10px; width:100%; height:100%;">
              <div class="mat-bevel" style="width:100%; height:100%;">
                <div class="photo-canvas-container" style="width:100%; height:100%;">
                  ${getArtistSvgContent(item.imageSrc)}
                  <div class="glass-reflection active"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="product-info-box">
          <div class="product-header-row">
            <h3 class="product-title" style="margin-bottom: 2px;">${item.title}</h3>
            <span class="product-rating">★ 4.9</span>
          </div>
          <span style="font-size:12px; font-weight:600; color:var(--accent-clay); text-transform:uppercase; letter-spacing:0.5px; display:block; margin-bottom:8px;">By ${artist.name}</span>
          <p style="font-size: 11px; color: var(--text-secondary); line-height: 1.4; height: 32px; overflow: hidden; margin-bottom: 12px;">${item.medium} • Series ${item.year}</p>
          <div class="product-footer-row" style="margin-top: auto;">
            <div class="product-price-col">
              <span class="price-lbl">Ready-framed from</span>
              <span class="price-val">₹${item.price.toLocaleString('en-IN')}</span>
            </div>
            <div class="product-actions-col" style="display:flex; gap:6px;">
              <button class="btn btn-secondary open-artist-details-btn" data-id="${item.id}" style="padding: 6px 10px; font-size:10.5px; height:auto; text-transform:uppercase; letter-spacing:0.5px;">Certificate</button>
              <button class="btn btn-primary artist-direct-cart-btn" data-id="${item.id}" style="padding: 6px 10px; font-size:10.5px; height:auto; text-transform:uppercase; letter-spacing:0.5px;">Add</button>
            </div>
          </div>
        </div>
      `;
      artistCatalogGrid.appendChild(card);
    });

    // Bind event listeners for generated cards
    const certBtns = artistCatalogGrid.querySelectorAll('.open-artist-details-btn');
    certBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        openArtistProductModal(id);
      });
    });

    const addBtns = artistCatalogGrid.querySelectorAll('.artist-direct-cart-btn');
    addBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        addArtistProductToCartDirect(id);
      });
    });
  }

  function filterArtistProducts() {
    const artistVal = filterArtist.value;
    const styleVal = filterArtStyle.value;
    const categoryVal = filterArtCategory.value;
    const orientationVal = filterArtOrientation.value;

    const filtered = artistProducts.filter(item => {
      if (artistVal !== 'all' && item.artistId !== artistVal) return false;
      if (styleVal !== 'all' && item.style !== styleVal) return false;
      if (categoryVal !== 'all' && item.category !== categoryVal) return false;
      if (orientationVal !== 'all' && item.orientation !== orientationVal) return false;
      return true;
    });

    signatureCountText.textContent = `Showing ${filtered.length} signed artwork${filtered.length === 1 ? '' : 's'}`;
    renderArtistCatalog(filtered);
  }

  function openArtistProductModal(productId) {
    const product = artistProducts.find(p => p.id === productId);
    if (!product) return;
    const artist = artists[product.artistId];

    state.activeArtistProduct = product;
    state.activeArtistConfig = {
      size: product.defaultConfig.size,
      frameStyle: product.defaultConfig.frameStyle
    };

    // Populate modal controls
    artistModalTitle.textContent = product.title;
    certArtistName.textContent = artist.name;
    certMedium.textContent = product.medium;
    certYear.textContent = product.year;
    certInspirationQuote.textContent = `"${product.inspiration}"`;
    certSignatureSvg.innerHTML = artist.signatureSvg;

    // Load Size and Frame dropdowns
    artistSizeSelect.value = state.activeArtistConfig.size;
    artistFrameSelect.value = state.activeArtistConfig.frameStyle;

    // Populate SVGs inside preview containers
    artistPhotoCanvas.innerHTML = getArtistSvgContent(product.imageSrc) + `<div class="glass-reflection active" id="artist-glass-glare"></div>`;
    artistRoomCanvasClone.innerHTML = getArtistSvgContent(product.imageSrc) + `<div class="glass-reflection active" id="artist-room-glass-clone"></div>`;

    // Reset layout modes
    artistViewStudioBtn.classList.add('active');
    artistViewRoomBtn.classList.remove('active');
    artistStudioWorkspace.style.display = 'flex';
    artistRoomWorkspace.style.display = 'none';

    // Reposition frame on wall
    const pos = artistRoomFramePositioner;
    pos.style.left = '50%';
    pos.style.top = '36%';
    pos.style.transform = 'translate(-50%, -50%) scale(0.32)';

    updateArtistPreviewSizing();
    recalculateArtistProductPrice();

    // Make modal visible
    artistProductModal.classList.add('active');
  }

  function updateArtistPreviewSizing() {
    const frame = artistFrameSelect.value;
    const size = artistSizeSelect.value;
    
    // Set frame style classes
    artistLiveFrame.className = `frame-wrapper frame-${frame}`;
    artistRoomFrameClone.className = `frame-wrapper frame-${frame}`;
    
    // Set aspect ratios dynamically based on portrait, landscape, square
    const product = state.activeArtistProduct;
    let width = 12, height = 12;
    
    if (product.orientation === 'portrait') {
      if (size === 'A5') { width = 6; height = 8; }
      else if (size === 'A4') { width = 8; height = 11; }
      else if (size === 'A3') { width = 11; height = 16; }
      else if (size === '8x10') { width = 8; height = 10; }
      else if (size === '12x18') { width = 12; height = 18; }
      else if (size === '16x20') { width = 16; height = 20; }
    } else if (product.orientation === 'landscape') {
      if (size === 'A5') { width = 8; height = 6; }
      else if (size === 'A4') { width = 11; height = 8; }
      else if (size === 'A3') { width = 16; height = 11; }
      else if (size === '8x10') { width = 10; height = 8; }
      else if (size === '12x18') { width = 18; height = 12; }
      else if (size === '16x20') { width = 20; height = 16; }
    } else { // square
      width = 12; height = 12;
    }
    
    const aspect = width / height;
    let wPx = 220;
    let hPx = wPx / aspect;
    if (hPx > 240) { hPx = 240; wPx = hPx * aspect; }
    
    artistLiveFrame.style.width = `${wPx}px`;
    artistLiveFrame.style.height = `${hPx}px`;
    artistRoomFrameClone.style.width = `${wPx}px`;
    artistRoomFrameClone.style.height = `${hPx}px`;
  }

  function recalculateArtistProductPrice() {
    const size = artistSizeSelect.value;
    const frameStyle = artistFrameSelect.value;

    let base = state.pricingRates.sizes[size] || 1600;
    let frameRate = state.pricingRates.frames[frameStyle] || 750;
    
    // Scale frame rate slightly by sizing perimeters
    let perimeterFactor = 1.0;
    if (size === 'A5') perimeterFactor = 0.7;
    else if (size === 'A4') perimeterFactor = 0.9;
    else if (size === 'A3') perimeterFactor = 1.3;
    else if (size === '12x18') perimeterFactor = 1.2;
    else if (size === '16x20') perimeterFactor = 1.5;
    
    let frameCost = Math.round(frameRate * perimeterFactor);
    let royaltyFee = 500; // Licensed artist royalty markup
    
    let total = Math.round((base + frameCost + royaltyFee) * state.pricingRates.multiplier);
    
    state.activeArtistConfig.price = total;
    state.activeArtistConfig.size = size;
    state.activeArtistConfig.frameStyle = frameStyle;
    
    artistTotalPriceDisplay.textContent = `₹${total.toLocaleString('en-IN')}`;
  }

  function addArtistProductToCart() {
    const product = state.activeArtistProduct;
    const config = state.activeArtistConfig;
    const artist = artists[product.artistId];

    // Frame friendly name
    let frameName = 'Classic Walnut';
    if (config.frameStyle === 'oak') frameName = 'Warm Oak';
    else if (config.frameStyle === 'birch') frameName = 'Light Birch';
    else if (config.frameStyle === 'rustic') frameName = 'Rustic Driftwood';
    else if (config.frameStyle === 'metal-black') frameName = 'Matte Black Metal';
    else if (config.frameStyle === 'metal-white') frameName = 'Matte White Metal';
    else if (config.frameStyle === 'metal-gold') frameName = 'Brass Gold Metal';

    const cartItem = {
      id: 'cart_' + Date.now(),
      title: `"${product.title}" Signed Framed Print`,
      artistName: artist.name,
      price: config.price,
      frameStyle: config.frameStyle,
      imageSrc: product.imageSrc,
      imageType: 'svg',
      detailsSummary: `Licensed Original Print (${config.size}) in ${frameName}. Signature certificate included.`
    };

    state.cart.push(cartItem);
    saveDataToStorage();
    updateCartUI();
    artistProductModal.classList.remove('active');
    toggleCartDrawer();
  }

  function addArtistProductToCartDirect(productId) {
    const product = artistProducts.find(p => p.id === productId);
    if (!product) return;
    const artist = artists[product.artistId];

    let frameName = 'Classic Walnut';
    if (product.defaultConfig.frameStyle === 'oak') frameName = 'Warm Oak';
    else if (product.defaultConfig.frameStyle === 'birch') frameName = 'Light Birch';
    else if (product.defaultConfig.frameStyle === 'rustic') frameName = 'Rustic Driftwood';
    else if (product.defaultConfig.frameStyle === 'metal-black') frameName = 'Matte Black Metal';
    else if (product.defaultConfig.frameStyle === 'metal-white') frameName = 'Matte White Metal';
    else if (product.defaultConfig.frameStyle === 'metal-gold') frameName = 'Brass Gold Metal';

    const cartItem = {
      id: 'cart_' + Date.now(),
      title: `"${product.title}" Signed Framed Print`,
      artistName: artist.name,
      price: product.price,
      frameStyle: product.defaultConfig.frameStyle,
      imageSrc: product.imageSrc,
      imageType: 'svg',
      detailsSummary: `Licensed Original Print (${product.defaultConfig.size}) in ${frameName}. Signature certificate included.`
    };

    state.cart.push(cartItem);
    saveDataToStorage();
    updateCartUI();
    toggleCartDrawer();
  }

  // Room visualizer dragging in Artist Detail Modal
  function startArtistFrameDrag(e) {
    state.isDraggingArtistFrame = true;
    const rect = artistRoomFramePositioner.getBoundingClientRect();
    state.artistFrameStart = {
      x: ((e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0)) - rect.left - (rect.width / 2)),
      y: ((e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0)) - rect.top - (rect.height / 2))
    };
  }

  function dragArtistFrame(e) {
    if (!state.isDraggingArtistFrame) return;
    const containerRect = artistRoomWorkspace.getBoundingClientRect();
    
    const clientX = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : null);
    const clientY = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : null);
    if (clientX === null || clientY === null) return;

    let left = clientX - containerRect.left - state.artistFrameStart.x;
    let top = clientY - containerRect.top - state.artistFrameStart.y;
    
    let pctLeft = (left / containerRect.width) * 100;
    let pctTop = (top / containerRect.height) * 100;
    
    // Clamp bounds
    pctLeft = Math.max(10, Math.min(90, pctLeft));
    pctTop = Math.max(12, Math.min(82, pctTop));
    
    artistRoomFramePositioner.style.left = `${pctLeft}%`;
    artistRoomFramePositioner.style.top = `${pctTop}%`;
  }

  function stopArtistFrameDrag() {
    state.isDraggingArtistFrame = false;
  }

  // Wire up drag listeners for artist preview room
  artistRoomFramePositioner.addEventListener('mousedown', startArtistFrameDrag);
  window.addEventListener('mousemove', dragArtistFrame);
  window.addEventListener('mouseup', stopArtistFrameDrag);

  artistRoomFramePositioner.addEventListener('touchstart', (e) => {
    startArtistFrameDrag(e);
  });
  window.addEventListener('touchmove', (e) => {
    dragArtistFrame(e);
  });
  window.addEventListener('touchend', stopArtistFrameDrag);

  // Launch Launcher
  init();

});
