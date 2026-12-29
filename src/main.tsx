import '@fontsource/titan-one/latin-400.css';
import '@fontsource-variable/nunito/wght.css';
import './ui/theme.css';
import { render } from 'preact';
import { App } from './ui/App';
import { start } from './app/store';

start();
render(<App />, document.getElementById('app')!);
