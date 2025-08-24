import React, { useState, useEffect } from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import chalk from 'chalk';
import { apiService } from '../services/api';

interface HomePageProps {
  onNavigate: (page: string, problemId?: number) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [showWelcome, setShowWelcome] = useState(true);
  const [apiConnected, setApiConnected] = useState<boolean | null>(null);

  useEffect(() => {
    // 检查API连接
    apiService.checkConnection().then(connected => {
      setApiConnected(connected);
      if (!connected) {
        setHistory(prev => [...prev, '⚠️  Warning: Backend API not available. Some features may not work.']);
      }
    });

    // 延迟隐藏欢迎信息
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const parseCommand = (command: string) => {
    const parts = command.trim().split(' ');
    const cmd = parts[0];
    const args = parts.slice(1);

    return { cmd, args, raw: command };
  };

  const handleSubmit = async (value: string) => {
    if (!value.trim()) return;

    const { cmd, args, raw } = parseCommand(value);
    
    // 添加到历史记录
    setHistory(prev => [...prev, `openoj> ${raw}`]);
    
    // 处理命令
    switch (cmd) {
      case 'list':
        setHistory(prev => [...prev, '📋 Loading problems list...']);
        
        // 解析参数
        const filters: any = {};
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '--tag' && args[i + 1]) {
            filters.tag = args[i + 1];
            i++;
          } else if (args[i] === '--difficulty' && args[i + 1]) {
            filters.difficulty = args[i + 1];
            i++;
          } else if (args[i] === '--json') {
            filters.json = true;
          }
        }
        
        try {
          const response = await apiService.getProblems(filters);
          if (response.success) {
            if (filters.json) {
              setHistory(prev => [...prev, JSON.stringify(response.data, null, 2)]);
            } else {
              setHistory(prev => [...prev, `Found ${response.total || response.data.length} problems:`]);
              response.data.forEach(problem => {
                const diffColor = problem.difficulty === 'Easy' ? 'green' : 
                                problem.difficulty === 'Medium' ? 'yellow' : 'red';
                setHistory(prev => [...prev, 
                  `  ${problem.id} - ${problem.title} [${problem.difficulty}] ${problem.tags.join(', ')}`
                ]);
              });
            }
          } else {
            setHistory(prev => [...prev, `❌ Error: ${response.message || 'Failed to load problems'}`]);
          }
        } catch (error) {
          setHistory(prev => [...prev, '❌ Error: Failed to connect to API']);
        }
        break;
        
      case 'view':
        if (args[0]) {
          const problemId = parseInt(args[0]);
          if (!isNaN(problemId)) {
            setHistory(prev => [...prev, `👀 Loading problem ${problemId}...`]);
            
            try {
              const response = await apiService.getProblem(problemId);
              if (response.success) {
                onNavigate('view', problemId);
              } else {
                setHistory(prev => [...prev, `❌ Error: ${response.message || 'Problem not found'}`]);
              }
            } catch (error) {
              setHistory(prev => [...prev, '❌ Error: Failed to load problem']);
            }
          } else {
            setHistory(prev => [...prev, '❌ Error: Invalid problem ID']);
          }
        } else {
          setHistory(prev => [...prev, '❌ Error: Please specify problem ID (e.g., view 1000)']);
        }
        break;
      case 'submit':
        if (args.length >= 2) {
          const problemId = parseInt(args[0]);
          const filename = args[1];
          if (!isNaN(problemId)) {
            setHistory(prev => [...prev, `📤 Submitting ${filename} to problem ${problemId}...`]);
            
            // 解析参数
            const language = args.includes('-l') ? args[args.indexOf('-l') + 1] : 'cpp';
            const force = args.includes('--force');
            
            try {
              const response = await apiService.submitSolution({
                problemId,
                filename,
                language,
                force
              });
              
              if (response.success) {
                setHistory(prev => [...prev, 
                  `✅ Submission successful!`,
                  `   Submission ID: ${response.data.submission_id}`,
                  `   Status: ${response.data.status}`,
                  `   Use 'status ${response.data.submission_id}' to check result`
                ]);
              } else {
                setHistory(prev => [...prev, `❌ Submission failed: ${response.message}`]);
              }
            } catch (error) {
              setHistory(prev => [...prev, '❌ Error: Failed to submit solution']);
            }
          } else {
            setHistory(prev => [...prev, '❌ Error: Invalid problem ID']);
          }
        } else {
          setHistory(prev => [...prev, '❌ Error: Usage: submit <id> <file> [-l language] [--force]']);
        }
        break;
      case 'status':
        if (args[0]) {
          const submissionId = args[0];
          setHistory(prev => [...prev, `📊 Checking status for submission ${submissionId}...`]);
          
          try {
            const response = await apiService.getSubmissionStatus(submissionId);
            if (response.success) {
              const { data } = response;
              const statusColor = data.status === 'accepted' ? 'green' : 
                                data.status === 'rejected' ? 'red' : 'yellow';
              
              setHistory(prev => [...prev,
                `📋 Submission Status:`,
                `   ID: ${data.submission_id}`,
                `   Status: ${data.status}`,
                `   Score: ${data.score}/100`,
                `   Time: ${data.time_used}ms`,
                `   Memory: ${data.memory_used}KB`
              ]);
            } else {
              setHistory(prev => [...prev, `❌ Error: ${response.message || 'Failed to get status'}`]);
            }
          } catch (error) {
            setHistory(prev => [...prev, '❌ Error: Failed to get submission status']);
          }
        } else {
          setHistory(prev => [...prev, '❌ Error: Please specify submission ID (e.g., status abc123)']);
        }
        break;
      case 'config':
        if (args[0] === 'set-api' && args[1]) {
          setHistory(prev => [...prev, `⚙️ Setting API URL to: ${args[1]}`]);
        } else {
          setHistory(prev => [...prev, '❌ Error: Usage: config set-api <url>']);
        }
        break;
      case 'help':
        setHistory(prev => [...prev, '', '📚 Available commands:', 
          '  list [--tag TAG] [--difficulty LEVEL] [--json]  - List problems',
          '  view <id>                                        - View problem details', 
          '  submit <id> <file> [-l LANG] [--force]         - Submit solution',
          '  status [id] [--watch]                           - Check submission status',
          '  config set-api <url>                            - Set API endpoint',
          '  help                                            - Show this help',
          '  clear                                           - Clear screen',
          '  exit                                            - Exit program', '']);
        break;
      case 'clear':
        setHistory([]);
        break;
      case 'exit':
        setHistory(prev => [...prev, '👋 Goodbye!']);
        setTimeout(() => process.exit(0), 1000);
        break;
      default:
        setHistory(prev => [...prev, `❌ Unknown command: ${cmd}. Type 'help' for available commands.`]);
    }
    
    setInput('');
  };

