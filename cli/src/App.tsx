import React, { useState } from 'react';
import { Box, Text } from 'ink';
import HomePage from './components/HomePage';
import ProblemList from './components/ProblemList';
import ProblemView from './components/ProblemView';

type Page = 'home' | 'list' | 'view' | 'submit' | 'status';

interface AppState {
  currentPage: Page;
  selectedProblem?: number;
}

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    currentPage: 'home'
  });

  const navigateTo = (page: Page, problemId?: number) => {
    setState({
      currentPage: page,
      selectedProblem: problemId
    });
  };

  const renderPage = () => {
    switch (state.currentPage) {
      case 'home':
        return <HomePage onNavigate={navigateTo} />;
      case 'list':
        return <ProblemList onNavigate={navigateTo} />;
      case 'view':
        return <ProblemView problemId={state.selectedProblem} onNavigate={navigateTo} />;
      default:
        return <HomePage onNavigate={navigateTo} />;
    }
  };

  return (
    <Box flexDirection="column" padding={1}>
      {renderPage()}
    </Box>
  );
};

export default App;