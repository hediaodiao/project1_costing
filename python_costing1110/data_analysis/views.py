"""
数据分析模块视图函数
"""
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.db.models import Avg, Min, Max, Sum, Count
from django.http import JsonResponse
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from datetime import datetime, timedelta
import json
from .models import AnalysisQuery
from .serializers import AnalysisQuerySerializer
from price_info.models import PriceInfo, Category, Region


# API Views
class AnalysisQueryViewSet(viewsets.ModelViewSet):
    """分析查询API视图集"""
    queryset = AnalysisQuery.objects.all()
    serializer_class = AnalysisQuerySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()
        # 普通用户只能查看自己的查询记录
        if not self.request.user.is_superuser:
            queryset = queryset.filter(user=self.request.user)
        return queryset
    
    def perform_create(self, serializer):
        # 保存查询记录
        instance = serializer.save(user=self.request.user)
        
        # 根据查询类型执行分析
        result = self.execute_analysis(instance)
        
        # 更新查询结果
        instance.result_data = result
        instance.executed_at = datetime.now()
        instance.save()
        
        return instance
    
    def execute_analysis(self, query):
        """执行数据分析"""
        query_type = query.query_type
        parameters = query.parameters
        
        if query_type == 'price_trend':
            return self.analyze_price_trend(parameters)
        elif query_type == 'category_comparison':
            return self.analyze_category_comparison(parameters)
        elif query_type == 'region_comparison':
            return self.analyze_region_comparison(parameters)
        elif query_type == 'price_distribution':
            return self.analyze_price_distribution(parameters)
        else:
            return {"error": "不支持的查询类型"}
    
    def analyze_price_trend(self, parameters):
        """分析价格趋势"""
        # 获取参数
        material_name = parameters.get('material_name')
        category_id = parameters.get('category_id')
        region_id = parameters.get('region_id')
        start_date = parameters.get('start_date')
        end_date = parameters.get('end_date')
        interval = parameters.get('interval', 'month')  # month, quarter, year
        
        # 构建查询
        query = PriceInfo.objects.all()
        
        # 应用过滤条件
        if material_name:
            query = query.filter(name__icontains=material_name)
        if category_id:
            query = query.filter(category_id=category_id)
        if region_id:
            query = query.filter(region_id=region_id)
        if start_date:
            query = query.filter(publish_date__gte=start_date)
        if end_date:
            query = query.filter(publish_date__lte=end_date)
        
        # 根据时间间隔分组
        if interval == 'month':
            # 按月分组
            result = []
            # 这里需要根据实际需求实现按月分组的逻辑
            # 简单示例，实际项目中可能需要更复杂的日期处理
            price_infos = query.order_by('publish_date')
            for info in price_infos:
                result.append({
                    'date': info.publish_date.strftime('%Y-%m'),
                    'price': float(info.price),
                    'name': info.name,
                    'unit': info.unit
                })
            return result
        else:
            # 其他时间间隔的实现...
            return []
    
    def analyze_category_comparison(self, parameters):
        """分析类别对比"""
        # 获取参数
        region_id = parameters.get('region_id')
        date = parameters.get('date')
        
        # 构建查询
        query = PriceInfo.objects.all()
        
        # 应用过滤条件
        if region_id:
            query = query.filter(region_id=region_id)
        if date:
            query = query.filter(publish_date=date)
        
        # 按类别分组计算平均价格
        result = []
        category_stats = query.values('category__name').annotate(
            avg_price=Avg('price'),
            min_price=Min('price'),
            max_price=Max('price'),
            count=Count('id')
        ).order_by('category__name')
        
        for stat in category_stats:
            result.append({
                'category': stat['category__name'],
                'avg_price': float(stat['avg_price']) if stat['avg_price'] else 0,
                'min_price': float(stat['min_price']) if stat['min_price'] else 0,
                'max_price': float(stat['max_price']) if stat['max_price'] else 0,
                'count': stat['count']
            })
        
        return result
    
    def analyze_region_comparison(self, parameters):
        """分析地区对比"""
        # 获取参数
        material_name = parameters.get('material_name')
        category_id = parameters.get('category_id')
        date = parameters.get('date')
        
        # 构建查询
        query = PriceInfo.objects.all()
        
        # 应用过滤条件
        if material_name:
            query = query.filter(name__icontains=material_name)
        if category_id:
            query = query.filter(category_id=category_id)
        if date:
            query = query.filter(publish_date=date)
        
        # 按地区分组计算平均价格
        result = []
        region_stats = query.values('region__name').annotate(
            avg_price=Avg('price'),
            min_price=Min('price'),
            max_price=Max('price'),
            count=Count('id')
        ).order_by('region__name')
        
        for stat in region_stats:
            result.append({
                'region': stat['region__name'],
                'avg_price': float(stat['avg_price']) if stat['avg_price'] else 0,
                'min_price': float(stat['min_price']) if stat['min_price'] else 0,
                'max_price': float(stat['max_price']) if stat['max_price'] else 0,
                'count': stat['count']
            })
        
        return result
    
    def analyze_price_distribution(self, parameters):
        """分析价格分布"""
        # 获取参数
        category_id = parameters.get('category_id')
        region_id = parameters.get('region_id')
        start_date = parameters.get('start_date')
        end_date = parameters.get('end_date')
        bins = parameters.get('bins', 10)
        
        # 构建查询
        query = PriceInfo.objects.all()
        
        # 应用过滤条件
        if category_id:
            query = query.filter(category_id=category_id)
        if region_id:
            query = query.filter(region_id=region_id)
        if start_date:
            query = query.filter(publish_date__gte=start_date)
        if end_date:
            query = query.filter(publish_date__lte=end_date)
        
        # 计算价格分布
        prices = list(query.values_list('price', flat=True))
        
        if not prices:
            return []
        
        # 简单的价格分布计算
        min_price = min(prices)
        max_price = max(prices)
        bin_width = (max_price - min_price) / bins
        
        distribution = []
        for i in range(bins):
            bin_start = min_price + i * bin_width
            bin_end = bin_start + bin_width
            
            # 计算落在当前区间的价格数量
            count = len([p for p in prices if bin_start <= p < bin_end])
            
            distribution.append({
                'range': f'{bin_start:.2f}-{bin_end:.2f}',
                'count': count,
                'percentage': (count / len(prices) * 100) if len(prices) > 0 else 0
            })
        
        # 处理最后一个区间的边界情况
        distribution[-1]['range'] = f'{distribution[-1]["range"].split("-")[0]}-{max_price:.2f}'
        
        return distribution


