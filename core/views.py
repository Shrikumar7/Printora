from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
from core.models import Artist, ArtistWork, PricingRate, Order, OrderItem, SavedConfiguration
import json

def index(request):
    return render(request, 'index.html')

def get_artists(request):
    artists_list = Artist.objects.all()
    works_list = ArtistWork.objects.all()

    artists_dict = {}
    for a in artists_list:
        artists_dict[a.id] = {
            "id": a.id,
            "name": a.name,
            "bio": a.bio,
            "style": a.style,
            "avatar": a.avatar,
            "signatureSvg": a.signature_svg
        }

    products_list = []
    for w in works_list:
        products_list.append({
            "id": w.id,
            "title": w.title,
            "artistId": w.artist_id,
            "price": w.price,
            "style": w.style,
            "category": w.category,
            "medium": w.medium,
            "year": w.year,
            "orientation": w.orientation,
            "inspiration": w.inspiration,
            "imageType": w.image_type,
            "imageSrc": w.image_src,
            "defaultConfig": w.default_config
        })

    return JsonResponse({
        "artists": artists_dict,
        "products": products_list
    })

def get_pricing(request):
    rates = PricingRate.objects.all()
    
    multiplier = 1.0
    sizes = {}
    frames = {}

    for r in rates:
        val = float(r.option_value)
        if r.option_key == 'multiplier':
            multiplier = val
        elif r.option_key.startswith('size-'):
            key = r.option_key.replace('size-', '')
            sizes[key] = val
        elif r.option_key.startswith('frame-'):
            key = r.option_key.replace('frame-', '')
            frames[key] = val

    return JsonResponse({
        "multiplier": multiplier,
        "sizes": sizes,
        "frames": frames
    })

@csrf_exempt
def update_pricing(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            multiplier = data.get('multiplier')
            sizes = data.get('sizes', {})
            frames = data.get('frames', {})

            if multiplier is not None:
                PricingRate.objects.update_or_create(
                    option_key='multiplier',
                    defaults={"option_value": multiplier}
                )

            for key, val in sizes.items():
                PricingRate.objects.update_or_create(
                    option_key=f"size-{key}",
                    defaults={"option_value": val}
                )

            for key, val in frames.items():
                PricingRate.objects.update_or_create(
                    option_key=f"frame-{key}",
                    defaults={"option_value": val}
                )

            return JsonResponse({"success": True})
        except Exception as e:
            return JsonResponse({"success": False, "error": str(e)}, status=400)
    return JsonResponse({"error": "POST method required"}, status=405)

@csrf_exempt
def place_order(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            order_id = data.get('id') # e.g. PR-123456
            customer_name = data.get('customerName')
            email = data.get('email')
            phone = data.get('phone')
            address = data.get('address')
            payment = data.get('payment')
            total = data.get('total')
            gift_wrapped = data.get('giftWrapped', False)
            gift_message = data.get('giftMessage', '')
            items = data.get('items', []) # List of item titles

            # Create Order
            order = Order.objects.create(
                id=order_id,
                customer_name=customer_name,
                email=email,
                phone=phone,
                address=address,
                payment=payment,
                total_price=total,
                status='placed',
                gift_wrapped=gift_wrapped,
                gift_message=gift_message
            )

            # Create Order Items
            for item in items:
                OrderItem.objects.create(
                    order=order,
                    item_title=item,
                    price=0,
                    configuration={}
                )

            return JsonResponse({"success": True, "orderId": order_id})
        except Exception as e:
            return JsonResponse({"success": False, "error": str(e)}, status=400)
    return JsonResponse({"error": "POST method required"}, status=405)

def track_order(request, order_id):
    try:
        order = Order.objects.get(id=order_id)
        item_names = [item.item_title for item in order.items.all()]

        return JsonResponse({
            "id": order.id,
            "customerName": order.customer_name,
            "email": order.email,
            "phone": order.phone,
            "address": order.address,
            "payment": order.payment,
            "date": order.order_date.strftime("%B %d, %Y"),
            "items": item_names,
            "total": order.total_price,
            "status": order.status,
            "giftWrapped": order.gift_wrapped,
            "giftMessage": order.gift_message
        })
    except Order.DoesNotExist:
        return JsonResponse({"error": "Order not found"}, status=404)

@csrf_exempt
def saved_designs(request):
    if request.method == 'GET':
        email = request.GET.get('email')
        if not email:
            return JsonResponse({"error": "Email parameter required"}, status=400)

        configs = SavedConfiguration.objects.filter(user_email=email).order_by('-created_at')
        configs_list = []
        for c in configs:
            configs_list.append({
                "id": c.id,
                "title": c.title,
                "frameStyle": c.frame_style,
                "matColor": c.mat_color,
                "glassType": c.glass_type,
                "printSize": c.print_size,
                "imageSrc": c.image_src,
                "price": c.price
            })
        return JsonResponse(configs_list, safe=False)

    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            email = data.get('email')
            title = data.get('title', 'My Custom Frame')
            frame_style = data.get('frameStyle')
            mat_color = data.get('matColor')
            glass_type = data.get('glassType')
            print_size = data.get('printSize')
            image_src = data.get('imageSrc')
            price = data.get('price', 0)

            c = SavedConfiguration.objects.create(
                user_email=email,
                title=title,
                frame_style=frame_style,
                mat_color=mat_color,
                glass_type=glass_type,
                print_size=print_size,
                image_src=image_src,
                price=price
            )
            return JsonResponse({"success": True, "id": c.id})
        except Exception as e:
            return JsonResponse({"success": False, "error": str(e)}, status=400)

    return JsonResponse({"error": "GET or POST method required"}, status=405)
