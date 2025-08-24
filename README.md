# OpenOJ

一个现代化的在线评测系统，使用React构建漂亮的CLI界面。

## 🚀 特性

- 🎨 使用React + Ink构建的漂亮终端界面
- ⚡ 快速的本地题目管理（无需数据库）
- 🔧 Python后端API服务
- 📁 基于文件系统的题目数据管理
- 🎯 支持isolate沙箱评测

## 📁 项目结构

```
openoj/
├── cli/                     # React CLI前端
│   ├── src/
│   │   ├── App.tsx         # 主应用组件
│   │   ├── index.tsx       # 入口文件
│   │   └── components/     # React组件
│   │       ├── HomePage.tsx    # 漂亮的首页
│   │       ├── ProblemList.tsx # 题目列表
│   │       └── ProblemView.tsx # 题目详情
│   ├── package.json        # CLI依赖
│   └── tsconfig.json       # TypeScript配置
├── backend/                # Python后端API
│   ├── main.py            # FastAPI服务器
│   └── requirements.txt   # Python依赖
├── problems/               # 题目数据文件夹
│   ├── 1000/              # 题目ID目录
│   │   ├── problem.json   # 题目配置
│   │   ├── description.md # 题目描述
│   │   ├── input/         # 测试输入
│   │   └── output/        # 标准输出
│   └── ...
├── config.json            # 全局配置
└── package.json           # 根项目配置
```

## 🛠️ 快速开始

### 1. 安装依赖
```bash
# 安装所有依赖
npm run setup

# 或者分别安装
npm run install:cli     # 安装CLI依赖
npm run install:backend # 安装后端依赖
```

### 2. 启动服务

**启动后端API服务器：**
```bash
npm run dev:backend
# 或
cd backend && python main.py
```

**启动CLI界面：**
```bash
npm run dev:cli
# 或
cd cli && npm run dev
```

## 🎮 功能特性

### 交互式菜单
- 📋 **List Problems** - 浏览题目列表，支持过滤
- 👀 **View Problem** - 查看题目详情和示例
- 📤 **Submit Solution** - 提交代码解答
- 📊 **Check Status** - 查看提交状态
- ⚙️ **Config** - 设置API端点等配置

### 漂亮的界面
- 🌈 彩色ASCII艺术字标题
- 🎨 语法高亮和主题色彩
- ⌨️ 键盘导航（↑↓ 选择，Enter确认）
- 📱 响应式布局适配

### 题目管理
- 📁 使用文件管理器直接管理题目
- 📝 Markdown格式的题目描述
- 🧪 灵活的测试数据组织
- 🏷️ 标签和难度分类

## 🎯 使用说明

1. **启动程序**：运行CLI后看到OpenOJ欢迎界面
2. **浏览题目**：选择"List Problems"查看所有题目
3. **查看详情**：选择具体题目查看描述和示例
4. **提交代码**：选择"Submit Solution"提交解答
5. **查看结果**：选择"Check Status"查看评测结果

## 📝 添加新题目

在`problems/`目录下创建新的题目文件夹：

```bash
problems/
└── 1002/                    # 新题目ID
    ├── problem.json         # 题目配置
    ├── description.md       # 题目描述
    ├── input/
    │   ├── 1.in            # 测试输入
    │   └── 2.in
    └── output/
        ├── 1.out           # 标准输出
        └── 2.out
```