# Web Views
@login_required
def data_analysis_dashboard(request):
    """数据分析仪表盘"""
    # 获取所有类别和地区用于筛选
    categories = Category.objects.all()
    regions = Region.objects.all()
    
    # 获取最近的分析查询记录
    recent_queries = AnalysisQuery.objects.filter(user=request.user).order_by('-created_at')[:5]
    
    context = {
        'categories': categories,
        'regions': regions,
        'recent_queries': recent_queries,
    }
    
    return render(request, 'data_analysis/dashboard.html', context)


@login_required
def price_trend_analysis(request):
    """价格趋势分析"""
    # 获取所有类别和地区用于筛选
    categories = Category.objects.all()
    regions = Region.objects.all()
    
    # 默认时间范围为最近6个月
    end_date = datetime.now().date()
    start_date = (end_date - timedelta(days=180)).date()
    
    if request.method == 'POST':
        # 获取表单数据
        material_name = request.POST.get('material_name')
        category_id = request.POST.get('category')
        region_id = request.POST.get('region')
        start_date_str = request.POST.get('start_date')
        end_date_str = request.POST.get('end_date')
        interval = request.POST.get('interval', 'month')
        
        # 转换日期
        if start_date_str:
            start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
        if end_date_str:
            end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
        
        # 创建分析查询记录
        query_params = {
            'material_name': material_name,'category_id': category_id,
            'region_id': region_id,
            'start_date': start_date_str,
            'end_date': end_date_str,
            'interval': interval
        }
        
        analysis_query = AnalysisQuery.objects.create(
            user=request.user,
            query_type='price_trend',
            parameters=query_params
        )
        
        # 执行分析
        viewset = AnalysisQueryViewSet()
        result = viewset.analyze_price_trend(query_params)
        
        # 更新查询结果
        analysis_query.result_data = result
        analysis_query.executed_at = datetime.now()
        analysis_query.save()
        
        # 将结果传递给模板
        context = {
            'categories': categories,
            'regions': regions,
            'selected_material': material_name,
            'selected_category': category_id,
            'selected_region': region_id,
            'start_date': start_date_str,
            'end_date': end_date_str,
            'selected_interval': interval,
            'chart_data': json.dumps(result),
        }
        
        return render(request, 'data_analysis/price_trend.html', context)
    
    context = {
        'categories': categories,
        'regions': regions,
        'start_date': start_date.strftime('%Y-%m-%d'),
        'end_date': end_date.strftime('%Y-%m-%d'),
    }
    
    return render(request, 'data_analysis/price_trend.html', context)