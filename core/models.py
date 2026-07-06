from django.db import models
from django.utils import timezone

class BaseType(models.Model):
    name = models.CharField(max_length=40, unique=True)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2) # price per inch square

    def __str__(self):
        return self.name

class QualityType(models.Model):
    name = models.CharField(max_length=40, unique=True)
    price_factor = models.DecimalField(max_digits=5, decimal_places=2) # multiplier

    def __str__(self):
        return self.name

class FinishType(models.Model):
    name = models.CharField(max_length=40, unique=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    def __str__(self):
        return self.name

class PrintType(models.Model):
    name = models.CharField(max_length=40, unique=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    def __str__(self):
        return self.name

class SizeType(models.Model):
    name = models.CharField(max_length=40, unique=True)
    width = models.IntegerField()
    height = models.IntegerField()

    def __str__(self):
        return self.name

class MountType(models.Model):
    name = models.CharField(max_length=40, unique=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    def __str__(self):
        return self.name

class Product(models.Model):
    name = models.CharField(max_length=200, unique=True)
    weight = models.IntegerField() # in grams
    height = models.IntegerField() # in centimeters
    width = models.IntegerField()  # in centimeters
    depth = models.IntegerField()  # in centimeters
    description = models.TextField()

    def __str__(self):
        return self.name

class Customer(models.Model):
    username = models.CharField(max_length=40, unique=True)
    password = models.TextField() # hashed
    full_name = models.CharField(max_length=200)
    address_1 = models.CharField(max_length=200)
    address_2 = models.CharField(max_length=200, null=True, blank=True)
    locality = models.CharField(max_length=80, null=True, blank=True)
    state = models.CharField(max_length=2)
    pin = models.CharField(max_length=6)
    phone = models.CharField(max_length=10)
    phone_verified = models.BooleanField(default=False)
    email = models.EmailField(max_length=120, null=True, blank=True)
    email_verified = models.BooleanField(default=False)
    dob = models.DateField(null=True, blank=True)
    lang = models.CharField(max_length=2, null=True, blank=True)
    insert_date = models.DateField(default=timezone.now)

    def __str__(self):
        return self.full_name

class Shipper(models.Model):
    name = models.CharField(max_length=200, unique=True)
    description = models.TextField()
    insert_date = models.DateField(default=timezone.now)

    def __str__(self):
        return self.name

class Order(models.Model):
    id = models.CharField(max_length=50, primary_key=True) # e.g. PR-123456
    customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True, blank=True)
    customer_name = models.CharField(max_length=150)
    email = models.EmailField(max_length=150)
    phone = models.CharField(max_length=30)
    address = models.TextField()
    payment = models.CharField(max_length=50) # UPI, CARD, COD
    order_date = models.DateTimeField(default=timezone.now)
    total_price = models.IntegerField()
    status = models.CharField(
        max_length=50, 
        default='placed', 
        choices=[('placed', 'Placed'), ('carpentry', 'Carpentry'), ('shipped', 'Shipped'), ('delivered', 'Delivered'), ('cancelled', 'Cancelled')]
    )
    gift_wrapped = models.BooleanField(default=False)
    gift_message = models.TextField(null=True, blank=True)
    ship_date = models.DateField(null=True, blank=True)
    shipper = models.ForeignKey(Shipper, on_delete=models.SET_NULL, null=True, blank=True)
    shipment_no = models.CharField(max_length=80, null=True, blank=True)

    def __str__(self):
        return self.id

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True)
    item_title = models.CharField(max_length=150)
    price = models.IntegerField()
    configuration = models.JSONField() # JSONB configurations (frame, mat, glass, imageSrc)
    gift_wrapped = models.BooleanField(default=False)
    gift_message = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"{self.item_title} ({self.order.id})"

class Artist(models.Model):
    id = models.CharField(max_length=50, primary_key=True)
    name = models.CharField(max_length=100)
    bio = models.TextField()
    style = models.CharField(max_length=50, null=True, blank=True)
    avatar = models.CharField(max_length=10, null=True, blank=True)
    signature_svg = models.TextField(null=True, blank=True)
    pic = models.CharField(max_length=255, null=True, blank=True) # relative image path
    sig = models.CharField(max_length=255, null=True, blank=True) # relative signature path
    insert_date = models.DateField(default=timezone.now)

    def __str__(self):
        return self.name

class ArtistWork(models.Model):
    id = models.CharField(max_length=50, primary_key=True)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='works')
    title = models.CharField(max_length=120)
    description = models.TextField()
    price = models.IntegerField()
    style = models.CharField(max_length=50, null=True, blank=True)
    category = models.CharField(max_length=50, null=True, blank=True)
    medium = models.CharField(max_length=100, null=True, blank=True)
    year = models.CharField(max_length=10, null=True, blank=True)
    orientation = models.CharField(max_length=20, null=True, blank=True)
    inspiration = models.TextField(null=True, blank=True)
    image_type = models.CharField(max_length=10, default='svg')
    image_src = models.CharField(max_length=100)
    default_config = models.JSONField() # JSONB configuration
    insert_date = models.DateField(default=timezone.now)

    def __str__(self):
        return self.title

class SavedConfiguration(models.Model):
    user_email = models.EmailField(max_length=150)
    title = models.CharField(max_length=150, default='My Custom Frame')
    frame_style = models.CharField(max_length=50, null=True, blank=True)
    mat_color = models.CharField(max_length=50, null=True, blank=True)
    glass_type = models.CharField(max_length=50, null=True, blank=True)
    print_size = models.CharField(max_length=50, null=True, blank=True)
    image_src = models.TextField(null=True, blank=True)
    price = models.IntegerField()
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.title} ({self.user_email})"

class PricingRate(models.Model):
    option_key = models.CharField(max_length=100, primary_key=True)
    option_value = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.option_key}: {self.option_value}"
