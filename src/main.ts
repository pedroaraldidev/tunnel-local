import './style.css';
import { AppLayout } from './ui/Layout';

const appElement = document.querySelector<HTMLDivElement>('#app');

if (appElement) {
  const layout = new AppLayout();
  layout.render(appElement);
} else {
  console.error("Failed to find #app element");
}
