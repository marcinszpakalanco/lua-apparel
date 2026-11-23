import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css'; // generated from the Serenity token JSON; never edited by hand
import './styles/motion.css'; // one class per Serenity motion pattern; never edited by hand
import './styles/base.css';
import './styles/components.css';
import './styles/lua.css'; // the local Lua tokens and the screens of this prototype
import { App } from './App.jsx';
import { DemoRoot } from './DemoBar.jsx';

// ?theme=dark shows the Dark mode, ?screen=<id> opens one screen (the QA script uses both)
const params = new URLSearchParams(location.search);
if (params.get('theme')) document.documentElement.dataset.theme = params.get('theme');
// The demo bar wraps the app unless ?bar=0 (QA, screenshots and embedded frames use ?bar=0).
const withBar = params.get('bar') !== '0';
if (withBar) document.documentElement.dataset.demoBar = '';
createRoot(document.getElementById('root')).render(withBar ? <DemoRoot /> : <App initial={params.get('screen')} />);
