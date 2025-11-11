"""
用户模型定义
"""
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """自定义用户模型，扩展Django内置的AbstractUser"""
    email = models.EmailField(unique=True, verbose_name='电子邮箱')
    department = models.CharField(max_length=100, blank=True, verbose_name='部门')
    position = models.CharField(max_length=100, blank=True, verbose_name='职位')
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True, verbose_name='头像')
    last_login_ip = models.GenericIPAddressField(null=True, blank=True, verbose_name='最后登录IP')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

 # 🔧 关键修复：重新定义groups和user_permissions字段，添加related_name
    groups = models.ManyToManyField(
        'auth.Group',
        verbose_name='用户组',
        blank=True,
        related_name="custom_user_groups",  # 添加唯一的related_name
        related_query_name="user",
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        verbose_name='用户权限',
        blank=True,
        related_name="custom_user_permissions",  # 添加唯一的related_name
        related_query_name="user",
    )
    class Meta:
        verbose_name = '用户'
        verbose_name_plural = '用户管理'

    def __str__(self):
        return self.username


class UserProfile(models.Model):
    """用户详细信息"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile', verbose_name='用户')
    bio = models.TextField(max_length=500, blank=True, verbose_name='个人简介')
    phone = models.CharField(max_length=20, blank=True, verbose_name='联系电话')
    address = models.CharField(max_length=255, blank=True, verbose_name='地址')
    emergency_contact = models.CharField(max_length=100, blank=True, verbose_name='紧急联系人')
    emergency_phone = models.CharField(max_length=20, blank=True, verbose_name='紧急联系电话')

    class Meta:
        verbose_name = '用户资料'
        verbose_name_plural = '用户资料管理'

    def __str__(self):
        return f'{self.user.username}的资料'