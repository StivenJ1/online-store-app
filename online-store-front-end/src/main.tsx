import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App';
import { loadCheckout, persistCheckout } from './app/persistence';
import { createStore } from './app/store';
import './index.css';

const store = createStore(loadCheckout());
persistCheckout(store);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);