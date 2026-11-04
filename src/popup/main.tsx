import { render } from 'preact';
import { App } from '../ui/App';
import '../ui/styles.css';

const host = document.getElementById('app');
if (host) {
  render(<App mode="tool" />, host);
}
