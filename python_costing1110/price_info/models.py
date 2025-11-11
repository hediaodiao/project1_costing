"""
信息价数据模型
"""
from django.db import models
from accounts.models import User


class Category(models.Model):
    """材料类别模型"""
    name = models.CharField(max_length=100, unique=True, verbose_name='类别名称')
    description = models.TextField(blank=True, verbose_name='类别描述')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '材料类别'
        verbose_name_plural = '材料类别管理'
        ordering = ['name']

    def __str__(self):
        return self.name


class Region(models.Model):
    """地区模型"""
    name = models.CharField(max_length=100, unique=True, verbose_name='地区名称')
    code = models.CharField(max_length=20, blank=True, verbose_name='地区代码')
    description = models.TextField(blank=True, verbose_name='地区描述')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '地区'
        verbose_name_plural = '地区管理'
        ordering = ['name']

    def __str__(self):
        return self.name


class PriceInfo(models.Model):
    """信息价模型"""
    name = models.CharField(max_length=255, verbose_name='材料名称')
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='price_infos', verbose_name='材料类别')
    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name='price_infos', verbose_name='地区')
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='价格')
    unit = models.CharField(max_length=20, verbose_name='单位')
    publish_date = models.DateField(verbose_name='发布日期')
    source = models.CharField(max_length=255, default='深圳市住建局', verbose_name='数据来源')
    is_official = models.BooleanField(default=True, verbose_name='是否官方数据')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='created_price_infos', verbose_name='创建人')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='updated_price_infos', verbose_name='更新人')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')
    remarks = models.TextField(blank=True, verbose_name='备注')

    class Meta:
        verbose_name = '信息价'
        verbose_name_plural = '信息价管理'
        ordering = ['-publish_date', 'name']
        indexes = [
            models.Index(fields=['name']),
            models.Index(fields=['category']),
            models.Index(fields=['region']),
            models.Index(fields=['publish_date']),
        ]

    def __str__(self):
        return f'{self.name} - {self.price} {self.unit} ({self.publish_date})'