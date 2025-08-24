"""
OpenOJ Backend API Server
使用FastAPI构建的后端服务
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
from pathlib import Path
import json
import os

app = FastAPI(
    title="OpenOJ API",
    description="Online Judge System Backend API",
    version="1.0.0"
)

# 添加CORS中间件，允许CLI客户端访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 获取项目根目录
PROJECT_ROOT = Path(__file__).parent.parent
PROBLEMS_DIR = PROJECT_ROOT / "problems"

@app.get("/")
async def root():
    """根路径，返回API信息"""
    return {
        "message": "OpenOJ API Server",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/api/problems")
async def list_problems(tag: str = None, difficulty: str = None):
    """
    获取题目列表
    支持按标签和难度过滤
    """
    try:
        problems = []
        
        # 扫描problems目录
        if PROBLEMS_DIR.exists():
            for problem_dir in PROBLEMS_DIR.iterdir():
                if problem_dir.is_dir() and problem_dir.name.isdigit():
                    problem_json = problem_dir / "problem.json"
                    if problem_json.exists():
                        with open(problem_json, 'r', encoding='utf-8') as f:
                            problem_data = json.load(f)
                            
                        # 应用过滤器
                        if tag and tag.lower() not in [t.lower() for t in problem_data.get('tags', [])]:
                            continue
                        if difficulty and difficulty.lower() != problem_data.get('difficulty', '').lower():
                            continue
                            
                        problems.append({
                            "id": int(problem_dir.name),
                            "title": problem_data.get('title', 'Untitled'),
                            "difficulty": problem_data.get('difficulty', 'Unknown'),
                            "tags": problem_data.get('tags', []),
                            "time_limit": problem_data.get('time_limit', 1000),
                            "memory_limit": problem_data.get('memory_limit', 256)
                        })
        
        # 按ID排序
        problems.sort(key=lambda x: x['id'])
        
        return {
            "success": True,
            "data": problems,
            "total": len(problems)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load problems: {str(e)}")

@app.get("/api/problems/{problem_id}")
async def get_problem(problem_id: int):
    """获取指定题目的详细信息"""
    try:
        problem_dir = PROBLEMS_DIR / str(problem_id)
        
        if not problem_dir.exists():
            raise HTTPException(status_code=404, detail="Problem not found")
        
        # 读取问题配置
        problem_json = problem_dir / "problem.json"
        if not problem_json.exists():
            raise HTTPException(status_code=404, detail="Problem configuration not found")
        
        with open(problem_json, 'r', encoding='utf-8') as f:
            problem_data = json.load(f)
        
        # 读取题目描述
        description_file = problem_dir / "description.md"
        description = ""
        if description_file.exists():
            with open(description_file, 'r', encoding='utf-8') as f:
                description = f.read()
        
        return {
            "success": True,
            "data": {
                "id": problem_id,
                "title": problem_data.get('title', 'Untitled'),
                "difficulty": problem_data.get('difficulty', 'Unknown'),
                "tags": problem_data.get('tags', []),
                "time_limit": problem_data.get('time_limit', 1000),
                "memory_limit": problem_data.get('memory_limit', 256),
                "description": description,
                "examples": problem_data.get('examples', []),
                "constraints": problem_data.get('constraints', [])
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load problem: {str(e)}")

@app.post("/api/submit")
async def submit_solution(submission_data: dict):
    """提交解答"""
    # TODO: 实现代码提交和评测逻辑
    return {
        "success": True,
        "message": "Submission received",
        "submission_id": "temp_123",
        "status": "pending"
    }

@app.get("/api/status/{submission_id}")
async def get_submission_status(submission_id: str):
    """获取提交状态"""
    # TODO: 实现状态查询逻辑
    return {
        "success": True,
        "data": {
            "submission_id": submission_id,
            "status": "accepted",
            "score": 100,
            "time_used": 15,
            "memory_used": 1024
        }
    }

if __name__ == "__main__":
    # 确保problems目录存在
    PROBLEMS_DIR.mkdir(exist_ok=True)
    
    # 启动服务器
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )