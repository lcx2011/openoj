import React, { useState, useEffect } from 'react';
import { Box, Text } from 'ink';
import SelectInput from 'ink-select-input';
import { apiService, Problem } from '../services/api';

interface ProblemListProps {
  onNavigate: (page: string, problemId?: number) => void;
}

const ProblemList: React.FC<ProblemListProps> = ({ onNavigate }) => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProblems();
  }, []);

  const loadProblems = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.getProblems();
      if (response.success) {
        setProblems(response.data);
      } else {
        setError(response.message || 'Failed to load problems');
      }
    } catch (err) {
      setError('Failed to connect to API');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box flexDirection="column">
        <Text color="yellow">📞 Loading problems...</Text>
        <Box marginTop={1}>
          <SelectInput
            items={[{ label: '🔙 Back to Home', value: 'back' }]}
            onSelect={() => onNavigate('home')}
          />
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box flexDirection="column">
        <Text color="red">❌ {error}</Text>
        <Box marginTop={1}>
          <SelectInput
            items={[
              { label: '🔄 Retry', value: 'retry' },
              { label: '🏠 Back to Home', value: 'home' }
            ]}
            onSelect={(item) => {
              if (item.value === 'retry') {
                loadProblems();
              } else {
                onNavigate('home');
              }
            }}
          />
        </Box>
      </Box>
    );
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'green';
      case 'Medium': return 'yellow';
      case 'Hard': return 'red';
      default: return 'white';
    }
  };

  const menuItems = [
    ...problems.map(problem => ({
      label: `⭕ ${problem.id} - ${problem.title} [${problem.difficulty}]`,
      value: problem.id.toString(),
      problemId: problem.id
    })),
    {
      label: '🔙 Back to Home - 返回首页',
      value: 'back',
      problemId: undefined
    }
  ];

  const handleSelect = (item: { value: string; problemId?: number }) => {
    if (item.value === 'back') {
      onNavigate('home');
    } else {
      onNavigate('view', item.problemId);
    }
  };

  return (
    <Box flexDirection="column">
      {/* 标题 */}
      <Box marginBottom={1}>
        <Text color="cyan" bold>
          📋 Problem List - 题目列表
        </Text>
      </Box>

      {/* 统计信息 */}
      <Box marginBottom={1}>
        <Text color="gray">
          Total: {problems.length} problems | API Status: Connected
        </Text>
      </Box>

      {/* 分隔线 */}
      <Box marginBottom={1}>
        <Text color="blue">
          ════════════════════════════════════════════════════════
        </Text>
      </Box>

      {/* 题目列表 */}
      <Box marginBottom={1}>
        <Text color="green">
          Use ↑↓ arrows to navigate, Enter to select:
        </Text>
      </Box>

      <SelectInput
        items={menuItems}
        onSelect={handleSelect}
        indicatorComponent={({ isSelected }) => (
          <Text color={isSelected ? 'magenta' : 'gray'}>
            {isSelected ? '❯' : ' '}
          </Text>
        )}
        itemComponent={({ isSelected, label }) => (
          <Text color={isSelected ? 'magenta' : 'white'}>
            {label}
          </Text>
        )}
      />

      {/* 底部提示 */}
      <Box marginTop={1}>
        <Text color="gray">
          💡 Tip: You can use filters like --tag, --difficulty in the future updates
        </Text>
      </Box>
    </Box>
  );
};

export default ProblemList;