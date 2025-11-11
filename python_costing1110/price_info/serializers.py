"""
信息价序列化器
"""
from rest_framework import serializers
from .models import PriceInfo, Category, Region


class CategorySerializer(serializers.ModelSerializer):
    """材料类别序列化器"""
    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class RegionSerializer(serializers.ModelSerializer):
    """地区序列化器"""
    class Meta:
        model = Region
        fields = ['id', 'name', 'code', 'description', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class PriceInfoSerializer(serializers.ModelSerializer):
    """信息价序列化器"""
    category = CategorySerializer(read_only=True)
    region = RegionSerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(), source='category', write_only=True)
    region_id = serializers.PrimaryKeyRelatedField(queryset=Region.objects.all(), source='region', write_only=True)
    
    class Meta:
        model = PriceInfo
        fields = [
            'id', 'name', 'category', 'category_id', 'region', 'region_id', 
            'price', 'unit', 'publish_date', 'source', 'is_official', 
            'created_by', 'updated_by', 'created_at', 'updated_at', 'remarks'
        ]
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']
    
    def create(self, validated_data):
        # 设置创建人
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)