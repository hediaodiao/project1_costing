"""
用户视图函数
"""
from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import User, UserProfile
from .serializers import UserSerializer, UserProfileSerializer, RegisterSerializer
from django.contrib.auth.views import LoginView, LogoutView


# API Views
class UserViewSet(viewsets.ModelViewSet):
    """用户API视图集"""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        if self.action == 'me':
            return [permissions.IsAuthenticated()]
        return super().get_permissions()

    def create(self, request, *args, **kwargs):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            "user": UserSerializer(user, context=self.get_serializer_context()).data,
            "message": "用户创建成功"
        }, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['GET', 'PUT'])
    def me(self, request):
        user = request.user
        if request.method == 'GET':
            serializer = UserSerializer(user)
            return Response(serializer.data)
        elif request.method == 'PUT':
            serializer = UserSerializer(user, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserProfileViewSet(viewsets.ModelViewSet):
    """用户资料API视图集"""
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return UserProfile.objects.all()
        return UserProfile.objects.filter(user=self.request.user)


# Web Views
def register_view(request):
    """用户注册视图"""
    if request.method == 'POST':
        username = request.POST.get('username')
        email = request.POST.get('email')
        password = request.POST.get('password')
        password2 = request.POST.get('password2')

        if password != password2:
            messages.error(request, '两次输入的密码不一致')
            return redirect('register')
        
        if User.objects.filter(username=username).exists():
            messages.error(request, '用户名已存在')
            return redirect('register')
        
        if User.objects.filter(email=email).exists():
            messages.error(request, '邮箱已被注册')
            return redirect('register')
        
        user = User.objects.create_user(username=username, email=email, password=password)
        UserProfile.objects.create(user=user)
        messages.success(request, '注册成功，请登录')
        return redirect('login')
    
    return render(request, 'accounts/register.html')


class CustomLoginView(LoginView):
    """自定义登录视图"""
    template_name = 'accounts/login.html'
    success_url = 'home'

    def form_valid(self, form):
        # 获取用户IP
        user = form.get_user()
        user.last_login_ip = self.request.META.get('REMOTE_ADDR')
        user.save()
        login(self.request, user)
        return redirect(self.success_url)


def custom_logout_view(request):
    """自定义登出视图"""
    logout(request)
    messages.success(request, '您已成功登出')
    return redirect('login')


@login_required
def profile_view(request):
    """用户个人资料视图"""
    try:
        profile = request.user.profile
    except UserProfile.DoesNotExist:
        profile = UserProfile.objects.create(user=request.user)
    
    if request.method == 'POST':
        # 更新用户基本信息
        request.user.first_name = request.POST.get('first_name', '')
        request.user.last_name = request.POST.get('last_name', '')
        request.user.email = request.POST.get('email', '')
        request.user.department = request.POST.get('department', '')
        request.user.position = request.POST.get('position', '')
        
        # 更新用户资料
        profile.bio = request.POST.get('bio', '')
        profile.phone = request.POST.get('phone', '')
        profile.address = request.POST.get('address', '')
        profile.emergency_contact = request.POST.get('emergency_contact', '')
        profile.emergency_phone = request.POST.get('emergency_phone', '')
        
        # 处理头像上传
        if 'avatar' in request.FILES:
            request.user.avatar = request.FILES['avatar']
        
        request.user.save()
        profile.save()
        messages.success(request, '个人资料更新成功')
        return redirect('profile')
    
    context = {'profile': profile}
    return render(request, 'accounts/profile.html', context)