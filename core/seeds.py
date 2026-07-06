from core.models import Artist, ArtistWork, PricingRate

def seed_data():
    print("Seeding database initial records...")

    # 1. Seed Artists
    artists_data = [
        {
            "id": "art_1",
            "name": "Aarav Dev",
            "bio": "Capturing the mist and textures of the Himalayan valleys using hand-ground natural watercolors on cold-press paper.",
            "style": "watercolor",
            "avatar": "AD",
            "signature_svg": '<svg viewBox="0 0 100 40" fill="none" stroke="%233A506B" stroke-width="2" style="width: 100%; height: 100%;"><path d="M10,25 C20,10 25,35 35,20 C45,5 50,30 65,15 C75,5 80,30 90,20" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        },
        {
            "id": "art_2",
            "name": "Ananya Sen",
            "bio": "Exploring warm terracotta shapes, botanical line illustrations, and minimal textures that bring comfort into modern interior walls.",
            "style": "illustration",
            "avatar": "AS",
            "signature_svg": '<svg viewBox="0 0 100 40" fill="none" stroke="%236B2D5C" stroke-width="2" style="width: 100%; height: 100%;"><path d="M10,20 C25,5 30,35 45,15 C55,0 65,30 75,10 C85,0 90,25 95,15" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        },
        {
            "id": "art_3",
            "name": "Vihaan Mehta",
            "bio": "Recreating structural details, depth, and raw textures using graphite shading and fine-line drafting technical pens.",
            "style": "sketch",
            "avatar": "VM",
            "signature_svg": '<svg viewBox="0 0 100 40" fill="none" stroke="%232B2D42" stroke-width="2" style="width: 100%; height: 100%;"><path d="M15,15 C20,25 25,35 35,15 C45,-5 50,30 60,10 C70,-10 75,25 85,15 C90,10 95,20 98,15" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        }
    ]

    for a in artists_data:
        artist, created = Artist.objects.update_or_create(
            id=a["id"],
            defaults={
                "name": a["name"],
                "bio": a["bio"],
                "style": a["style"],
                "avatar": a["avatar"],
                "signature_svg": a["signature_svg"]
            }
        )
        if created:
            print(f"Created artist: {artist.name}")
        else:
            print(f"Updated artist: {artist.name}")

    # 2. Seed Artist Works (Signature Collection)
    works_data = [
        {
            "id": "art_prod_1",
            "title": "Mist Over Mussoorie",
            "artist_id": "art_1",
            "price": 2800,
            "style": "watercolor",
            "category": "landscape",
            "medium": "Watercolor & Ink on Paper",
            "year": "2026",
            "orientation": "landscape",
            "inspiration": "The early morning fog rolling through the tall pine trees of Mussoorie valley.",
            "image_type": "svg",
            "image_src": "watercolor_mist",
            "default_config": {"size": "A3", "frameStyle": "walnut"}
        },
        {
            "id": "art_prod_2",
            "title": "Terracotta Palm Shadows",
            "artist_id": "art_2",
            "price": 2400,
            "style": "illustration",
            "category": "minimalist",
            "medium": "Digital Giclée Illustration",
            "year": "2025",
            "orientation": "portrait",
            "inspiration": "Combining warm earth tones with organic shadows cast by a tropical palm branch.",
            "image_type": "svg",
            "image_src": "terracotta_palm",
            "default_config": {"size": "A4", "frameStyle": "metal-gold"}
        },
        {
            "id": "art_prod_3",
            "title": "Colaba Heritage Foyer",
            "artist_id": "art_3",
            "price": 3200,
            "style": "sketch",
            "category": "sketch-port",
            "medium": "Fine-Line technical ink & Charcoal",
            "year": "2026",
            "orientation": "portrait",
            "inspiration": "Detailing the arched gateway arches of heritage buildings in South Mumbai.",
            "image_type": "svg",
            "image_src": "colaba_foyer",
            "default_config": {"size": "12x18", "frameStyle": "walnut"}
        },
        {
            "id": "art_prod_4",
            "title": "Vembanad Lake Sunset",
            "artist_id": "art_1",
            "price": 2900,
            "style": "watercolor",
            "category": "landscape",
            "medium": "Watercolor & Ink Wash",
            "year": "2026",
            "orientation": "landscape",
            "inspiration": "A golden twilight reflecting off the tranquil backwaters of Kumarakom.",
            "image_type": "svg",
            "image_src": "lake_sunset",
            "default_config": {"size": "A3", "frameStyle": "oak"}
        },
        {
            "id": "art_prod_5",
            "title": "Sage Botanical Study",
            "artist_id": "art_2",
            "price": 2300,
            "style": "illustration",
            "category": "minimalist",
            "medium": "Digital Botanical Print",
            "year": "2026",
            "orientation": "portrait",
            "inspiration": "Restoring calm using minimalist eucalyptus lines on textured sage backdrops.",
            "image_type": "svg",
            "image_src": "sage_botanical",
            "default_config": {"size": "A4", "frameStyle": "birch"}
        },
        {
            "id": "art_prod_6",
            "title": "Gateway Arch Silhouette",
            "artist_id": "art_3",
            "price": 3500,
            "style": "sketch",
            "category": "sketch-port",
            "medium": "Graphite pencil shading",
            "year": "2025",
            "orientation": "square",
            "inspiration": "A high-contrast study of scale, shadows, and arches on the Arabian Sea front.",
            "image_type": "svg",
            "image_src": "gateway_arch",
            "default_config": {"size": "12x12", "frameStyle": "metal-black"}
        }
    ]

    for w in works_data:
        work, created = ArtistWork.objects.update_or_create(
            id=w["id"],
            defaults={
                "artist_id": w["artist_id"],
                "title": w["title"],
                "description": w["inspiration"],
                "price": w["price"],
                "style": w["style"],
                "category": w["category"],
                "medium": w["medium"],
                "year": w["year"],
                "orientation": w["orientation"],
                "inspiration": w["inspiration"],
                "image_type": w["image_type"],
                "image_src": w["image_src"],
                "default_config": w["default_config"]
            }
        )
        if created:
            print(f"Created artwork: {work.title}")
        else:
            print(f"Updated artwork: {work.title}")

    # 3. Seed Pricing Rates
    rates = {
        'multiplier': 1.0,
        'size-A5': 800,
        'size-A4': 1100,
        'size-A3': 1700,
        'size-12x12': 1200,
        'size-12x18': 1600,
        'size-16x20': 2100,
        'size-24x36': 3500,
        'frame-walnut': 750,
        'frame-vintage-gold': 950,
        'frame-metal-black': 600,
        'frame-metal-gold': 650,
        'frame-oak': 700,
        'frame-birch': 650
    }

    for key, value in rates.items():
        rate, created = PricingRate.objects.update_or_create(
            option_key=key,
            defaults={"option_value": value}
        )
        if created:
            print(f"Created rate: {key} = {value}")
        else:
            print(f"Updated rate: {key} = {value}")

    print("Seeding completed successfully!")
