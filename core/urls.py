from django.urls import path
from core import views

urlpatterns = [
    path('', views.index, name='index'),
    path('api/artists/', views.get_artists, name='get_artists'),
    path('api/pricing/', views.get_pricing, name='get_pricing'),
    path('api/pricing/update/', views.update_pricing, name='update_pricing'),
    path('api/orders/', views.place_order, name='place_order'),
    path('api/orders/track/<str:order_id>/', views.track_order, name='track_order'),
    path('api/saved-designs/', views.saved_designs, name='saved_designs'),
]
