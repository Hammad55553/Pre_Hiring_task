import React from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store';
import { AppNavigator } from './src/navigation/AppNavigator';
import Toast from 'react-native-toast-message';
import { PaperProvider } from 'react-native-paper';

/* -------------------------------------------------------------------------- */
/*                               Root Application                             */
/* -------------------------------------------------------------------------- */
const App = () => {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <PaperProvider>
          <AppNavigator />
          <Toast />
        </PaperProvider>
      </SafeAreaProvider>
    </Provider>
  );
};

export default App;
