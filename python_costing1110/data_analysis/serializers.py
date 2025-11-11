"""
数据分析模块序列化器
"""
from rest_framework import serializers
from .models import AnalysisQuery


class AnalysisQuerySerializer(serializers.ModelSerializer):
    """分析查询序列化器"""
    user_username = serializers.ReadOnlyField(source='user.username')
    query_type_display = serializers.ReadOnlyField(source='get_query_type_display')
    
    class Meta:
        model = AnalysisQuery
        fields = [
            'id', 'user', 'user_username', 'query_type', 'query_type_display', 
            'parameters', 'result_data', 'created_at', 'executed_at'
        ]
        read_only_fields = ['id', 'user', 'result_data', 'created_at', 'executed_at']