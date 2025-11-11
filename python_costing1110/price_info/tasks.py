"""
信息价爬取任务
"""
import requests
from bs4 import BeautifulSoup
from celery import shared_task
from django.utils import timezone
from .models import PriceInfo, Category, Region
from accounts.models import User


@shared_task
def crawl_price_data():
    """
    爬取深圳市住建局网站的工程造价信息价数据
    """
    url = "https://zjj.sz.gov.cn/szzjxx/web/pc/index"
    
    try:
        # 发送请求获取页面内容
        response = requests.get(url, timeout=30)
        response.raise_for_status()
        
        # 解析HTML内容
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # 这里需要根据实际页面结构进行调整
        # 以下是示例代码，实际需要根据网站结构进行修改
        price_items = soup.select('.price-item')  # 假设这是包含价格信息的元素
        
        admin_user = User.objects.filter(is_superuser=True).first()
        
        for item in price_items:
            try:
                # 提取数据
                name = item.select_one('.name').text.strip()  # 材料名称
                category_name = item.select_one('.category').text.strip()  # 材料类别
                region_name = '深圳市'  # 默认为深圳市
                price_text = item.select_one('.price').text.strip()  # 价格文本，需要进一步处理
                unit = item.select_one('.unit').text.strip()  # 单位
                publish_date_text = item.select_one('.publish-date').text.strip()  # 发布日期文本，需要进一步处理
                
                # 处理价格（假设格式为"¥123.45"）
                price = float(price_text.replace('¥', '').replace(',', ''))
                
                # 处理发布日期（假设格式为"2023-11-01"）
                # 实际应用中需要根据网站返回的日期格式进行调整
                publish_date = timezone.datetime.strptime(publish_date_text, '%Y-%m-%d').date()
                
                # 获取或创建类别
                category, created = Category.objects.get_or_create(name=category_name)
                
                # 获取或创建地区
                region, created = Region.objects.get_or_create(name=region_name)
                
                # 检查是否已存在相同的记录
                existing_record = PriceInfo.objects.filter(
                    name=name,
                    category=category,
                    region=region,
                    publish_date=publish_date
                ).first()
                
                if not existing_record:
                    # 创建新的信息价记录
                    PriceInfo.objects.create(
                        name=name,
                        category=category,
                        region=region,
                        price=price,
                        unit=unit,
                        publish_date=publish_date,
                        source='深圳市住建局网站',
                        is_official=True,
                        created_by=admin_user if admin_user else None
                    )
            
            except Exception as e:
                # 记录单个项目处理失败的错误
                print(f"处理项目失败: {e}")
        
        return f"成功爬取并处理了 {len(price_items)} 条数据"
    
    except Exception as e:
        # 记录整体爬取过程的错误
        print(f"爬取数据失败: {e}")
        raise e