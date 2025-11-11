"""
信息价视图函数
"""
import requests
from bs4 import BeautifulSoup
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import viewsets, filters, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import PriceInfo, Category, Region
from .serializers import PriceInfoSerializer, CategorySerializer, RegionSerializer
from .tasks import crawl_price_data


# API Views
class CategoryViewSet(viewsets.ModelViewSet):
    """材料类别API视图集"""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'description']


class RegionViewSet(viewsets.ModelViewSet):
    """地区API视图集"""
    queryset = Region.objects.all()
    serializer_class = RegionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'code', 'description']


class PriceInfoViewSet(viewsets.ModelViewSet):
    """信息价API视图集"""
    queryset = PriceInfo.objects.all()
    serializer_class = PriceInfoSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'region', 'publish_date', 'is_official']
    search_fields = ['name', 'source', 'remarks']
    ordering_fields = ['price', 'publish_date', 'created_at']
    ordering = ['-publish_date']

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # 获取查询参数
        name = self.request.query_params.get('name', None)
        start_date = self.request.query_params.get('start_date', None)
        end_date = self.request.query_params.get('end_date', None)
        
        # 按名称过滤
        if name:
            queryset = queryset.filter(name__icontains=name)
        
        # 按日期范围过滤
        if start_date:
            queryset = queryset.filter(publish_date__gte=start_date)
        if end_date:
            queryset = queryset.filter(publish_date__lte=end_date)
        
        return queryset
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)
    
    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def crawl_data(self, request):
        """触发数据爬取任务"""
        try:
            # 异步执行爬取任务
            crawl_price_data.delay()
            return Response({"message": "数据爬取任务已启动，请稍后查看结果"}, status=status.HTTP_202_ACCEPTED)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=False, methods=['get'], url_path='latest')
    def latest_prices(self, request):
        """获取最新的信息价数据"""
        latest_date = PriceInfo.objects.aggregate(models.Max('publish_date'))['publish_date__max']
        if latest_date:
            latest_prices = PriceInfo.objects.filter(publish_date=latest_date)
            serializer = self.get_serializer(latest_prices, many=True)
            return Response(serializer.data)
        return Response([])


# Web Views
@login_required
def price_info_list(request):
    """信息价列表视图"""
    # 获取所有类别和地区用于筛选
    categories = Category.objects.all()
    regions = Region.objects.all()
    
    # 获取筛选参数
    category_id = request.GET.get('category')
    region_id = request.GET.get('region')
    search_name = request.GET.get('name')
    start_date = request.GET.get('start_date')
    end_date = request.GET.get('end_date')
    
    # 构建查询集
    price_infos = PriceInfo.objects.all().order_by('-publish_date')
    
    # 应用筛选
    if category_id:
        price_infos = price_infos.filter(category_id=category_id)
    if region_id:
        price_infos = price_infos.filter(region_id=region_id)
    if search_name:
        price_infos = price_infos.filter(name__icontains=search_name)
    if start_date:
        price_infos = price_infos.filter(publish_date__gte=start_date)
    if end_date:
        price_infos = price_infos.filter(publish_date__lte=end_date)
    
    context = {
        'price_infos': price_infos,
        'categories': categories,
        'regions': regions,
        'selected_category': category_id,
        'selected_region': region_id,
        'search_name': search_name,
        'start_date': start_date,
        'end_date': end_date,
    }
    
    return render(request, 'price_info/list.html', context)


@login_required
def price_info_detail(request, pk):
    """信息价详情视图"""
    try:
        price_info = PriceInfo.objects.get(pk=pk)
    except PriceInfo.DoesNotExist:
        messages.error(request, '未找到该信息价数据')
        return redirect('price_info_list')
    
    context = {'price_info': price_info}
    return render(request, 'price_info/detail.html', context)