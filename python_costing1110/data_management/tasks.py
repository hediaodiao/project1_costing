"""
数据管理模块任务
"""
import pandas as pd
from celery import shared_task
from django.utils import timezone
from .models import DataUpload, DataValidation
from price_info.models import PriceInfo, Category, Region
from accounts.models import User


@shared_task
def process_excel_file(upload_id):
    """
    处理上传的Excel文件
    """
    try:
        # 获取上传记录
        upload = DataUpload.objects.get(id=upload_id)
        upload.status = 'processing'
        upload.save()
        
        # 读取Excel文件
        df = pd.read_excel(upload.file.path)
        
        # 获取文件中的列
        columns = df.columns.tolist()
        
        # 验证必需的列
        required_columns = ['材料名称', '类别', '地区', '价格', '单位', '发布日期']
        missing_columns = [col for col in required_columns if col not in columns]
        
        if missing_columns:
            raise ValueError(f'缺少必需的列: {", ".join(missing_columns)}')
        
        # 转换数据为列表格式
        data_list = []
        for index, row in df.iterrows():
            try:
                # 处理数据
                item = {
                    'name': str(row['材料名称']),
                    'category_name': str(row['类别']),
                    'region_name': str(row['地区']),
                    'price': float(row['价格']),
                    'unit': str(row['单位']),
                    'publish_date': str(row['发布日期']),
                }
                
                # 添加可选字段
                if '来源' in columns:
                    item['source'] = str(row['来源'])
                if '备注' in columns:
                    item['remarks'] = str(row['备注'])
                
                data_list.append(item)
            
            except Exception as e:
                # 记录行错误，但继续处理其他行
                DataValidation.objects.create(
                    upload=upload,
                    row_number=index + 1,
                    is_valid=False,
                    error_message=str(e),
                    data_content=row.to_dict()
                )
        
        # 更新总记录数
        upload.total_records = len(data_list)
        upload.save()
        
        # 验证并保存数据
        validate_and_save_data(upload_id, data_list)
        
    except Exception as e:
        # 更新上传记录状态为失败
        upload.status = 'failed'
        upload.error_message = str(e)
        upload.save()
        raise e


@shared_task
def validate_and_save_data(upload_id, data_list):
    """
    验证数据并保存到数据库
    """
    try:
        # 获取上传记录
        upload = DataUpload.objects.get(id=upload_id)
        successful_count = 0
        failed_count = 0
        
        # 处理每一条数据
        for index, item in enumerate(data_list):
            try:
                # 验证数据
                if not item.get('name') or not item.get('price'):
                    raise ValueError('材料名称和价格为必填字段')
                
                # 转换日期
                if isinstance(item['publish_date'], str):
                    publish_date = timezone.datetime.strptime(item['publish_date'], '%Y-%m-%d').date()
                else:
                    publish_date = pd.to_datetime(item['publish_date']).date()
                
                # 获取或创建类别
                if 'category_id' in item:
                    category = Category.objects.get(id=item['category_id'])
                elif 'category_name' in item:
                    category, _ = Category.objects.get_or_create(name=item['category_name'])
                else:
                    raise ValueError('缺少材料类别信息')
                
                # 获取或创建地区
                if 'region_id' in item:
                    region = Region.objects.get(id=item['region_id'])
                elif 'region_name' in item:
                    region, _ = Region.objects.get_or_create(name=item['region_name'])
                else:
                    raise ValueError('缺少地区信息')
                
                # 检查是否已存在相同的记录
                existing_record = PriceInfo.objects.filter(
                    name=item['name'],
                    category=category,
                    region=region,
                    publish_date=publish_date,
                    unit=item['unit']
                ).first()
                
                if not existing_record:
                    # 创建新的价格信息记录
                    PriceInfo.objects.create(
                        name=item['name'],
                        category=category,
                        region=region,
                        price=item['price'],
                        unit=item['unit'],
                        publish_date=publish_date,
                        source=item.get('source', 'Excel导入'),
                        is_official=False,  # 非官方数据需要审核
                        created_by=upload.uploader,
                        remarks=item.get('remarks', '')
                    )
                
                # 创建验证记录
                DataValidation.objects.create(
                    upload=upload,
                    row_number=index + 1,
                    is_valid=True,
                    data_content=item
                )
                
                successful_count += 1
            
            except Exception as e:
                # 创建验证失败记录
                DataValidation.objects.create(
                    upload=upload,
                    row_number=index + 1,
                    is_valid=False,
                    error_message=str(e),
                    data_content=item
                )
                
                failed_count += 1
        
        # 更新上传记录状态
        upload.status = 'completed'
        upload.successful_records = successful_count
        upload.failed_records = failed_count
        upload.save()
        
        return f'成功处理 {successful_count} 条记录，失败 {failed_count} 条记录'
    
    except Exception as e:
        # 更新上传记录状态为失败
        upload.status = 'failed'
        upload.error_message = str(e)
        upload.save()
        raise e