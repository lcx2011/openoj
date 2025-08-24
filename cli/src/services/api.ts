/**
 * OpenOJ API服务
 * 处理与后端API的所有通信
 */
import axios from 'axios';

// API配置
const API_BASE_URL = 'http://localhost:8000';
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// 类型定义
export interface Problem {
  id: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  time_limit: number;
  memory_limit: number;
}

export interface ProblemDetail extends Problem {
  description: string;
  examples: Array<{
    input: string;
    output: string;
    explanation: string;
  }>;
  constraints: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  total?: number;
  message?: string;
}

// API方法
export const apiService = {
  /**
   * 获取题目列表
   */
  async getProblems(filters?: {
    tag?: string;
    difficulty?: string;
    json?: boolean;
  }): Promise<ApiResponse<Problem[]>> {
    try {
      const params = new URLSearchParams();
      if (filters?.tag) params.append('tag', filters.tag);
      if (filters?.difficulty) params.append('difficulty', filters.difficulty);
      
      const response = await api.get(`/api/problems?${params}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch problems:', error);
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  /**
   * 获取题目详情
   */
  async getProblem(id: number): Promise<ApiResponse<ProblemDetail>> {
    try {
      const response = await api.get(`/api/problems/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch problem ${id}:`, error);
      return {
        success: false,
        data: {} as ProblemDetail,
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  /**
   * 提交解答
   */
  async submitSolution(data: {
    problemId: number;
    filename: string;
    language?: string;
    force?: boolean;
  }): Promise<ApiResponse<{ submission_id: string; status: string }>> {
    try {
      const response = await api.post('/api/submit', data);
      return response.data;
    } catch (error) {
      console.error('Failed to submit solution:', error);
      return {
        success: false,
        data: { submission_id: '', status: 'error' },
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  /**
   * 查看提交状态
   */
  async getSubmissionStatus(submissionId: string): Promise<ApiResponse<{
    submission_id: string;
    status: string;
    score: number;
    time_used: number;
    memory_used: number;
  }>> {
    try {
      const response = await api.get(`/api/status/${submissionId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to get status for ${submissionId}:`, error);
      return {
        success: false,
        data: {
          submission_id: submissionId,
          status: 'error',
          score: 0,
          time_used: 0,
          memory_used: 0
        },
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  /**
   * 检查API连接
   */
  async checkConnection(): Promise<boolean> {
    try {
      const response = await api.get('/');
      return response.data.status === 'running';
    } catch (error) {
      console.error('API connection failed:', error);
      return false;
    }
  }
};

export default apiService;