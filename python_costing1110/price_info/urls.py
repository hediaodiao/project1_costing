"""
信息价模块URL配置
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PriceInfoViewSet, CategoryViewSet, RegionViewSet, price_info_list, price_info_detail

# API路由
router = DefaultRouter()
router.register(r'price-infos', PriceInfoViewSet)
router.register(r'categories', CategoryViewSet)
router.register(r'regions', RegionViewSet)

urlpatterns = [
    # API路径
    path('', include(router.urls)),
    
    # Web页面路径
    path('list/', price_info_list, name='price_info_list'),
    path('detail/<int:pk>/', price_info_detail, name='price_info_detail'),
]