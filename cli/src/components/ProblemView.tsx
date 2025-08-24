import React, { useState, useEffect } from 'react';
import { Box, Text } from 'ink';
import SelectInput from 'ink-select-input';
import { apiService, ProblemDetail } from '../services/api';

interface ProblemViewProps {
  problemId?: number;
  onNavigate: (page: string, problemId?: number) => void;
}

const ProblemView: React.FC<ProblemViewProps> = ({ problemId, onNavigate }) => {
  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (problemId) {
      loadProblem(problemId);
    }
  }, [problemId]);

  const loadProblem = async (id: number) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.getProblem(id);
      if (response.success) {
        setProblem(response.data);
      } else {
        setError(response.message || 'Problem not found');
      }
    } catch (err) {
      setError('Failed to load problem');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box flexDirection="column">
        <Text color="yellow">📞 Loading problem {problemId}...</Text>
        <Box marginTop={1}>
          <SelectInput
            items={[{ label: '🔙 Back to Home', value: 'home' }]}
            onSelect={() => onNavigate('home')}
          />
        </Box>
      </Box>
    );
  }

  if (error || !problem) {
    return (
      <Box flexDirection="column">
        <Text color="red">❌ {error || 'Problem not found!'}</Text>
        <Box marginTop={1}>
          <SelectInput
            items={[
              { label: '📋 Back to List', value: 'list' },
              { label: '🏠 Back to Home', value: 'home' }
            ]}
            onSelect={(item) => onNavigate(item.value)}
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
    {
      label: '📤 Submit Solution - 提交解答',
      value: 'submit'
    },
    {
      label: '📋 Back to Home - 返回首页',
      value: 'home'
    }
  ];

  const handleSelect = (item: { value: string }) => {
    if (item.value === 'submit') {
      // 返回首页并提示用户使用submit命令
      onNavigate('home');
    } else {
      onNavigate(item.value, problemId);
    }
  };

  return (
    <Box flexDirection="column">
      {/* 题目标题 */}
      <Box marginBottom={1}>
        <Text color="cyan" bold>
          👀 Problem #{problemId} - {problem.title}
        </Text>
      </Box>

      {/* 难度和标签 */}
      <Box marginBottom={1}>
        <Text color={getDifficultyColor(problem.difficulty)} bold>
          Difficulty: {problem.difficulty}
        </Text>
        <Text color="gray"> | Tags: {problem.tags.join(', ')}</Text>
      </Box>

      {/* 分隔线 */}
      <Box marginBottom={1}>
        <Text color="blue">
          ════════════════════════════════════════════════════════
        </Text>
      </Box>

      {/* 题目描述 */}
      <Box marginBottom={1}>
        <Text color="white">
          {problem.description}
        </Text>
      </Box>

      {/* 示例 */}
      {problem.examples && problem.examples.length > 0 && (
        <Box flexDirection="column" marginBottom={1}>
          <Text color="yellow" bold>Examples:</Text>
          {problem.examples.map((example, index) => (
            <Box key={index} flexDirection="column" marginBottom={1} paddingLeft={2}>
              <Text color="gray">Example {index + 1}:</Text>
              <Text color="gray">Input: {example.input}</Text>
              <Text color="gray">Output: {example.output}</Text>
              {example.explanation && (
                <Text color="gray">Explanation: {example.explanation}</Text>
              )}
            </Box>
          ))}
        </Box>
      )}

      {/* 约束条件 */}
      {problem.constraints && problem.constraints.length > 0 && (
        <Box flexDirection="column" marginBottom={1}>
          <Text color="yellow" bold>Constraints:</Text>
          <Box marginBottom={2} paddingLeft={2}>
            <Box flexDirection="column">
              {problem.constraints.map((constraint, index) => (
                <Text key={index} color="gray">• {constraint}</Text>
              ))}
            </Box>
          </Box>
        </Box>
      )}

      {/* 分隔线 */}
      <Box marginBottom={1}>
        <Text color="blue">
          ════════════════════════════════════════════════════════
        </Text>
      </Box>

      {/* 操作菜单 */}
      <Box marginBottom={1}>
        <Text color="green">
          What would you like to do?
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
    </Box>
  );
};

export default ProblemView;