"""
数据管理模块序列化器
"""
from rest_framework import serializers
from .models import DataUpload, DataValidation


class DataValidationSerializer(serializers.ModelSerializer):
    """数据验证序列化器"""
    class Meta:
        model = DataValidation
        fields = ['id', 'row_number', 'is_valid', 'error_message', 'data_content', 'created_at']
        read_only_fields = ['id', 'created_at']


class DataUploadSerializer(serializers.ModelSerializer):
    """数据上传序列化器"""
    validations = DataValidationSerializer(many=True, read_only=True)
    uploader_username = serializers.ReadOnlyField(source='uploader.username')
    
    class Meta:
        model = DataUpload
        fields = [
            'id', 'uploader', 'uploader_username', 'upload_type', 'file', 'status', 
            'total_records', 'successful_records', 'failed_records', 'error_message', 
            'created_at', 'updated_at', 'validations'
        ]
        read_only_fields = [
            'id', 'uploader', 'status', 'total_records', 'successful_records', 
            'failed_records', 'error_message', 'created_at', 'updated_at'
        ]
    
    def create(self, validated_data):
        # 设置上传人
        validated_data['uploader'] = self.context['request'].user
        return super().create(validated_data)