  return (
    <Box flexDirection="column">
      {/* 欢迎信息 */}
      {showWelcome && (
        <Box flexDirection="column" marginBottom={1}>
          <Box justifyContent="center">
            <Text color="cyan" bold>
              {chalk.cyan(`
   ____                   ____       _ 
  / __ \\                 / __ \\     | |
 | |  | |_ __   ___ _ __ | |  | |    | |
 | |  | | '_ \\ / _ \\ '_ \\| |  | |_   | |
 | |__| | |_) |  __/ | | | |__| | |__| |
  \\____/| .__/ \___|_| |_|\\____/ \____/ 
        | |                            
        |_|                            `)}
            </Text>
          </Box>
          
          <Box justifyContent="center" marginTop={1}>
            <Text color="yellow" bold>
              🏆 Welcome to OpenOJ - Online Judge System 🏆
            </Text>
          </Box>
          
          <Box justifyContent="center">
            <Text color="gray">
              Version 1.0.0 | Type 'help' for commands
            </Text>
          </Box>
        </Box>
      )}

      {/* 历史记录 */}
      {history.length > 0 && (
        <Box flexDirection="column" marginBottom={1}>
          {history.map((line, index) => (
            <Text key={index} color={line.startsWith('openoj>') ? 'green' : line.startsWith('❌') ? 'red' : 'white'}>
              {line}
            </Text>
          ))}
        </Box>
      )}

      {/* 分隔线 */}
      {!showWelcome && (
        <Box marginBottom={1}>
          <Text color="blue">
            ════════════════════════════════════════════════════════
          </Text>
        </Box>
      )}

      {/* 命令提示 */}
      {!showWelcome && history.length === 0 && (
        <Box flexDirection="column" marginBottom={1}>
          <Text color="yellow" bold>
            💡 Available Commands:
          </Text>
          <Text color="gray">  list [--tag dp] [--difficulty hard] [--json]  # List problems</Text>
          <Text color="gray">  view 1000                                       # View problem details</Text>
          <Text color="gray">  submit 1000 main.cpp [-l cpp] [--force]       # Submit solution</Text>
          <Text color="gray">  status [id] [--watch]                          # Check status</Text>
          <Text color="gray">  config set-api https://oj.xxx.com              # Set API endpoint</Text>
          <Text color="gray">  help                                           # Show help</Text>
          <Text color="gray">  clear                                          # Clear screen</Text>
          <Text color="gray">  exit                                           # Exit program</Text>
          <Text> </Text>
        </Box>
      )}

      {/* 输入框 */}
      {!showWelcome && (
        <Box>
          <Text color="green" bold>openoj&gt; </Text>
          <TextInput
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            placeholder="Enter command (e.g., list, view 1000, help)"
          />
        </Box>
      )}
    </Box>
  );
};

export default HomePage;