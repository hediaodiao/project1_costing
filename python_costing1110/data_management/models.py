"""
数据管理模块模型
"""
from django.db import models
from accounts.models import User
from price_info.models import Category, Region


class DataUpload(models.Model):
    """数据上传记录模型"""
    STATUS_CHOICES = (
        ('pending', '待处理'),
        ('processing', '处理中'),
        ('completed', '已完成'),
        ('failed', '失败'),
    )
    
    UPLOAD_TYPE_CHOICES = (
        ('manual', '手动录入'),
        ('excel', 'Excel上传'),
    )
    
    uploader = models.ForeignKey(User, on_delete=models.CASCADE, related_name='data_uploads', verbose_name='上传人')
    upload_type = models.CharField(max_length=20, choices=UPLOAD_TYPE_CHOICES, default='manual', verbose_name='上传类型')
    file = models.FileField(upload_to='uploads/%Y/%m/%d/', null=True, blank=True, verbose_name='上传文件')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', verbose_name='处理状态')
    total_records = models.IntegerField(default=0, verbose_name='总记录数')
    successful_records = models.IntegerField(default=0, verbose_name='成功记录数')
    failed_records = models.IntegerField(default=0, verbose_name='失败记录数')
    error_message = models.TextField(blank=True, verbose_name='错误信息')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='上传时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '数据上传记录'
        verbose_name_plural = '数据上传记录管理'
        ordering = ['-created_at']

    def __str__(self):
        return f'数据上传 #{self.id} - {self.get_upload_type_display()} - {self.get_status_display()}'


class DataValidation(models.Model):
    """数据验证模型"""
    upload = models.ForeignKey(DataUpload, on_delete=models.CASCADE, related_name='validations', verbose_name='关联上传')
    row_number = models.IntegerField(verbose_name='行号')
    is_valid = models.BooleanField(default=False, verbose_name='是否有效')
    error_message = models.TextField(blank=True, verbose_name='验证错误信息')
    data_content = models.JSONField(blank=True, null=True, verbose_name='数据内容')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')

    class Meta:
        verbose_name = '数据验证记录'
        verbose_name_plural = '数据验证记录管理'
        ordering = ['upload', 'row_number']

    def __str__(self):
        return f'验证记录 #{self.id} - 行 {self.row_number} - {"有效" if self.is_valid else "无效"}'