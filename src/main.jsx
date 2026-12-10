import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css'; // generated from the Serenity token JSON; never edited by hand
import './styles/motion.css'; // one class per Serenity motion pattern; never edited by hand
import './styles/base.css';
import './styles/components.css';
import './prototype/prototype.css'; // PrototypePanel and PrototypeFrame; never edited by hand
import './styles/lua.css'; // the local Lua tokens and the screens of this prototype
import { Prototype } from './prototype/Prototype.jsx';
import { prototype, scenarios } from './scenarios.js';
import { App, SCREENS } from './App.jsx';

// The address: ?screen=<id> opens a scenario, &w=390 to 1024 sets the width, &bare=1 shows the screen alone (user tests,
// recordings, the QA), &theme=dark shows the Dark mode. Press ? for PrototypePanel: the scenarios and the widths.
const theme = new URLSearchParams(location.search).get('theme');
if (theme) document.documentElement.dataset.theme = theme;
createRoot(document.getElementById('root')).render(<Prototype prototype={prototype} scenarios={scenarios} App={App} screens={SCREENS} />);
