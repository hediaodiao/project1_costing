"""
数据管理模块视图函数
"""
import pandas as pd
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import viewsets, filters, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import DataUpload, DataValidation
from .serializers import DataUploadSerializer
from .tasks import process_excel_file, validate_and_save_data
from price_info.models import PriceInfo, Category, Region


# API Views
class DataUploadViewSet(viewsets.ModelViewSet):
    """数据上传API视图集"""
    queryset = DataUpload.objects.all()
    serializer_class = DataUploadSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['upload_type', 'status', 'uploader', 'created_at']
    search_fields = ['error_message']
    ordering_fields = ['created_at', 'updated_at', 'total_records']
    ordering = ['-created_at']

    def get_queryset(self):
        queryset = super().get_queryset()
        # 普通用户只能查看自己的上传记录
        if not self.request.user.is_superuser:
            queryset = queryset.filter(uploader=self.request.user)
        return queryset
    
    def create(self, request, *args, **kwargs):
        # 处理文件上传
        file = request.FILES.get('file')
        if file:
            # 创建上传记录
            upload_record = DataUpload.objects.create(
                uploader=request.user,
                upload_type='excel',
                file=file,
                status='pending'
            )
            
            # 异步处理文件
            process_excel_file.delay(upload_record.id)
            
            return Response({
                'id': upload_record.id,
                'status': 'pending',
                'message': '文件上传成功，正在处理中'
            }, status=status.HTTP_201_CREATED)
        else:
            return Response({'error': '请上传文件'}, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def status(self, request, pk=None):
        """获取上传任务的状态"""
        try:
            upload = self.get_object()
            return Response({
                'id': upload.id,
                'status': upload.status,
                'total_records': upload.total_records,
                'successful_records': upload.successful_records,
                'failed_records': upload.failed_records,
                'error_message': upload.error_message
            })
        except DataUpload.DoesNotExist:
            return Response({'error': '上传记录不存在'}, status=status.HTTP_404_NOT_FOUND)


# Web Views
@login_required
def data_management_dashboard(request):
    """数据管理仪表盘"""
    # 获取用户的上传记录
    if request.user.is_superuser:
        uploads = DataUpload.objects.all()
    else:
        uploads = DataUpload.objects.filter(uploader=request.user)
    
    # 获取统计数据
    total_uploads = uploads.count()
    completed_uploads = uploads.filter(status='completed').count()
    pending_uploads = uploads.filter(status='pending').count()
    failed_uploads = uploads.filter(status='failed').count()
    
    context = {
        'uploads': uploads.order_by('-created_at')[:10],  # 最近10条记录
        'total_uploads': total_uploads,
        'completed_uploads': completed_uploads,
        'pending_uploads': pending_uploads,
        'failed_uploads': failed_uploads,
    }
    
    return render(request, 'data_management/dashboard.html', context)


@login_required
def manual_data_entry(request):
    """手动数据录入"""
    categories = Category.objects.all()
    regions = Region.objects.all()
    
    if request.method == 'POST':
        # 获取表单数据
        name = request.POST.get('name')
        category_id = request.POST.get('category')
        region_id = request.POST.get('region')
        price = request.POST.get('price')
        unit = request.POST.get('unit')
        publish_date = request.POST.get('publish_date')
        source = request.POST.get('source', '手动录入')
        remarks = request.POST.get('remarks', '')
        
        # 表单验证
        if not all([name, category_id, region_id, price, unit, publish_date]):
            messages.error(request, '请填写所有必填字段')
            return redirect('manual_data_entry')
        
        try:
            # 转换价格为数字
            price_value = float(price)
            
            # 获取类别和地区对象
            category = Category.objects.get(id=category_id)
            region = Region.objects.get(id=region_id)
            
            # 创建数据上传记录
            upload_record = DataUpload.objects.create(
                uploader=request.user,
                upload_type='manual',
                status='pending',
                total_records=1
            )
            
            # 准备数据进行验证和保存
            data_to_validate = [{
                'name': name,
                'category_id': category_id,
                'region_id': region_id,
                'price': price_value,
                'unit': unit,
                'publish_date': publish_date,
                'source': source,
                'remarks': remarks
            }]
            
            # 同步验证和保存数据
            validate_and_save_data(upload_record.id, data_to_validate)
            
            messages.success(request, '数据录入成功')
            return redirect('data_management_dashboard')
        
        except ValueError:
            messages.error(request, '价格必须是有效的数字')
        except Category.DoesNotExist:
            messages.error(request, '无效的材料类别')
        except Region.DoesNotExist:
            messages.error(request, '无效的地区')
        except Exception as e:
            messages.error(request, f'数据录入失败: {str(e)}')
    
    context = {
        'categories': categories,
        'regions': regions,
    }
    
    return render(request, 'data_management/manual_entry.html', context)


@login_required
def excel_upload(request):
    """Excel文件上传"""
    if request.method == 'POST' and request.FILES.get('file'):
        file = request.FILES['file']
        
        # 检查文件类型
        if not (file.name.endswith('.xlsx') or file.name.endswith('.xls')):
            messages.error(request, '请上传Excel文件(.xlsx或.xls)')
            return redirect('excel_upload')
        
        try:
            # 创建上传记录
            upload_record = DataUpload.objects.create(
                uploader=request.user,
                upload_type='excel',
                file=file,
                status='pending'
            )
            
            # 异步处理文件
            process_excel_file.delay(upload_record.id)
            
            messages.success(request, '文件上传成功，正在处理中，请稍后查看结果')
            return redirect('data_management_dashboard')
        
        except Exception as e:
            messages.error(request, f'文件上传失败: {str(e)}')
    
    return render(request, 'data_management/excel_upload.html')


@login_required
def upload_detail(request, pk):
    """上传记录详情"""
    try:
        upload = DataUpload.objects.get(pk=pk)
        
        # 检查权限
        if not request.user.is_superuser and upload.uploader != request.user:
            messages.error(request, '您没有权限查看此记录')
            return redirect('data_management_dashboard')
        
        # 获取验证记录
        validations = DataValidation.objects.filter(upload=upload)
        
        context = {
            'upload': upload,
            'validations': validations,
        }
        
        return render(request, 'data_management/upload_detail.html', context)
    
    except DataUpload.DoesNotExist:
        messages.error(request, '上传记录不存在')
        return redirect('data_management_dashboard')