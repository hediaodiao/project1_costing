"""
数据分析模块URL配置
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AnalysisQueryViewSet, data_analysis_dashboard, price_trend_analysis

# API路由
router = DefaultRouter()
router.register(r'analysis-queries', AnalysisQueryViewSet)

urlpatterns = [
    # API路径
    path('', include(router.urls)),
    
    # Web页面路径
    path('dashboard/', data_analysis_dashboard, name='data_analysis_dashboard'),
    path('price-trend/', price_trend_analysis, name='price_trend_analysis'),
]