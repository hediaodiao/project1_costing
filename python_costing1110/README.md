# 造价数据管理系统

一个基于Python和Django开发的造价数据管理系统，用于管理和分析建筑工程造价相关数据。

## 功能模块

1. **用户认证模块**
   - 用户注册/登录
   - 登录状态管理
   - 个人中心

2. **信息价模块**
   - 数据爬取（深圳市住建局网站）
   - 多条件查询（时间、名称、类别、地区）
   - 数据展示和筛选

3. **数据管理模块**
   - 手动录入价格数据
   - Excel文件上传
   - 数据验证和存储

4. **数据分析模块**
   - 多维度数据查询（时间、名称、类别、地区）
   - 折线图等可视化展示
   - 横向纵向对比分析

## 技术栈

- **后端框架**: Django 5.0
- **数据库**: MySQL
- **前端技术**: HTML/CSS/JavaScript, Bootstrap 5, Chart.js
- **其他技术**: Celery, Redis, Pandas, Requests/BeautifulSoup

## 安装部署

### 1. 克隆项目

```bash
git clone https://github.com/yourusername/cost_data_system.git
cd cost_data_system
```

### 2. 创建虚拟环境

```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

### 3. 安装依赖

```bash
pip install -r requirements.txt
```

### 4. 配置数据库

修改 `cost_data_system/settings.py` 文件中的数据库配置，确保与您的MySQL数据库设置匹配。

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'cost_data_system',
        'USER': 'root',
        'PASSWORD': 'your_password',
        'HOST': 'localhost',
        'PORT': '3306',
    }
}
```

### 5. 初始化数据库

```bash
python manage.py migrate
python manage.py createsuperuser
```

### 6. 启动Redis服务器

Celery需要Redis作为消息队列，请确保Redis服务器已启动。

### 7. 启动Celery worker

```bash
celery -A cost_data_system worker --loglevel=info
```

### 8. 运行开发服务器

```bash
python manage.py runserver
```

### 9. 访问系统

打开浏览器，访问 `http://127.0.0.1:8000/` 即可进入系统。

## 使用说明

1. **登录系统**：使用创建的超级用户账号登录
2. **数据爬取**：在信息价查询页面，点击"刷新数据"按钮可以触发数据爬取
3. **数据管理**：可以通过手动录入或Excel文件上传方式添加数据
4. **数据分析**：在数据分析模块可以查看不同维度的数据分析结果

## 注意事项

1. 确保MySQL和Redis服务正常运行
2. 首次使用时，需要先创建超级用户
3. 数据爬取功能依赖于深圳市住建局网站的结构，如网站结构变更可能需要调整爬虫代码
4. 上传的Excel文件需要包含正确的列格式

## 许可证

本项目采用MIT许可证 - 详见LICENSE文件