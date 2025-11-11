"""
数据分析模块模型
"""
from django.db import models
from accounts.models import User


class AnalysisQuery(models.Model):
    """分析查询记录模型"""
    QUERY_TYPE_CHOICES = (
        ('price_trend', '价格趋势分析'),
        ('category_comparison', '类别对比分析'),
        ('region_comparison', '地区对比分析'),
        ('price_distribution', '价格分布分析'),
    )
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='analysis_queries', verbose_name='用户')
    query_type = models.CharField(max_length=50, choices=QUERY_TYPE_CHOICES, verbose_name='查询类型')
    parameters = models.JSONField(verbose_name='查询参数')
    result_data = models.JSONField(blank=True, null=True, verbose_name='结果数据')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    executed_at = models.DateTimeField(null=True, blank=True, verbose_name='执行时间')
    
    class Meta:
        verbose_name = '分析查询记录'
        verbose_name_plural = '分析查询记录管理'
        ordering = ['-created_at']

    def __str__(self):
        return f'分析查询 #{self.id} - {self.get_query_type_display()}'