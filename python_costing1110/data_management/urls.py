"""
数据管理模块URL配置
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DataUploadViewSet, data_management_dashboard, manual_data_entry, excel_upload, upload_detail

# API路由
router = DefaultRouter()
router.register(r'data-uploads', DataUploadViewSet)

urlpatterns = [
    # API路径
    path('', include(router.urls)),
    
    # Web页面路径
    path('dashboard/', data_management_dashboard, name='data_management_dashboard'),
    path('manual-entry/', manual_data_entry, name='manual_data_entry'),
    path('excel-upload/', excel_upload, name='excel_upload'),
    path('upload-detail/<int:pk>/', upload_detail, name='upload_detail'),
]